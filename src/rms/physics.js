import { MAX_PWM, pwm } from "./controller.js";

// cm, s, rad. Centre of the body for the drawing, midpoint of the two
// wheel contacts for odometry. Heading zero points up, positive clockwise.
export const RADIUS = 38.5;
export const WHITE = RADIUS - 2.5;
export const WHEEL = 6.9;
export const TREAD = .76;
export const TRACK = 9;
export const AXLE = 1; // behind the centre
export const FOOT = 4.9; // half-length and half-width of the collision envelope
// GM3/RM3 no-load curve, interpolated at nominal pack voltage. Estimates
// below describe the assembly, not measured motor or friction constants.
const rpm = 46 + (7.4 - 6) / 3 * (65 - 46);
export const FREE_SPEED = Math.PI * WHEEL * rpm / 60;
const DRIVE_TAU = .055, BRAKE_TAU = .024;
const DEAD_DUTY = .05;
const PUSH_SHARE = .33;
const ROLLING_SCRUB = .45; // estimated, see README

export function wheelSpeed(command, index) {
  // The sketch trims the faster right motor to 370/400 at full speed.
  const duty = Math.abs(pwm(command, MAX_PWM[index])) / 400;
  const gain = MAX_PWM[index] / 400 - DEAD_DUTY;
  return Math.sign(command) * FREE_SPEED * Math.max(0, duty - DEAD_DUTY) / gain;
}

function wheel(s, key, target, dt) {
  const before = s[key];
  const tau = !target || Math.abs(target) < Math.abs(before) ? BRAKE_TAU : DRIVE_TAU;
  const delta = (before - target) * Math.expm1(-dt / tau);
  s[key] += delta;
  return target * dt - tau * delta; // integral of the first-order response
}

// SAT for two oriented square envelopes. Use the same faces for glancing
// contacts and for placement, even when the centres are not aligned.
export function contact(s, tx, ty, angle) {
  const dx = tx - s.x, dy = ty - s.y;
  if (dx * dx + dy * dy >= 8 * FOOT * FOOT) return null;
  const diff = angle - s.angle;
  const span = FOOT * (1 + Math.abs(Math.sin(diff)) + Math.abs(Math.cos(diff)));
  let depth = Infinity, nx, ny;
  for (const a of [s.angle, angle]) {
    const cos = Math.cos(a), sin = Math.sin(a);
    const x = dx * cos + dy * sin, y = dy * cos - dx * sin;
    const px = span - Math.abs(x), py = span - Math.abs(y);
    if (px <= 0 || py <= 0) return null;
    if (px < depth) {
      depth = px;
      nx = cos * Math.sign(x);
      ny = sin * Math.sign(x);
    }
    if (py < depth) {
      depth = py;
      nx = -sin * Math.sign(y);
      ny = cos * Math.sign(y);
    }
  }
  return { depth, nx, ny };
}

export function integrate(s, dt) {
  const l = wheel(s, "vl", wheelSpeed(s.drive.left, 0), dt);
  const r = wheel(s, "vr", wheelSpeed(s.drive.right, 1), dt);
  const ds = (l + r) / 2;
  const freeYaw = (l - r) / TRACK;
  // Approximate scrub at the front support with an effective track.
  // Weight by cos² of the local slip angle: full correction in rolling
  // arcs, none for a pure pivot. Same law in either direction, on all
  // of the mat, irrespective of the program state and the border.
  const lateral = freeYaw * (AXLE + FOOT);
  const travel2 = ds * ds + lateral * lateral;
  const rolling = travel2 ? ds * ds / travel2 : 0;
  const da = freeYaw / (1 + ROLLING_SCRUB * rolling);
  const half = da / 2;
  // Exact circular arc for the two wheel increments. The centre sweeps
  // around the axle even on the spot, as do the optical heads.
  const chord = Math.abs(half) < 1e-8 ? ds : ds * Math.sin(half) / half;
  const across = 2 * AXLE * Math.sin(half);
  const sin = Math.sin(s.angle + half), cos = Math.cos(s.angle + half);
  s.x += chord * sin + across * cos;
  s.y += -chord * cos + across * sin;
  s.angle += da;
  const hit = !s.out && contact(s, s.tx, s.ty, s.targetAngle);
  s.contact = !!hit;
  if (hit) {
    // Compliant contact along the separating normal. Only part of the free
    // wheel travel moves Orange, the rest is lost to load and wheel slip.
    const { nx, ny, depth } = hit;
    const push = PUSH_SHARE * depth;
    s.tx += nx * push;
    s.ty += ny * push;
    s.x -= nx * (depth - push);
    s.y -= ny * (depth - push);
    s.out = s.tx * s.tx + s.ty * s.ty > RADIUS * RADIUS;
  }
  s.fallen = s.x * s.x + s.y * s.y > RADIUS * RADIUS;
}
