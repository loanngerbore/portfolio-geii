import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { controller, dispatch, onSharp, pwm, sharpCm, start, STEP } from "../src/rms/controller.js";
import { beams, distanceToTarget, floorPoints, lineADC, missedOrbit, place, scene, sharpADC, tick } from "../src/rms/arena.js";
import { AXLE, contact, FOOT, FREE_SPEED, integrate, RADIUS, TRACK, TREAD, WHEEL, WHITE, wheelSpeed } from "../src/rms/physics.js";
import { recording } from "../src/rms/recording.js";
import { traces } from "../src/rms/traces.js";
import { headers, sumoHarness } from "../src/immersive/sumoHarness.js";
import { robotModels } from "../src/immersive/robotModels.js";
import { decodeBoard, boardPoint } from "../src/rms/board3d.js";

// Exercise the very same acquisition events as the arena with controlled
// ADC inputs. Times refer to the end of each conversion, in µs.
function bench() {
  const d = controller();
  const inputs = { low: false, adc: [800, 800, 800, 0, 0, 0] };
  const read = pin => inputs.adc[pin];
  start(d, false);
  d.next = 0;
  function until(time, input = read) {
    while (d.next !== null && d.next <= time) dispatch(d, inputs.low, input);
  }
  return { d, inputs, until };
}

const LOOP = 6534;
const FIRST = LOOP + 50000;
const LINES = 2712;
const REAR = 904;

test("RMS · ordre IR, acquisition séquentielle, démarrage progressif et échelle Pololu", () => {
  const s = scene("duel");
  tick(s);
  assert.equal(s.drive.phase, "waiting");
  assert.equal(s.time, 0);
  const { d, until } = bench();
  const pins = [];
  until(LOOP - 1, pin => { pins.push(pin); return pin < 3 ? 1000 : 0; });
  assert.deepEqual(pins, Array.from({length:30}, (_, i) => Math.floor(i / 5)));
  assert.deepEqual([d.left,d.right],[0,0]);
  until(LOOP);
  assert.deepEqual([d.left,d.right],[32,-27]);
  until(FIRST - 1, () => assert.fail("CAN pendant la rampe"));
  assert.equal(d.transition, "ramp");
  until(FIRST);
  assert.deepEqual([d.left,d.right],[65,-55]);
  assert.deepEqual([pwm(0,400),pwm(1,370),pwm(-1,400),pwm(85,400),pwm(-90,370)], [0,40,-40,345,-336]);
  assert.deepEqual([pwm(110,400),pwm(100,370)],[400,370]);
});

test("RMS · médiane de cinq conversions, noir à 800, blanc à 799", () => {
  const { d, until } = bench();
  const data = [[1000, 520, 800, 799, 801], [799, 801, 799, 1000, 520], [1000, 1000, 520, 520, 1000]];
  until(LINES, pin => data[pin].shift());
  assert.deepEqual(d.reads.slice(0,3), [800,799,1000]);
  assert.equal(d.phase, "right");
});

test("RMS · calibration et filtrage des lectures Arduino seules, sans intervention de la ronde", () => {
  for (let i=0; i<3; i++) {
    for (const cm of [10,45,80]) assert.equal(sharpCm(sharpADC(cm,i),i),cm);
  }
  const { d, inputs, until } = bench();
  inputs.adc[3] = 125;
  until(FIRST);
  assert.equal(d.reads[3], 40);
  assert.equal(d.phase, "search");
  inputs.adc[3] = 0;
  inputs.adc[4] = 141;
  until(FIRST + LOOP);
  assert.equal(d.reads[4], 40);
  assert.equal(d.phase, "attack");
  const full = FIRST + LOOP + 150000;
  until(full);
  assert.deepEqual([d.left,d.right],[100,50]);
  inputs.adc[3] = 117;
  inputs.adc[4] = 130;
  until(full + 4*LOOP);
  assert.deepEqual(d.reads.slice(3,5),[44,45]);
  assert.equal(d.phase, "attack");
  inputs.adc[3] = 115;
  until(full + 7*LOOP - 1);
  assert.equal(d.phase, "attack");
  until(full + 7*LOOP);
  assert.equal(d.phase, "search");
});

