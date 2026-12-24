import { useEffect, useLayoutEffect, useRef, useState } from "react";
import useMediaDialog from "./useMediaDialog.js";
import "./image-lightbox.css";

const fit = { scale: 1, x: 0, y: 0 };
const maxZoom = 8;
const limit = (amount, max) => Math.min(max, Math.max(-max, amount));

function gesture(pointers) {
  const [a, b = a] = pointers.values();
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    span: Math.hypot(a.x - b.x, a.y - b.y),
  };
}

export default function ImageLightbox({ image, images, onClose, showCaption = false }) {
  const dialog = useMediaDialog();
  const surface = useRef(null);
  const picture = useRef(null);
  const pose = useRef(fit);
  const backdropPress = useRef(null);
  const swipeStart = useRef(null);
  const pointers = useRef(new Map());
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState(image);
  const [loaded, setLoaded] = useState(null);
  const [gutter, setGutter] = useState(0);
  const caption = showCaption && selected.caption && zoom === 1 && loaded === selected.src;
  const index = images.findIndex(item => item.src === selected.src);

  // The center of a pinch or double click stays anchored to the same point
  // on the document. Clamp against the fitted image, excluding letterboxing.
  function transform(factor = 1, dx = 0, dy = 0, anchor) {
    const current = pose.current;
    const frame = surface.current.getBoundingClientRect();
    const scale = Math.min(maxZoom, Math.max(1, current.scale * factor));
    const k = scale / current.scale;
    const px = anchor ? anchor.x - frame.left - frame.width / 2 : 0;
    const py = anchor ? anchor.y - frame.top - frame.height / 2 : 0;
    const img = picture.current;
    const x = limit(current.x * k + px * (1-k) + dx, Math.max(0, (img.clientWidth * scale - frame.width) / 2));
    const y = limit(current.y * k + py * (1-k) + dy, Math.max(0, (img.clientHeight * scale - frame.height) / 2));
    pose.current = { x, y, scale };
    img.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    setZoom(scale);
  }

  function changeImage(delta) {
    backdropPress.current = null;
    swipeStart.current = null;
    pointers.current.clear();
    transform(0);
    setSelected(images[(index + delta + images.length) % images.length]);
  }

  useEffect(() => {
    const modal = dialog.current;
    if (!modal.open) modal.showModal();
    surface.current.focus({ preventScroll: true });

    const resize = new ResizeObserver(() => transform());
    resize.observe(surface.current);
    const target = surface.current;
    function wheel(event) {
      if (event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      transform(Math.exp(-limit(event.deltaY, 120) / 380), 0, 0, { x: event.clientX, y: event.clientY });
    }
    target.addEventListener("wheel", wheel, { passive: false });
    return () => {
      resize.disconnect();
      target.removeEventListener("wheel", wheel);
    };
  }, [dialog]);

  useLayoutEffect(() => {
    if (!showCaption || loaded !== selected.src) return;
    const modal = dialog.current;
    const img = picture.current;
    // Measure against the full viewport so a caption below never changes its own placement.
    function measure() {
      const width = Math.min(img.naturalWidth, modal.clientHeight * img.naturalWidth / img.naturalHeight);
      setGutter(Math.max(0, (modal.clientWidth - width) / 2));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(modal);
    return () => observer.disconnect();
  }, [dialog, showCaption, selected.src, loaded]);

  function move(event) {
    const active = pointers.current;
    if (!active.has(event.pointerId)) return;
    const press = backdropPress.current;
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6) {
      backdropPress.current = null;
    }
    const before = gesture(active);
    active.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = gesture(active);
    transform(before.span ? after.span / before.span : 1, after.x - before.x, after.y - before.y, before);
  }

  function finishSwipe(event) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || pose.current.scale !== 1) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) changeImage(dx < 0 ? 1 : -1);
  }

  function onKeyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const actions = {
      "+": () => transform(1.5),
      "=": () => transform(1.5),
      "-": () => transform(1/1.5),
      "0": () => transform(0),
      ArrowLeft: () => zoom > 1 ? transform(1, 80, 0) : changeImage(-1),
      ArrowRight: () => zoom > 1 ? transform(1, -80, 0) : changeImage(1),
      ArrowUp: () => transform(1, 0, 80),
      ArrowDown: () => transform(1, 0, -80),
    };
    if (Object.hasOwn(actions, event.key)) {
      event.preventDefault();
      actions[event.key]();
    }
  }

  return (
    <dialog ref={dialog} className="media-dialog viewer" data-caption={caption ? (gutter >= 200 ? "left" : "below") : undefined} aria-labelledby="viewer-label"
      onKeyDown={onKeyDown} onClose={onClose}>
      <span className="sr-only" id="viewer-label" aria-live="polite">
        {selected.caption || selected.alt} · {index + 1} / {images.length}
      </span>
      <div className="viewer-surface" tabIndex={-1} ref={surface} data-zoomed={zoom > 1}
        onPointerDown={event => {
          if (event.button !== 0 || pointers.current.size >= 2) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          const point = { x: event.clientX, y: event.clientY };
          // Capture retargets clicks to the surface, even when they started on the photo.
          backdropPress.current = !pointers.current.size && event.target === event.currentTarget ? point : null;
          // A second finger cancels navigation for the entire pinch.
          swipeStart.current = images.length > 1 && event.pointerType === "touch" && !pointers.current.size && zoom === 1
            ? point : null;
          pointers.current.set(event.pointerId, point);
        }}
        onPointerMove={move}
        onPointerUp={finishSwipe}
        onLostPointerCapture={event => pointers.current.delete(event.pointerId)}
        onPointerCancel={() => { backdropPress.current = null; }}
        onClick={() => {
          if (backdropPress.current) dialog.current.close();
        }}
        onDoubleClick={event => transform(zoom > 1 ? 0 : 3, 0, 0, { x: event.clientX, y: event.clientY })}>
        {selected.preview && loaded !== selected.src && (
          <img className="viewer-preview" alt="" src={selected.preview} draggable="false"
            srcSet={`${selected.preview} 640w`} sizes="100vw" />
        )}
        <img ref={picture} key={selected.preview} src={selected.src} alt={selected.alt} draggable="false"
          onLoad={selected.preview ? () => setLoaded(selected.src) : undefined} />
      </div>
      {caption && (
        <p className="viewer-caption" aria-hidden="true" style={{ "--margin-width": gutter + "px" }}>
          {selected.caption}
        </p>
      )}
      <button className="media-close" type="button" aria-label="Fermer" onClick={() => dialog.current.close()}>×</button>
      {images.length > 1 && (
        <>
          <button type="button" className="viewer-prev" aria-label="Image précédente" onClick={() => changeImage(-1)}>‹</button>
          <button type="button" className="viewer-next" aria-label="Image suivante" onClick={() => changeImage(1)}>›</button>
        </>
      )}
      <a className="viewer-original" href={selected.src} target="_blank" rel="noreferrer" aria-label="Ouvrir l’original dans un nouvel onglet">↗</a>
    </dialog>
  );
}
