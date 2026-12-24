import { homeFrame, spin, unwind, zoomAt } from "./inspection.js";

// The chapters occupy equal widths on screen, but different scroll distances.
export const modelStarts = [0, .14, .47, .75];
export const zoomEnd = .58;
export const sumoStarts = [...modelStarts.map(start => start * zoomEnd), .62];

export function chapterProgress(progress, starts) {
  const index = starts.findLastIndex(start => progress >= start);
  const end = starts[index + 1] ?? 1;
  const fraction = (progress - starts[index]) / (end - starts[index]);
  return { index, fill: (index + fraction) / starts.length };
}

const ease = t => t * t * (3 - 2 * t);

// Keep the user's angle until the next scroll. The trackpad sets the target,
// never the speed of the return: a single wheel event can cross a whole step.
export function createGuidedOrbit(minPitch, maxPitch, cues = []) {
  const offset = { yaw: 0, pitch: 0 };
  let previous, position, returning;
  let frame = homeFrame, rotation = null;
  let preset, aligning;
  const listeners = new Set();

  // Only notify the overlay when its visible state or displayed precision changes.
  let controls = null;
  function updateControls() {
    const turned = Math.hypot(offset.yaw, offset.pitch) > 1e-6 ||
      (rotation && Math.abs(rotation[3]) < 1 - 1e-12);
    const next = frame.zoom > 1 ? Math.max(1, Math.round(frame.zoom * 10) / 10) : turned ? 0 : null;
    if (controls === next) return;
    controls = next;
    for (const listener of listeners) listener();
  }

  function reset() {
    offset.yaw = offset.pitch = 0;
    frame = homeFrame;
    aligning = rotation = null;
    returning = null;
    position = previous;
    if (controls !== null) updateControls();
  }

  function turn(dx, dy, progress = previous) {
    previous = progress;
    returning = null;
    const angle = offset.yaw + dx;
    offset.yaw = Math.atan2(Math.sin(angle), Math.cos(angle));
    offset.pitch = Math.max(minPitch, Math.min(maxPitch, offset.pitch + dy));
    updateControls();
  }

  function turnBoard(dx, dy) {
    returning = null;
    aligning = null;
    rotation = spin(rotation, dx, dy);
    updateControls();
  }

  // Face and plan controls should still land on the requested view after
  // a free turn. Blend out the extra rotation without losing magnification.
  function alignBoard(back, plan, time, instant) {
    const next = Number(back) + 2 * Number(plan);
    if (preset !== next && rotation && !returning) aligning = { rotation, time };
    preset = next;
    if (!aligning) return false;
    const t = instant ? 1 : Math.min(1, (time - aligning.time) / 320);
    rotation = unwind(aligning.rotation, ease(t));
    updateControls();
    if (t === 1) aligning = null;
    return !!aligning;
  }

  function zoom(...args) {
    returning = null;
    frame = zoomAt(frame, ...args);
    updateControls();
  }

  function follow(progress, time, instant = false) {
    const moved = previous !== undefined && progress !== previous;
    previous = progress;
    if ((instant && (moved || returning)) || (!returning && !offset.yaw && !offset.pitch && !rotation && frame === homeFrame)) {
      reset();
      return false;
    }
    if (!returning) {
      if (!moved) {
        position ??= progress;
        return false;
      }
      aligning = null;
      const angle = rotation ? 2 * Math.acos(Math.min(1, rotation[3])) : Math.hypot(offset.yaw, offset.pitch);
      const arc = Math.min(1, angle / Math.PI);
      returning = { ...offset, frame, rotation, time, origin: position ?? progress, duration: 420 + 210 * arc };
    }

    const { yaw, pitch, origin, duration } = returning;
    const elapsed = time - returning.time;
    const blend = ease(Math.min(1, elapsed / duration));
    offset.yaw = yaw - yaw * blend;
    offset.pitch = pitch - pitch * blend;
    rotation = unwind(returning.rotation, blend);
    if (returning.frame !== homeFrame) {
      const { zoom, x, y } = returning.frame;
      frame = { zoom: 1 + (zoom-1)*(1-blend), x: x*(1-blend), y: y*(1-blend) };
    }

    // Reach the entrance to the exploded view with both offsets at zero.
    // If a flick went further, ease the remaining travel into the next shot.
    let limit = progress;
    for (const cue of cues) {
      if ((origin < cue && cue < limit) || (origin > cue && cue > limit)) limit = cue;
    }
    position = origin + (limit - origin) * blend;
    updateControls();
    if (elapsed < duration) return true;
    if (limit !== progress && elapsed < duration + 240) {
      position += (progress - limit) * ease((elapsed - duration) / 240);
      return true;
    }
    reset();
    return false;
  }

  return {
    offset, turn, turnBoard, alignBoard, zoom, reset, follow,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getControls: () => controls,
    get position() { return position; },
    get rotation() { return rotation; },
    get frame() { return frame; },
  };
}