test("RMS · pivot mémorisé et pauses d’inversion du programme", () => {
  const { d, inputs, until } = bench();
  const pivot = FIRST + 2*LOOP;
  until(FIRST);
  inputs.adc[5] = 239; // 20 cm
  until(pivot);
  assert.equal(d.phase, "pivot");
  assert.deepEqual([d.left,d.right],[90,-90]);
  inputs.adc[5] = 198; // 25 cm
  until(pivot + 3*LOOP);
  assert.equal(d.side.active, false);
  assert.equal(d.phase, "pivot");
  inputs.adc[3] = 125;
  inputs.adc[4] = 141;
  const charge = pivot + 5*LOOP;
  until(charge);
  until(charge + 99999, () => assert.fail("CAN pendant la pause"));
  assert.equal(d.transition, "inversion");
  assert.deepEqual([d.left,d.right],[0,0]);
  until(charge + 100000);
  assert.deepEqual([d.left,d.right],[50,50]);
  until(charge + 150000);
  assert.deepEqual([d.phase,d.left,d.right],["attack",100,100]);
  assert.equal(d.seeking, false);
});

test("RMS · A2 seul en recul asymétrique sans délai maximal, reprise de l’avant à 200 ms", () => {
  for (const [front, expected] of [[0,[-80,-30]], [1,[-30,-80]]]) {
    const { d, inputs, until } = bench();
    inputs.adc[front] = 799;
    inputs.adc[3] = 500;
    const full = LINES + 50000;
    until(full);
    const last = full + 2000 * (5000 + REAR);
    until(last, pin => { assert.equal(pin,2); return 800; });
    assert.deepEqual([d.left,d.right], expected);
    inputs.adc[2] = 799;
    until(last + REAR);
    assert.equal(d.phase,"boost");
    const boost = last + REAR + 150000;
    until(boost);
    assert.deepEqual([d.left,d.right],[90,90]);
    inputs.adc[2] = 800;
    until(boost + 199999, () => assert.fail("Lecture de ligne prématurée"));
    // The short-circuit OR reads A1 only if A0 was black. After returning,
    // loop() must measure all three channels again before deciding.
    const recheck = boost + 200000 + (front + 1) * REAR + LINES;
    until(recheck - 1);
    assert.equal(d.phase, "boost");
    until(recheck);
    assert.equal(d.phase, front ? "right" : "left");
  }
});

test("RMS · double bordure, limite à 250 ms, pivot de 350 ms ou détection arrière", () => {
  const { d, inputs, until } = bench();
  inputs.adc.fill(520,0,2);
  const full = LINES + 50000;
  until(full);
  assert.deepEqual([d.phase,d.left,d.right],["back",-75,-75]);
  inputs.adc.fill(1000,0,2);
  const turn = full + Math.ceil(250000 / (5000 + REAR)) * (5000 + REAR);
  until(turn - 1);
  assert.equal(d.phase, "back");
  until(turn + 150000);
  assert.deepEqual([d.phase,d.left,d.right],["turn",90,-90]);
  until(turn + 500000 + LOOP);
  assert.equal(d.phase, "search");
  const early = bench();
  early.inputs.adc.fill(520,0,3);
  early.until(full + REAR);
  assert.equal(early.d.phase,"boost");
});

test("RMS · batterie faible pendant 800 ms, arrêt et double condition de reprise", () => {
  const { d, inputs, until } = bench();
  until(FIRST);
  inputs.low = true;
  until(FIRST + 800000);
  assert.equal(d.phase,"search");
  inputs.low = false;
  until(FIRST + 820000);
  inputs.low = true;
  until(FIRST + 1620000);
  assert.equal(d.phase, "search");
  until(FIRST + 1640000);
  assert.deepEqual([d.phase,d.left,d.right],["stop",0,0]);
  start(d,true);
  assert.equal(d.phase, "stop");
  start(d,false);
  assert.equal(d.phase, "ready");
});

