import { useEffect, useRef, useState } from "react";
import useMediaDialog from "./useMediaDialog.js";

export default function VideoPlayer({ src, poster, previewSrc, title, caption, label, className, restart, children }) {
  const launch = useRef(null);
  const preview = useRef(null);
  const dialog = useMediaDialog();
  const player = useRef(null);
  const stage = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = player.current;
    const modal = dialog.current;
    function leaveFullscreen() {
      if (!document.fullscreenElement && !video.error) modal.close();
    }
    modal.addEventListener("fullscreenchange", leaveFullscreen);
    video.addEventListener("webkitendfullscreen", leaveFullscreen);
    return () => {
      modal.removeEventListener("fullscreenchange", leaveFullscreen);
      video.removeEventListener("webkitendfullscreen", leaveFullscreen);
    };
  }, [dialog]);

  function startPreview(event) {
    if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const video = preview.current;
    video.muted = true;
    if (!video.hasAttribute("src")) video.src = previewSrc;
    video.play().catch(() => {}); // The still stays visible if autoplay is blocked.
  }

  function stopPreview() {
    const video = preview.current;
    if (!video?.hasAttribute("src")) return;
    video.removeAttribute("data-playing");
    video.pause();
    video.currentTime = 0;
  }

  function play(event) {
    stopPreview();
    const video = player.current;
    const target = stage.current ?? video;
    const fullscreen = document.fullscreenEnabled && typeof target.requestFullscreen === "function";
    setFailed(false);
    // Let iPhone open its own player when the page cannot request fullscreen.
    video.playsInline = !!caption || fullscreen || typeof video.webkitEnterFullscreen !== "function";
    stage.current?.toggleAttribute("data-pointer-open", event.detail > 0);
    dialog.current.showModal();
    video.focus({ preventScroll: true });
    if (!video.hasAttribute("src") || video.error) video.src = src;
    else if (restart) video.currentTime = 0;

    // Keep the caption in the fullscreen layer alongside the native video controls.
    video.play().catch(() => {});
    if (fullscreen) target.requestFullscreen().catch(() => {});
  }

  function exitPlayer() {
    if (document.fullscreenElement && dialog.current.contains(document.fullscreenElement)) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function close() {
    if (dialog.current.open) return;
    player.current.pause();
    exitPlayer();
    launch.current.focus({ preventScroll: true });
  }

  const playerControls = (
    <>
      <video ref={player} controls playsInline preload="none" poster={poster} aria-label={title}
        onError={() => {
          setFailed(true);
          exitPlayer();
        }} />
      <button type="button" className="media-close" aria-label="Fermer la vidéo" onClick={() => dialog.current.close()}>×</button>
    </>
  );

  return (
    <>
      <button type="button" className={className} ref={launch} aria-label={label} aria-haspopup="dialog"
        onPointerEnter={previewSrc ? startPreview : undefined}
        onPointerLeave={previewSrc ? stopPreview : undefined}
        onPointerCancel={previewSrc ? stopPreview : undefined}
        onClick={play}>
        {children}
        {previewSrc && (
          <video ref={preview} muted playsInline loop preload="none" aria-hidden="true" tabIndex={-1}
            onPlaying={({ currentTarget }) => {
              if (!currentTarget.paused) currentTarget.setAttribute("data-playing", "");
            }}
            onError={stopPreview} />
        )}
      </button>
      <dialog ref={dialog} className="media-dialog video-dialog" aria-label={title} onClose={close}>
        {caption ? (
          <div className="flight-stage" ref={stage}
            onKeyDownCapture={event => {
              if (event.key === "Tab") event.currentTarget.removeAttribute("data-pointer-open");
            }}
            onClick={event => {
              if (event.target === event.currentTarget) dialog.current.close();
            }}>
            {playerControls}
            {!failed && <span className="flight-caption">{caption}</span>}
          </div>
        ) : playerControls}
        {failed && <p role="alert">Lecture indisponible. <a href={src} target="_blank" rel="noreferrer">Ouvrir la vidéo</a></p>}
      </dialog>
    </>
  );
}
