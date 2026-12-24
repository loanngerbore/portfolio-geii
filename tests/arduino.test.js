import test from "node:test";
import assert from "node:assert/strict";
import { initial, mapTouch, sampleAt, press, resume } from "../src/arduino/touch.js";

test("Le capteur inverse l’axe horizontal et croise les axes du TFT", () => {
  assert.deepEqual(mapTouch(130, 900), { x: 0, y: 0 });
  assert.deepEqual(mapTouch(945, 120), { x: 240, y: 320 });
  assert.deepEqual(mapTouch(844, 412), { x: 150, y: 280 });
  for (let x = 0; x < 240; x++) assert.equal(sampleAt(x, 0).x, x);
  for (let y = 0; y < 320; y++) assert.equal(sampleAt(0, y).y, y);
});

test("Le premier appui lance la partie, le suivant décale les quatre lignes", () => {
  const start = press(initial, sampleAt(0, 0), 0);
  assert.equal(start.phase, "play");
  assert.equal(start.score, 0);
  const reading = sampleAt(210, 280);
  const next = press(start, reading, 0);
  assert.deepEqual(next, { phase: "play", rows: [0, 2, 1, 2], score: 1, last: reading });
  assert.deepEqual(initial.rows, [2, 1, 2, 3]);
});

test("La condition du sketch inclut les deux bords horizontaux et la ligne 240", () => {
  const state = { ...initial, phase: "play", rows: [0, 2, 1, 2] };
  const at = (x, y) => press(state, sampleAt(x, y), 1).phase;
  assert.equal(at(120, 240), "play");
  assert.equal(at(180, 319), "play");
  assert.equal(at(119, 240), "lost");
  assert.equal(at(181, 319), "lost");
  assert.equal(at(150, 239), "lost");
});

test("À dix points, la partie marque une pause puis reprend au même score", () => {
  let state = press(initial, sampleAt(10, 10), 0);
  const hit = () => press(state, sampleAt(state.rows[3] * 60 + 30, 280), state.score % 4);
  for (let i = 0; i < 10; i++) state = hit();
  assert.equal(state.phase, "ten");
  assert.equal(state.score, 10);
  assert.equal(hit(), state);
  state = resume(state);
  assert.equal(state.phase, "play");
  assert.equal(hit().score, 11);
});

test("Après une erreur, le score est remis à zéro au démarrage suivant et les lignes sont conservées", () => {
  const start = press(initial, sampleAt(20, 20), 0);
  const next = press(start, sampleAt(210, 280), 1);
  const lost = press(next, sampleAt(30, 30), 2);
  assert.equal(lost.phase, "lost");
  assert.equal(press(lost, sampleAt(10, 10), 2), lost);
  const menu = resume(lost);
  assert.equal(menu.phase, "menu");
  assert.equal(menu.score, 1);
  const restart = press(menu, sampleAt(30, 30), 3);
  assert.equal(restart.score, 0);
  assert.deepEqual(restart.rows, next.rows);
});
