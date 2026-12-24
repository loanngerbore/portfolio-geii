import { CALIBRATION, controller, dispatch, onSharp, sharpCm, STEP } from "./controller.js";
import { AXLE, contact, FOOT, integrate, RADIUS, wheelSpeed, WHITE } from "./physics.js";
export { FOOT, RADIUS, WHITE };

// Local right/forward offsets, estimated from the chassis and training clips.
// The prototype reads its side Sharp on the RIGHT (not the PCB's left).
export const floorPoints = [[-2.8, 3.65], [2.8, 3.65], [0, -4.1]];
export const beams = [
  { x: -2, y: 3.8, direction: 0, range: 40 },
  { x: 2, y: 3.8, direction: 0, range: 40 },
  { x: 4, y: -1, direction: Math.PI / 2, range: 20 },
];
export const spread = Math.atan(6 / 80);
const SHARP_US = 38300;
const SPOT = .15; // CNY70 footprint radius (estimate)
export const scenes = {
  duel: [-6, 8, Math.atan2(3, 4), 6, -8],
  side: [-7.5, 0, 0, 7.5, 0],
  edge: [0, -32.5, 0, -4, -12],
  search: [-12, 6, 0, 12, -4],
};

export function scene(id, pose = scenes[id]) {
  const [x, y, angle, tx, ty, targetAngle = Math.atan2(x - tx, ty - y)] = pose;
  const state = {
    x, y, angle, tx, ty, targetAngle, time: 0, low: false, drive: controller(),
    trail: [[x, y]], out: false, fallen: false, contact: false, vl: 0, vr: 0, speed: 0, spin: 0,
    nextSharp: 0,
  };
  refreshSharp(state);
  state.sensors = sense(state);
  return state;
}

// Area fraction of a small circular spot past the tangent to the ring.
// White is an annulus: beyond the outer edge there is no reflected light.
function fraction(distance) {
  if (distance <= -SPOT) return 0;
  if (distance >= SPOT) return 1;
  const x = distance / SPOT;
  return .5 + (Math.asin(x) + x * Math.sqrt(1 - x * x)) / Math.PI;
}

export function lineADC(s, index) {
  const [right, forward] = floorPoints[index];
  const cos = Math.cos(s.angle), sin = Math.sin(s.angle);
  const x = s.x + right * cos + forward * sin;
  const y = s.y + right * sin - forward * cos;
  const radius = Math.sqrt(x * x + y * y);
  return Math.round(1000 - 480 * fraction(radius - WHITE) + 503 * fraction(radius - RADIUS));
}

// First intersection of a ray with Orange in its own coordinate system.
function ray(x, y, angle, width, length) {
  const dx = Math.sin(angle) || Number.EPSILON, dy = -Math.cos(angle) || Number.EPSILON;
  const a = (-width - x) / dx, b = (width - x) / dx;
  const c = (-length - y) / dy, d = (length - y) / dy;
  const enter = Math.max(0, Math.min(a, b), Math.min(c, d));
  return enter <= Math.min(Math.max(a, b), Math.max(c, d)) ? enter : Infinity;
}

export function distanceToTarget(s, beam) {
  if (s.out) return Infinity;
  const cos = Math.cos(s.angle), sin = Math.sin(s.angle);
  const dx = s.x - s.tx + beam.x * cos + beam.y * sin;
  const dy = s.y - s.ty + beam.x * sin - beam.y * cos;
  const ct = Math.cos(s.targetAngle), st = Math.sin(s.targetAngle);
  const x = dx * ct + dy * st, y = dy * ct - dx * st;
  const angle = s.angle + beam.direction - s.targetAngle;
  const w = FOOT, h = FOOT - 1; // Above the low ramp
  // The closest point in the sector is either the projection on the box
  // or a point on one of the two limiting rays.
  const px = Math.max(-w, Math.min(w, x)) - x;
  const py = Math.max(-h, Math.min(h, y)) - y;
  const along = px * Math.sin(angle) - py * Math.cos(angle);
  const side = px * Math.cos(angle) + py * Math.sin(angle);
  if (along >= 0 && Math.abs(side) <= along * Math.tan(spread)) return Math.hypot(px, py);
  return Math.min(ray(x, y, angle - spread, w, h), ray(x, y, angle + spread, w, h));
}

