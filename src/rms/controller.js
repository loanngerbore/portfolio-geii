// EQ32, "Code" (breadboard), DDC rev. 3 §3.7. STEP is only the public clock.
// Events use integer microseconds. The entire running sketch can be rewound.
export const STEP = 5;
export const MAX_PWM = [400, 370];
export const THRESHOLD = 800;
export const CALIBRATION = [[10, 50, 76], [10, 43, 77], [10, 47, 70]];
const FRONT_CM = 40, SIDE_CM = 20;
const ADC = 104; // Approximate 13 clocks at 125 kHz on the UNO.
const MS = 1000;

export function controller() {
  return {
    phase: "waiting", left: 0, right: 0, transition: null, queue: [],
    lowSince: null, seeking: false, front: { active: false, count: 0 }, side: { active: false, count: 0 },
    next: null, task: "loop", inLoop: false, started: 0, pin: 0, samples: [], reads: [1000, 1000, 1000, 80, 80, 80],
  };
}

export function pwm(percent, max) {
  const magnitude = Math.min(100, Math.abs(percent));
  if (!magnitude) return 0;
  return Math.sign(percent) * (40 + Math.trunc((magnitude - 1) * (max - 40) / 99));
}

export function sharpCm(adc, channel) {
  const [min, mid, max] = CALIBRATION[channel];
  const raw = adc <= 75 ? 80 : adc >= 500 ? 10 : Math.trunc(4800 / (adc - 20));
  const cm = raw <= mid ? 10 + Math.trunc((raw - min) * 35 / (mid - min))
    : 45 + Math.trunc((raw - mid) * 35 / (max - mid));
  return Math.max(0, Math.min(80, cm));
}

function detect(sensor, distance, threshold) {
  const change = sensor.active ? distance >= threshold + 5 : distance <= threshold;
  sensor.count = change ? sensor.count + 1 : 0;
  if (sensor.count >= (sensor.active ? 3 : 2)) {
    sensor.active = !sensor.active;
    sensor.count = 0;
  }
}

export function start(c, low) {
  if (!low && (c.phase === "waiting" || c.phase === "stop")) {
    c.phase = "ready";
    c.task = "loop";
    c.lowSince = null;
  }
}

function batteryOK(c, low, now) {
  c.lowSince = low ? (c.lowSince ?? now) : null;
  if (!low || now - c.lowSince < 800 * MS) return true;
  Object.assign(c, { phase: "stop", left: 0, right: 0, seeking: false, next: null });
  return false;
}

function schedule(c, task, delay = 0) {
  c.task = task;
  c.next += delay;
}

function advance(c) {
  const [left, right, duration, transition] = c.queue.shift();
  Object.assign(c, { left, right, transition });
  if (transition) return schedule(c, "advance", duration * MS);
  // Arduino starts the manoeuvre clock AFTER commanderMoteurs returns.
  c.started = c.next;
  switch (c.phase) {
    case "right":
    case "left": return read(c, 2);
    case "turn":
    case "back":
    case "boost": return schedule(c, "poll");
    default: return schedule(c, "loop");
  }
}

function command(c, phase, left, right) {
  c.phase = phase;
  // A new target can supersede an order still queued during a motor delay.
  // Keep the remaining braking time if the wheels are already reversing.
  c.queue.length = 0;
  const reverse = c.left * left < 0 || c.right * right < 0;
  if (reverse) c.queue.push([0, 0, 100, "inversion"]);
  if (reverse || (!c.left && !c.right && Math.max(Math.abs(left), Math.abs(right)) > 60)) {
    c.queue.push([Math.trunc(left / 2), Math.trunc(right / 2), 50, "ramp"]);
  }
  c.queue.push([left, right, 0, null]);
  if (c.transition !== "inversion") advance(c);
}

// A0..A2 CNY, A3..A5 Sharp. Discard one conversion, settle, take five
// separate samples, including the final delay before computing the median.
function read(c, pin, delay = 0) {
  c.pin = pin;
  c.samples.length = 0;
  schedule(c, "sample", delay + ADC + (pin < 3 ? 80 : 150) + ADC);
}

