import test from "node:test";
import assert from "node:assert/strict";
import { encodeKart, receiveKart, readThermometer } from "../src/bench/logic.js";
import { kartGeometry } from "../src/bench/kartGeometry.js";

test("Kart · bornes des entrées analogiques et position du klaxon", () => {
  assert.deepEqual(encodeKart(0, 0, false), { address: 0x21, data: 0x00 });
  assert.deepEqual(encodeKart(1023, 1023, true), { address: 0xa1, data: 0xfe });
  assert.deepEqual(encodeKart(512, 512, false), { address: 0x21, data: 0x8f });
});

test("Kart · les 496 combinaisons de consignes restent distinctes et réversibles", () => {
  const commands = new Set();
  for (let power = 0; power <= 7; power++) {
    for (let steering = 0; steering <= 30; steering++) {
      for (const horn of [false, true]) {
        const frame = encodeKart(power * 128 + 64, Math.floor((steering + 0.5) * 1024 / 31), horn);
        commands.add(frame.address * 256 + frame.data);
        assert.deepEqual(receiveKart(frame), { received: true, power, steering, horn });
      }
    }
  }
  assert.equal(commands.size, 496);
});

test("Kart · absence de trame ou autre équipe", () => {
  for (const frame of [null, { address: 0x15, data: 0x0f }, { address: 22, data: 254 }, { address: 0x96, data: 255 }]) {
    assert.deepEqual(receiveKart(frame), { received: false, power: 0 });
  }
});

test("Thermomètre · un seul voyant actif hors des seuils", () => {
  for (let voltage = 320; voltage <= 430; voltage++) {
    if (voltage === 360 || voltage === 390) continue;
    const result = readThermometer(voltage, false);
    assert.deepEqual(result, {
      cold: voltage < 360,
      warm: voltage > 360 && voltage < 390,
      hot: voltage > 390,
    });
  }
});

test("Thermomètre · basculement et inversion du comparateur chaud", () => {
  assert.deepEqual(readThermometer(360, false), { cold: null, warm: null, hot: false });
  assert.deepEqual(readThermometer(390, false), { cold: false, warm: null, hot: null });
  assert.deepEqual(readThermometer(350, true), { cold: true, warm: false, hot: true });
  assert.deepEqual(readThermometer(370, true), { cold: false, warm: false, hot: true });
  assert.deepEqual(readThermometer(400, true), { cold: false, warm: true, hot: false });
});

test("Géométrie · triangles complets, positions et normales finies", () => {
  const mesh = kartGeometry();
  assert.ok(mesh.length > 0);
  assert.equal(mesh.length % 33, 0);
  assert.ok(mesh.every(Number.isFinite));
});