function run(s, ms, inspect = () => {}) {
  start(s.drive, s.low);
  for (let i=0; i<ms; i+=STEP) {
    tick(s);
    inspect(s);
  }
  return s;
}

test("RMS · géométrie des CNY70, couronne finie, vide et seuil partiel", () => {
  assert.deepEqual([RADIUS, WHITE], [38.5, 36]);
  assert.ok(TRACK + TREAD < 10 && FOOT * 2 < 10 && AXLE + WHEEL/2 <= FOOT);
  for (const [i, [x, y]] of floorPoints.entries()) {
    for (const [r, value] of [[35,1000],[36,760],[37,520],[39,1023]]) {
      assert.equal(lineADC({x:-x, y:y-r, angle:0},i),value);
      assert.equal(lineADC({x:r-y, y:-x, angle:Math.PI/2},i),value);
    }
  }
});

test("RMS · accélération, freinage et pivot autour de l’essieu", () => {
  const s = scene("search");
  s.out = true;
  s.drive.left = s.drive.right = 100;
  integrate(s,.01);
  assert.ok(s.vl > 0 && s.vl < FREE_SPEED/2);
  integrate(s,.45);
  assert.ok(Math.abs(s.vl - FREE_SPEED) < .02);
  assert.ok(Math.abs(s.angle) < 1e-8);
  const before = s.y;
  s.drive.left = s.drive.right = 0;
  integrate(s,.1);
  assert.ok(before > s.y && before - s.y < .6 && s.vl < .4);
  s.vl = wheelSpeed(100,0);
  s.vr = wheelSpeed(-100,1);
  s.drive.left = 100;
  s.drive.right = -100;
  const x = s.x, y = s.y + AXLE;
  integrate(s,.2);
  assert.ok(Math.abs(s.angle - 2*FREE_SPEED*.2/TRACK) < 1e-8);
  assert.ok(Math.abs(s.x - AXLE*Math.sin(s.angle) - x) < 1e-8);
  assert.ok(Math.abs(s.y + AXLE*Math.cos(s.angle) - y) < 1e-8);
});

test("RMS · rotation autour de l’essieu en patrouille et symétrie du recul", () => {
  function arc(left, right) {
    const s = scene("search");
    s.out = true;
    Object.assign(s.drive, { left, right });
    s.vl = wheelSpeed(left,0);
    s.vr = wheelSpeed(right,1);
    integrate(s,.1);
    return (s.vl + s.vr) * .05 / s.angle;
  }
  const patrol = arc(65,-55), left = arc(-80,-30), right = arc(-30,-80);
  assert.ok(patrol > 0 && patrol < .5);
  assert.ok(left > 13 && left < 16 && right < 0);
  assert.ok(Math.abs(left + right) < .2);
  assert.ok(Math.abs(arc(80,30) - left) < 1e-8);
});

test("RMS · visée Sharp sur une face orientée, côté droit et maintien entre mesures", () => {
  const s = scene("duel",[0,0,0,0,-30,Math.PI]);
  const face = distanceToTarget(s,beams[0]);
  assert.ok(Math.abs(face - 22.3) < 1e-6);
  assert.equal(s.sensors.sharp[2],80);
  s.targetAngle += Math.PI/4;
  assert.notEqual(distanceToTarget(s,beams[0]),face);
  run(s,10);
  const seen = s.sensors.sharp;
  place(s,20,0);
  run(s,25);
  assert.deepEqual(s.sensors.sharp,seen);
  run(s,5);
  assert.ok(s.sensors.sharp[2] <= 20 && s.sensors.sharp[0] === 80);
  place(s,-20,0);
  run(s,40);
  assert.deepEqual(s.sensors.sharp,[80,80,80]);
  const prev = s.tx;
  place(s,s.x,s.y);
  assert.equal(s.tx,prev);
});

