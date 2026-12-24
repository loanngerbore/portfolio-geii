import { useEffect, useRef, useSyncExternalStore } from "react";
import { bindOrbitZoom } from "./orbitGestures.js";
import "./orbit.css";

const step = Math.PI / 8;

function OrbitControls({ orbit, onReset }) {
  const zoom = useSyncExternalStore(orbit.subscribe, orbit.getControls, () => null);
  if (zoom === null) return null;
  return (
    <div className="orbit-controls">
      {zoom > 0 && <span>×{zoom.toFixed(1).replace(".", ",")}</span>}
      <button type="button" onClick={onReset} aria-label="Recentrer la vue" title="Recentrer la vue">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 9a7 7 0 1 1 1.5 5M3 3v6h6" />
        </svg>
      </button>
    </div>
  );
}

export default function Orbit({ label, controller, free = false, redraw, onTurn, onReset, children }) {
  const surface = useRef(null);
  const refresh = useRef(redraw);
  useEffect(() => { refresh.current = redraw; }, [redraw]);
  useEffect(() => {
    const node = surface.current;
    return bindOrbitZoom(node.closest("[data-orbit-frame]"), node, (...args) => {
      controller.current.zoom(...args);
      refresh.current();
    });
  }, [controller]);

  function rotate(dx, dy) {
    if (!free) return onTurn(dx, dy);
    controller.current.turnBoard(dx, dy);
    redraw();
  }

  const pointer = useRef(null);

  function start(event) {
    if (!event.isPrimary) {
      pointer.current = null;
      return;
    }
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  function move(event) {
    const origin = pointer.current;
    if (origin?.id !== event.pointerId) return;
    const dx = event.clientX - origin.x, dy = event.clientY - origin.y;
    origin.x = event.clientX;
    origin.y = event.clientY;
    const { clientWidth, clientHeight } = event.currentTarget;
    const { zoom } = controller.current.frame;
    if (event.shiftKey && zoom > 1) {
      controller.current.zoom(1, 0, 0, dx/clientWidth, dy/clientHeight);
      redraw();
      return;
    }
    const gain = Math.PI * 1.65 / clientWidth / zoom;
    rotate(dx * gain, event.pointerType === "touch" ? 0 : dy * gain * (free ? 1 : .4));
  }

  return (
    <div className="orbit" role="group" aria-label={label}
      onKeyDown={event => {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        if (["+", "=", "-"].includes(event.key)) {
          event.preventDefault();
          controller.current.zoom(event.key === "-" ? 1/1.25 : 1.25);
          redraw();
        } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          rotate(event.key === "ArrowLeft" ? -step : step, 0);
        } else if (event.key === "Home") {
          event.preventDefault();
          onReset();
        }
      }}
    >
      <div ref={surface} className="orbit-surface" tabIndex={0} role="group" aria-label="Flèches pour pivoter, plus et moins pour zoomer, début pour recentrer" onPointerDown={start} onPointerMove={move}
        onLostPointerCapture={() => { pointer.current = null; }}>
        {children}
      </div>
      <OrbitControls orbit={controller.current} onReset={() => {
        surface.current.focus({ preventScroll: true });
        onReset();
      }} />
    </div>
  );
}
