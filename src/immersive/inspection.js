// Screen coordinates are fractions of the viewport, measured from its centre.
// This keeps a trace under the pointer even if the canvas is drawn at Retina resolution.
export const homeFrame = { zoom: 1, x: 0, y: 0 };

export function zoomAt(frame, factor, x = 0, y = 0, dx = 0, dy = 0) {
  const zoom = Math.min(5, Math.max(1, frame.zoom * factor));
  if (zoom === 1) return homeFrame;
  const ratio = zoom / frame.zoom;
  const limit = (zoom - 1) / 2;
  const bound = v => Math.min(limit, Math.max(-limit, v));
  return {
    zoom,
    x: bound(x + (frame.x - x) * ratio + dx),
    y: bound(y + (frame.y - y) * ratio + dy),
  };
}

// Compose each drag in the viewer's axes, after the scripted pose and side flip.
// Unit quaternions let the user cross either pole without reversing the controls.
export function spin(rotation, dx, dy) {
  const angle = Math.hypot(dx, dy);
  if (!angle) return rotation;
  const [x,y,z,w] = rotation ?? [0,0,0,1];
  const k = Math.sin(angle/2) / angle;
  const a = dy*k, b = dx*k, c = Math.cos(angle/2);
  const q = [c*x + a*w + b*z, c*y + b*w - a*z, c*z + a*y - b*x, c*w - a*x - b*y];
  const length = Math.hypot(...q) * (q[3] < 0 ? -1 : 1);
  return q.map(v => v/length);
}

// Interpolate over the shorter arc to the guided view.
export function unwind(rotation, blend) {
  if (!rotation || blend >= 1) return null;
  if (!blend) return rotation;
  const [x,y,z,w] = rotation;
  const length = Math.hypot(x,y,z);
  if (length < 1e-10) return null;
  const half = Math.atan2(length,w) * (1-blend);
  const k = Math.sin(half)/length;
  return [x*k,y*k,z*k,Math.cos(half)];
}

export function withSpin(base, rotation) {
  if (!rotation) return base;
  const [x,y,z,w] = rotation;
  return point => {
    const [a,b,c] = base(point);
    const u = 2*(y*c-z*b), v = 2*(z*a-x*c), t = 2*(x*b-y*a);
    return [a+w*u+y*t-z*v, b+w*v+z*u-x*t, c+w*t+x*v-y*u];
  };
}
