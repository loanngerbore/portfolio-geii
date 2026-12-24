// The calibration, the first four tiles and the pauses come from the sketch
// on pp. 5–7 of the report. The browser only supplies discrete presses.
export const initial = {
  phase: "menu", rows: [2, 1, 2, 3], score: 0, last: null,
};

export function mapTouch(px, py) {
  // Arduino map() uses integer division and the touchscreen axes are crossed.
  return {
    x: Math.trunc((900 - py) * 240 / 780),
    y: Math.trunc((px - 130) * 320 / 815),
  };
}

export function sampleAt(x, y) {
  // Pick a raw reading that would land on the requested TFT pixel.
  const px = 130 + Math.ceil(y * 815 / 320);
  const py = 900 - Math.ceil(x * 780 / 240);
  return { px, py, ...mapTouch(px, py) };
}

export function scrollRows(rows, column) {
  return [column, rows[0], rows[1], rows[2]];
}

export function press(state, reading, column) {
  if (state.phase === "menu") {
    // The program resets the score at start, but only initialises tab[] at boot.
    return { ...initial, rows: state.rows, phase: "play" };
  }
  if (state.phase !== "play") return state;
  const left = state.rows[3] * 60;
  const { x, y } = reading;
  // The original sketch includes both horizontal endpoints of the rectangle.
  if (y < 240 || x < left || x > left + 60) {
    return { ...state, phase: "lost", last: reading };
  }
  const score = state.score + 1;
  return { phase: score === 10 ? "ten" : "play", rows: scrollRows(state.rows, column), score, last: reading };
}

export function resume(state) {
  if (state.phase === "ten") return { ...state, phase: "play" };
  if (state.phase === "lost") return { ...state, phase: "menu" };
  return state;
}
