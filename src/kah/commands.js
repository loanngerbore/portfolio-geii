import { encodeKart, receiveKart } from "../bench/logic.js";

export const initial = { power: 4, steering: 15, horn: false, hold: null };

// Test vectors from ESS_RCPT_TRAITEMENT (DDV pp. 103–104).
export const presets = [
  ["Arrêt", 0, 15, false],
  ["Plein gaz", 7, 15, false],
  ["Gauche", 7, 0, false],
  ["Droite", 7, 30, false],
  ["Klaxon", 7, 15, true],
];

export function updateCommand(state, change) {
  // A missing frame cancels thrust. The receiver does not update the servo
  // or buzzer until another valid command arrives (DDV pp. 109–110).
  if (change === "toggle") {
    const { hold, steering, horn } = state;
    return { ...state, hold: hold ? null : { steering, horn } };
  }
  return { ...state, ...change };
}

export function linkState(state) {
  const { power, steering, horn, hold } = state;
  // Sample the middle of each ADC interval, including the centre position.
  const frame = encodeKart(power * 128 + 64, Math.floor((steering + .5) * 1024 / 31), horn);
  const output = { ...receiveKart(hold ? null : frame), ...hold };
  return { ...state, frame, output };
}

export const hex = byte => "0x" + byte.toString(16).padStart(2, "0").toUpperCase();