test("RMS · approche oblique des deux côtés et vrai cercle fermé sans relance forcée", () => {
  for (const sign of [-1,1]) {
    for (const degrees of [15,30,45,70]) {
      const s = scene("edge",[0,-32.75,sign*degrees*Math.PI/180,0,18]);
      s.out = true;
      run(s,100);
      assert.equal(s.drive.phase, sign < 0 ? "right" : "left");
      let boost = false;
      run(s, degrees === 70 ? 19000 : 5500, m => {
        if (m.drive.phase === "boost") boost = true;
      });
      assert.equal(boost, degrees !== 70);
      if (degrees === 70) {
        assert.ok(Math.abs(s.angle - sign*degrees*Math.PI/180) > 4*Math.PI);
        assert.equal(s.drive.phase, sign < 0 ? "right" : "left");
        s.low = true;
        run(s,850);
        assert.equal(s.drive.phase, "stop");
      }
    }
  }
});

test("RMS · projection géométrique de A2, interruption par contact et redémarrage", () => {
  for (const sign of [-1,1]) {
    const s = scene("edge",[0,-32.75,sign*70*Math.PI/180,0,18]);
    s.out = true;
    run(s,10000);
    const previous = structuredClone(s);
    const orbit = missedOrbit(s);
    assert.deepEqual(s, previous, "La projection doit rester sans effet sur la simulation");
    assert.ok(orbit.gap > 1 && orbit.gap < 3);
    const future = structuredClone(s);
    run(future,1500,m => {
      const rearX = m.x + floorPoints[2][1]*Math.sin(m.angle);
      const rearY = m.y - floorPoints[2][1]*Math.cos(m.angle);
      assert.ok(Math.abs(Math.hypot(rearX-orbit.x,rearY-orbit.y)-orbit.rear)<.02);
    });
    place(s, future.x, future.y);
    let touch = false;
    run(s,4700,m => { if (m.contact) touch = true; });
    assert.ok(touch);
    assert.equal(s.drive.phase,"attack");
    assert.equal(missedOrbit(s),null);
    s.low = true;
    run(s,1200);
    assert.equal(s.drive.phase,"stop");
    assert.ok(Math.abs(s.vl) < .01 && Math.abs(s.vr) < .01);
    s.low = false;
    run(s,100);
    assert.notEqual(s.drive.phase,"stop");
  }
});

test("RMS · ronde compacte et rapide sans cible, puis priorité à la première mesure", () => {
  const s = scene("search", [0,0,0,0,18]);
  s.out = true;
  run(s, 2500, m => {
    const axle = Math.hypot(m.x - AXLE*Math.sin(m.angle), m.y + AXLE*Math.cos(m.angle) - AXLE);
    assert.ok(axle < 1, "La patrouille doit rester sur place");
  });
  assert.equal(s.drive.phase, "search");
  assert.ok(s.angle > 2*Math.PI);
  const x = s.x + 18*Math.sin(s.angle), y = s.y - 18*Math.cos(s.angle);
  place(s,x,y);
  const refresh = s.nextSharp;
  run(s,40, m => {
    assert.equal(m.drive.phase, m.time*1000 < refresh ? "search" : "attack");
  });
  run(s,800);
  assert.ok(s.contact);
});

