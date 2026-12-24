// Deterministic comparison of full revolutions, not a match success rate.
// Optionally pass the src/rms directory of a previous checkout.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const dir = process.argv[2] ? pathToFileURL(resolve(process.argv[2]) + "/") : new URL("../src/rms/", import.meta.url);
const { scene, tick, place, sense } = await import(new URL("arena.js", dir));
const { start, STEP } = await import(new URL("controller.js", dir));

let firstAttempts = 0, firstLoops = 0;
const results = [10000, 18000, 30000, 60000].map(time => ({
  seconds: time / 1000, starts: 0, reverse: 0, fullTurn: 0, beforeExit: 0, fell: 0,
}));

function simulate(x, angle, tx, ty) {
  // Identical non-overlapping poses across revisions, independent of presets.
  const s = scene("search");
  Object.assign(s, { x, y: 0, angle, trail: [[x, 0]] });
  place(s, tx, ty);
  s.sensors = sense(s);
  start(s.drive, false);
  let since, phase, count = 0, loop = false, beforeExit = false;
  for (const result of results) {
    for (let t = s.time; t < result.seconds * 1000 && !loop && !s.fallen; t += STEP) {
      tick(s);
      if (phase !== s.drive.phase) {
        phase = s.drive.phase;
        since = phase === "left" || phase === "right" ? s.angle : undefined;
        if (since !== undefined) count++;
      }
      if (since !== undefined && Math.abs(s.angle - since) >= 2 * Math.PI) {
        loop = true;
        beforeExit = !s.out;
      }
    }
    result.starts++;
    if (count) result.reverse++;
    if (loop) result.fullTurn++;
    if (beforeExit) result.beforeExit++;
    if (s.fallen) result.fell++;
  }
  if (count) firstAttempts++;
  if (count === 1 && loop) firstLoops++;
}

for (const x of [5, 14, 26]) {
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      const bearing = j * Math.PI / 6 + .13;
      const tx = 22 * Math.sin(bearing), ty = -22 * Math.cos(bearing);
      if (Math.hypot(tx - x, ty) >= 14) simulate(x, i * Math.PI / 6, tx, ty);
    }
  }
}
console.table(results);
console.log({ firstAttempts, firstLoops });
