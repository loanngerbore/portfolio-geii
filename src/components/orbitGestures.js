// Only listen on the frame, including its pins and toolbars. Ordinary wheel
// events still drive the scroll narrative and the rest of the page stays native.
export function bindOrbitZoom(frame, surface, change) {
  let safariScale = null, pinch = null;
  const options = { passive: false, capture: true };

  function apply(factor, point, dx = 0, dy = 0) {
    const rect = surface.getBoundingClientRect();
    if (!rect.width || !rect.height || !Number.isFinite(factor) || factor <= 0) return;
    const anchor = (p, start, size) => p >= start && p <= start + size ? (p-start)/size - .5 : 0;
    change(factor, anchor(point.clientX,rect.left,rect.width),
      anchor(point.clientY,rect.top,rect.height), dx/rect.width, dy/rect.height);
  }

  function wheel(event) {
    if (!event.ctrlKey) return;
    event.preventDefault();
    if (safariScale !== null || pinch) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1);
    apply(Math.exp(-Math.max(-100, Math.min(100, delta)) * .01), event);
  }

  // Safari sends a cumulative scale. On iOS prefer the two touch positions.
  function gesture(event) {
    event.preventDefault();
    if (event.type === "gestureend") {
      safariScale = null;
      return;
    }
    if (!pinch && event.type === "gesturechange") apply(event.scale / (safariScale || 1), event);
    safariScale = event.scale || 1;
  }

  function touch(event) {
    if (event.touches.length !== 2) {
      pinch = null;
      return;
    }
    event.preventDefault();
    const [a,b] = event.touches;
    const point = {
      clientX: (a.clientX+b.clientX)/2, clientY: (a.clientY+b.clientY)/2,
      distance: Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),
    };
    if (pinch?.distance) apply(point.distance/pinch.distance, pinch,
      point.clientX-pinch.clientX, point.clientY-pinch.clientY);
    pinch = point;
  }

  const handlers = { wheel, gesturestart: gesture, gesturechange: gesture, gestureend: gesture,
    touchstart: touch, touchmove: touch, touchend: touch, touchcancel: touch };
  for (const [type, handler] of Object.entries(handlers)) frame.addEventListener(type, handler, options);
  return () => {
    for (const [type, handler] of Object.entries(handlers)) frame.removeEventListener(type, handler, options);
  };
}