test("RMS · la cible interrompt le recul et remplace les ordres en attente sans annuler le freinage", () => {
  for (const [left, right, motors] of [[10,80,[50,100]], [80,10,[100,50]], [10,10,[100,100]]]) {
    const { d, inputs, until } = bench();
    inputs.adc[0] = 520;
    until(100000);
    assert.equal(d.phase, "left");
    onSharp(d, [80,80,10].map(sharpADC), 100000);
    assert.equal(d.phase, "pivot");
    assert.equal(d.transition, "inversion");
    const hit = [left,right,80].map(sharpADC);
    onSharp(d, hit, 138300);
    assert.equal(d.phase, "attack");
    until(199999);
    assert.equal(d.transition, "inversion");
    inputs.adc.splice(3,3,...hit);
    until(250000 + 3*LOOP);
    assert.deepEqual([d.left,d.right], motors);
    inputs.low = true;
    until(1100000);
    onSharp(d, hit, 1100000);
    assert.equal(d.phase, "stop");
    assert.deepEqual([d.left,d.right],[0,0]);
  }
});

test("RMS · scénarios complets, contact sous charge et déplacement de la cible", () => {
  const expected = {
    duel: ["attack","search"], side: ["pivot","attack","search"],
    search: ["search","attack","search"], edge: ["back","turn","pivot","attack","search"],
  };
  for (const [key, sequence] of Object.entries(expected)) {
    let push = 0;
    const s = run(scene(key), 22000, m => {
      if (sequence[0] === m.drive.phase) sequence.shift();
      if (m.contact && m.drive.phase === "attack") {
        push += STEP;
        if (key === "duel" && push > STEP) assert.ok(Math.abs(m.speed) < .5*FREE_SPEED);
      }
      if (!m.out) assert.ok((contact(m,m.tx,m.ty,m.targetAngle)?.depth || 0) < 1e-6);
      assert.ok([m.x,m.y,m.tx,m.ty,m.angle,m.speed,m.spin].every(Number.isFinite));
    });
    assert.deepEqual(sequence, [], key);
    assert.ok(s.out && !s.fallen && push > 2000, key);
    place(s, s.x > 0 ? -500 : 500, s.y > 0 ? -500 : 500);
    assert.ok(!s.out && Math.hypot(s.tx,s.ty) <= RADIUS - FOOT + 1e-6);
  }
});

test("RMS · restauration des transitions, rejeu déterministe et mémoire bornée", () => {
  const rec = recording(scene("side"));
  rec.resume();
  for (let i=0; i<3000; i+=STEP) rec.next();
  const after = structuredClone(rec.value);
  rec.seek(7);
  assert.equal(rec.value.drive.transition,"inversion");
  rec.resume();
  for (let i=350; i<3000; i+=STEP) rec.next();
  assert.deepEqual(rec.value,after);
  for (let i=0; i<16000; i+=STEP) rec.next();
  const snapshot = rec.snapshot();
  assert.equal(snapshot.count,241);
  assert.equal(snapshot.until-snapshot.since,12000);
});

test("RMS · les roues touchent le sol et le lest reste dans le boîtier sous le châssis", () => {
  const { parts, floor } = robotModels.miniSumo;
  const robot = parts();
  const part = id => robot.find(item => item.id === id);
  const extent = (id, axis) => {
    const coords = part(id).faces.flatMap(face => face.points.map(p => p[axis]));
    return [Math.min(...coords), Math.max(...coords)];
  };
  const cm = boardPoint(10,0)[2] - boardPoint(0,0)[2];
  const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-6, `${a} ≠ ${b}`);
  for (const id of ["leftWheel","rightWheel"]) {
    const [base, top] = extent(id,1);
    const [rear, front] = extent(id,2);
    near(base,floor);
    near(top-base,WHEEL*cm);
    near((rear+front)/2,-AXLE*cm);
  }
  assert.ok(extent("blade",1)[0] >= floor);
  const tray = part("tray"), ballast = part("ballast");
  for (const axis of [0,2]) {
    const [lo,hi] = extent("tray",axis);
    const [a,b] = extent("ballast",axis);
    assert.ok(lo < a && b < hi);
    near(ballast.shift[axis],tray.shift[axis]);
  }
  const [base, rim] = extent("tray",1);
  const [bottom, top] = extent("ballast",1);
  assert.ok(floor < base && base < bottom && top < rim);
  near(rim,extent("frame",1)[0]);
  near(tray.drop,ballast.drop);
  assert.ok(rim+tray.drop < extent("line",1)[0]+part("line").shift[1]);
  // Once open, the weights peek above the rim but remain seated.
  assert.ok(bottom+ballast.shift[1] < rim+tray.shift[1]);
  assert.ok(top+ballast.shift[1] > rim+tray.shift[1]);
});

