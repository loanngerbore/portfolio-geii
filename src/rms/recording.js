import { finished, tick } from "./arena.js";
import { start } from "./controller.js";

const SAMPLE = 50;
const LIMIT = 12000 / SAMPLE + 1;

// Bounded local recording. A rewind keeps the future available until the
// visitor resumes or changes an input. Samples own their motor queues,
// hysteresis counters and trajectory, so restoring one is deterministic.
export function recording(initial) {
  const frames = [structuredClone(initial)];
  let cursor = 0;
  let current = initial;
  function branch() {
    frames.length = cursor + 1;
  }
  function record() {
    const sample = structuredClone(current);
    if (frames[cursor].time === sample.time) frames[cursor] = sample;
    else {
      frames.push(sample);
      while (frames.length > LIMIT || current.time - frames[0].time > 12000) frames.shift();
      cursor = frames.length - 1;
    }
  }
  return {
    get value() { return current; },
    snapshot() {
      return { ...current, drive: { ...current.drive }, trail: current.trail.slice(),
        cursor, count: frames.length, since: frames[0].time, until: frames.at(-1).time };
    },
    seek(index) {
      cursor = Math.max(0, Math.min(frames.length - 1, index));
      current = structuredClone(frames[cursor]);
    },
    change(input) {
      branch();
      input(current);
      // Coalesce pointer events that fall within a single sampling interval.
      if (current.time - frames[cursor].time >= SAMPLE || current.time === frames[cursor].time) record();
      else frames[cursor] = structuredClone(current);
    },
    resume() {
      branch();
      start(current.drive, current.low);
    },
    next() {
      tick(current);
      if (current.time % SAMPLE === 0 || finished(current)) record();
    },
  };
}
