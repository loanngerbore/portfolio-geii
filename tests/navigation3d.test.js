import test from "node:test";
import assert from "node:assert/strict";
import { chapterProgress, createGuidedOrbit, modelStarts, sumoStarts } from "../src/immersive/navigation.js";
import { createBoardOrbit } from "../src/kah/view.js";

const centered = { yaw: 0, pitch: 0 };

test("3D · la ligne reste dans la case active sur toute la course", () => {
  for (const starts of [modelStarts, sumoStarts]) {
    const count = starts.length;
    starts.forEach((start, index) => {
      const end = starts[index + 1] ?? 1;
      assert.deepEqual(chapterProgress(start, starts), { index, fill: index / count });
      const middle = chapterProgress((start + end) / 2, starts);
      assert.equal(middle.index, index);
      assert.ok(Math.abs(middle.fill - (index + .5) / count) < 1e-10);
    });
    assert.equal(chapterProgress(1, starts).fill, 1);
  }
  const copper = chapterProgress(.65, sumoStarts);
  assert.equal(copper.index, 4);
  assert.ok(copper.fill > .8 && copper.fill < 1);
});

test("3D · rotation libre à l’arrêt, retour par le chemin court même après un petit défilement", () => {
  const orbit = createGuidedOrbit(-.33, .39, modelStarts);
  orbit.follow(.2, 0);
  orbit.turn(4 * Math.PI - .9, .8);
  assert.equal(orbit.follow(.2, 2000), false);
  assert.ok(Math.abs(orbit.offset.yaw + .9) < 1e-10);
  assert.equal(orbit.offset.pitch, .39);
  assert.ok(orbit.follow(.201, 2020));
  assert.ok(orbit.follow(.201, 2170));
  assert.ok(orbit.offset.yaw < -.6 && orbit.offset.yaw > -.9);
  assert.ok(orbit.follow(.201, 2320));
  assert.equal(orbit.follow(.201, 2680), false);
  assert.deepEqual(orbit.offset, centered);
});

test("3D · même un défilement rapide respecte l’angle dès l’ouverture des pièces", () => {
  function check(orbit, from, cue, to) {
    orbit.follow(from, 0);
    orbit.turn(3, -.35);
    const start = { ...orbit.offset };
    assert.ok(orbit.follow(to, 10));
    assert.deepEqual(orbit.offset, start);
    assert.equal(orbit.position, from);
    let previous = start.yaw;
    for (let time = 26; time < 1000; time += 16) {
      orbit.follow(to, time);
      const yaw = orbit.offset.yaw;
      assert.ok(yaw <= previous && previous - yaw < .13);
      if ((orbit.position - cue) * Math.sign(to - from) >= 0) {
        assert.deepEqual(orbit.offset, centered);
      }
      previous = yaw;
    }
    assert.equal(orbit.position, to);
    assert.deepEqual(orbit.offset, centered);
    orbit.follow(from, 1020);
    assert.deepEqual(orbit.offset, centered);
  }
  for (const starts of [sumoStarts, modelStarts]) {
    const orbit = createGuidedOrbit(-.42, .55, starts.slice(2, 4));
    check(orbit, starts[2] - .001, starts[2], starts[2] + .1);
    check(orbit, starts[3] + .02, starts[3], starts[3] - .01);
  }
  check(createBoardOrbit(), .4, .415, .59);
  check(createBoardOrbit(), .82, .8, .57);
});

test("3D · le kart libre revient progressivement, le mode réduit garde la rotation manuelle", () => {
  const orbit = createGuidedOrbit(-.25, .63);
  orbit.turn(3, .2, 120);
  assert.ok(orbit.follow(420, 10));
  assert.ok(orbit.follow(460, 310));
  assert.ok(orbit.offset.yaw > 1.5 && orbit.offset.yaw < 1.7);
  assert.equal(orbit.follow(460, 680), false);
  assert.deepEqual(orbit.offset, centered);
  orbit.turn(1, .2);
  assert.equal(orbit.follow(460, 700, true), false);
  assert.equal(orbit.offset.pitch, .2);
  assert.equal(orbit.follow(461, 720, true), false);
  assert.deepEqual(orbit.offset, centered);
});

test("3D · une nouvelle manipulation interrompt le retour, sans rotation en mode réduit", () => {
  const orbit = createBoardOrbit();
  orbit.follow(.55, 0);
  orbit.turn(1.7, .14);
  assert.ok(orbit.follow(.56, 20));
  orbit.turn(-.6, .05);
  const position = { ...orbit.offset };
  assert.equal(orbit.follow(.56, 800), false);
  assert.deepEqual(orbit.offset, position);
  assert.equal(orbit.follow(.57, 820, true), false);
  assert.deepEqual(orbit.offset, centered);
});