test("RMS · les prises du faisceau recouvrent les broches du modèle KiCad", () => {
  const bytes = readFileSync(new URL("../public/rms/eq32.bin", import.meta.url));
  const board = decodeBoard(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
  const gold = board.points.filter((p,i) => board.ids[i] === 5 && p[1] > 1.5);
  const pitch = boardPoint(2.54,0)[2] - boardPoint(0,0)[2];
  const pins = [];
  for (const [id,[x,z,dx,dz,count]] of Object.entries(headers)) {
    for (let n=0; n<count; n++) {
      const px=x+n*pitch*dx, pz=z+n*pitch*dz;
      const matches = ([a,,b]) => Math.hypot(a-px,b-pz) < .022;
      assert.ok(gold.some(matches), id);
      assert.ok(!pins.some(matches), id);
      pins.push([px,0,pz]);
    }
  }
  assert.ok(gold.every(([x,,z]) => pins.some(([a,,b]) => Math.hypot(x-a,z-b) < .022)));
  const harness = sumoHarness();
  assert.ok(harness.crown.length && harness.faces.some(face => face.normals));
  for (const { points, normal, normals = [] } of harness.faces) {
    assert.ok(points.every(p=>p.every(Number.isFinite)));
    assert.ok([normal,...normals].every(n=>Math.abs(Math.hypot(...n)-1) < 1e-6));
  }
});

test("RMS · tracés du shield sur les deux faces et dans l’enveloppe 3D", () => {
  for (const { top, bottom, vias } of Object.values(traces)) {
    assert.ok(top.length && bottom.length && vias.length);
  }
  for (const { top, bottom, vias } of Object.values(traces)) {
    const positions = Array.from((top+bottom).matchAll(/(\d+),(\d+)/g), m => [+m[1],+m[2]]);
    for (const [x,y] of [...positions,...vias]) assert.ok(x>=0 && y>=0 && x<=6858 && y<=5334);
  }
});

test("RMS · maillage KiCad, faces et coordonnées de la sérigraphie", () => {
  const bytes = readFileSync(new URL("../public/rms/eq32.bin", import.meta.url));
  const model = decodeBoard(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
  assert.equal(model.indices.length%3,0);
  assert.ok(model.indices.length > 30000 && model.indices.every(i=>i<model.points.length));
  assert.ok(model.ids.includes(10) && model.ids.includes(11));
  for (const [i,id] of model.ids.entries()) {
    assert.ok(model.materials[id]);
    if (id<10) continue;
    const [u,v] = model.uv[i];
    assert.ok(u>=0 && u<=1 && v>=0 && v<=1);
    const [x,,z] = boardPoint((u-.5)*68.58, (v*2-(id===11?1:0)-.5)*53.34);
    assert.ok(Math.abs(x-model.points[i][0])<1e-5 && Math.abs(z-model.points[i][2])<1e-5);
    assert.equal(model.normals[i][1],id===10 ? 1 : -1);
  }
  assert.ok(statSync(new URL("../public/rms/eq32.svg", import.meta.url)).size>0);
});

test("RMS · vidéos, plans et dossiers accessibles localement", () => {
  for (const name of ["RMS_CDC_v4.1.pdf", "RMS_DDC_EQ32.pdf", "schema-v22.pdf", "schema.png", "bottom.webp", "top.webp",
    ...[1,2,3].flatMap(i => ["tournoi-"+i+".jpg","tournoi-"+i+".mp4"])]) {
    assert.ok(statSync(new URL("../public/rms/"+name,import.meta.url)).size > 0);
  }
});