// Approximate the individual sensors by inverting their bench calibration.
// Below 10 cm the real signal is ambiguous. Use near saturation at contact.
export function sharpADC(distance, index) {
  if (distance > 80) return 0;
  if (distance < 10) return 500;
  const [min, mid, max] = CALIBRATION[index];
  const raw = distance <= 45 ? min + (distance - 10) * (mid - min) / 35
    : mid + (distance - 45) * (max - mid) / 35;
  return Math.round(20 + 4800 / (raw + .5));
}

function refreshSharp(s) {
  s.distances = beams.map(beam => distanceToTarget(s, beam));
  s.adc = s.distances.map(sharpADC);
}

export function sense(s) {
  return { low: s.low, line: floorPoints.map((_, i) => lineADC(s, i)), sharp: s.adc.map(sharpCm) };
}

export function place(s, x, y) {
  if (s.fallen) return;
  const scale = (RADIUS - FOOT) / Math.max(RADIUS - FOOT, Math.hypot(x, y));
  const tx = x * scale, ty = y * scale;
  const targetAngle = Math.atan2(s.x - tx, ty - s.y);
  if (contact(s, tx, ty, targetAngle)) return;
  Object.assign(s, { tx, ty, out: false, contact: false, targetAngle });
  if (s.drive.phase === "waiting") refreshSharp(s);
  s.sensors = sense(s);
}

// Read-only construction for the overlay. Project A2 around the actual
// instantaneous centre of rotation only once both motors are up to speed.
// Never feed this prediction into the sketch or the contact solver.
export function missedOrbit(s) {
  const d = s.drive;
  if ((d.phase !== "left" && d.phase !== "right") || d.transition || s.contact || s.fallen) return null;
  if (Math.abs(s.spin) < .01 || Math.abs(s.vl - wheelSpeed(d.left, 0)) > .01 ||
      Math.abs(s.vr - wheelSpeed(d.right, 1)) > .01) return null;
  const radius = s.speed / s.spin;
  const cos = Math.cos(s.angle), sin = Math.sin(s.angle);
  const x = s.x - AXLE * sin + radius * cos;
  const y = s.y + AXLE * cos + radius * sin;
  const [right, forward] = floorPoints[2];
  const rear = Math.hypot(radius - right, AXLE + forward);
  const gap = WHITE - Math.hypot(x, y) - rear;
  return gap > SPOT ? { x, y, rear, gap } : null;
}

export function finished(s) {
  return s.fallen || (s.drive.phase === "stop" && Math.max(Math.abs(s.vl), Math.abs(s.vr)) < .01);
}

export function tick(s) {
  if (finished(s) || s.drive.phase === "waiting") return;
  const c = s.drive, x = s.x, y = s.y, a = s.angle;
  const input = pin => pin < 3 ? lineADC(s, pin) : s.adc[pin - 3];
  let now = s.time * 1000;
  const end = now + STEP * 1000;
  if (c.next === null && c.phase !== "stop") c.next = now;
  // Split travel at sensor updates and program events, independent of RAF.
  while (now < end && !s.fallen) {
    const next = Math.min(end, s.nextSharp, c.next ?? Infinity);
    if (next > now) integrate(s, (next - now) / 1e6);
    now = next;
    if (now === s.nextSharp) {
      refreshSharp(s);
      onSharp(c, s.adc, now);
      s.nextSharp += SHARP_US;
    }
    while (now === c.next) dispatch(c, s.low, input);
  }
  s.time += STEP;
  s.spin = (s.angle - a) * 1000 / STEP;
  const mid = (s.angle + a) / 2;
  s.speed = ((s.x - x) * Math.sin(mid) - (s.y - y) * Math.cos(mid)) * 1000 / STEP;
  const last = s.trail.at(-1);
  if (s.time % 55 === 0 && Math.hypot(s.x - last[0], s.y - last[1]) > .05) {
    s.trail.push([s.x, s.y]);
    if (s.trail.length > 78) s.trail.shift();
  }
  s.sensors = sense(s);
}