function pursue(c, left, right) {
  c.seeking = !c.front.active;
  if (c.seeking) return command(c, "pivot", 90, -90);
  // Steer into a single front hit while driving forward. Both wheels run
  // flat out once the two beams agree, including at close range.
  const l = left <= FRONT_CM, r = right <= FRONT_CM;
  command(c, "attack", l && !r ? 50 : 100, r && !l ? 50 : 100);
}

// The interactive dohyo reacts to a new Sharp hit even during a blocking
// manoeuvre. No target coordinates or additional sensor samples are used.
export function onSharp(c, adc, now) {
  if (c.phase === "stop" || c.phase === "waiting") return;
  const [left, right, side] = adc.map(sharpCm);
  const ahead = Math.min(left, right) <= FRONT_CM;
  if (!ahead && side > SIDE_CM) return;
  if (c.phase === (ahead ? "attack" : "pivot")) return;
  c.front = { active: ahead, count: 0 };
  c.side = { active: !ahead, count: 0 };
  if (c.transition !== "inversion") c.next = now;
  pursue(c, left, right);
}

function combat(c) {
  const [, , , left, right, side] = c.reads;
  detect(c.front, Math.min(left, right), FRONT_CM);
  detect(c.side, side, SIDE_CM);
  if (c.front.active || c.side.active || c.seeking) return pursue(c, left, right);
  // Opposite wheel directions, as in the patrol tested on the prototype.
  command(c, "search", 65, -55);
}

function acquired(c, low) {
  const pin = c.pin;
  const median = c.samples.sort((a, b) => a - b)[2];
  c.reads[pin] = pin < 3 ? median : sharpCm(median, pin - 3);
  if (c.inLoop) {
    if (pin === 2) {
      const lg = c.reads[0] < THRESHOLD, ld = c.reads[1] < THRESHOLD, la = c.reads[2] < THRESHOLD;
      if ((lg || ld || la) && !c.front.active && !c.side.active) {
        c.inLoop = false;
        c.seeking = false;
        if (lg && ld) return command(c, "back", -75, -75);
        if (ld) return command(c, "right", -30, -80);
        if (lg) return command(c, "left", -80, -30);
        return command(c, "boost", 90, 90);
      }
    }
    if (pin === 5) return combat(c);
    return read(c, pin + 1);
  }
  if (c.phase === "boost") {
    if (median < THRESHOLD) return schedule(c, "loop");
    if (pin === 0) return read(c, 1);
    return schedule(c, "poll", 5 * MS);
  }
  if (median < THRESHOLD) return command(c, "boost", 90, 90);
  if (c.phase === "back") return schedule(c, "poll", 5 * MS);
  // The asymmetric reverse polls only A2 and D2. There is NO deadline.
  if (batteryOK(c, low, c.next)) read(c, 2, 5 * MS);
}

function poll(c, low) {
  const elapsed = c.next - c.started;
  if (c.phase === "back" && elapsed >= 250 * MS) return command(c, "turn", 90, -90);
  if (c.phase === "turn" && elapsed >= 350 * MS) return schedule(c, "loop");
  if (c.phase === "boost" && elapsed >= 700 * MS) return schedule(c, "loop");
  if (!batteryOK(c, low, c.next)) return;
  if (c.phase === "back") return read(c, 2);
  if (c.phase === "boost" && elapsed >= 200 * MS) return read(c, 0);
  schedule(c, "poll", 5 * MS);
}

// Run one scheduled event at c.next. No battery/ADC polls during motor delays.
export function dispatch(c, low, input) {
  switch (c.task) {
    case "loop":
      c.inLoop = true;
      if (batteryOK(c, low, c.next)) read(c, 0);
      break;
    case "sample": {
      c.samples.push(input(c.pin));
      const last = c.samples.length === 5;
      schedule(c, last ? "acquired" : "sample", (c.pin < 3 ? 40 : 100) + (last ? 0 : ADC));
      break;
    }
    case "acquired": acquired(c, low); break;
    case "advance": advance(c); break;
    case "poll": poll(c, low); break;
    default: throw new Error("Unknown controller event: " + c.task);
  }
}
