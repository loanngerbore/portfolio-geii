import test from "node:test";
import assert from "node:assert/strict";
import { homeFrame, spin, withSpin, zoomAt } from "../src/immersive/inspection.js";
import { bindOrbitZoom } from "../src/components/orbitGestures.js";
import { camera, poseAt, createBoardOrbit } from "../src/kah/view.js";
import { transmitter, receiver } from "../src/kah/boards.js";
import { pcb } from "../src/tdb/board.js";

test("Les commandes restent masquées pendant le parcours et suivent uniquement les gestes manuels", () => {
  const orbit = createBoardOrbit();
  const values = [];
  const unsubscribe = orbit.subscribe(() => values.push(orbit.getControls()));
  orbit.follow(.1,0);
  orbit.follow(.88,500);
  orbit.zoom(.9);
  assert.deepEqual(values,[]);
  orbit.turnBoard(.2,.3);
  orbit.turnBoard(.1,0);
  orbit.zoom(1.2);
  orbit.zoom(1.001);
  orbit.zoom(10);
  orbit.zoom(.1);
  orbit.reset();
  assert.deepEqual(values,[0,1.2,5,0,null]);
  orbit.turn(.1,0);
  assert.equal(orbit.getControls(),0);
  orbit.follow(.8,600);
  orbit.follow(.8,1500);
  assert.equal(orbit.getControls(),null);
  unsubscribe();
  orbit.zoom(2);
  assert.equal(values.at(-1),null);
});

test("Kart et thermomètre · le bord proche suit la souris vers la gauche et la droite", () => {
  for (const board of [transmitter, receiver, pcb]) {
    const point = [board.width/2, board.height, 0];
    for (const flip of [0,1]) {
      const orbit = createBoardOrbit();
      const x = () => camera(board, poseAt(0,orbit.offset.yaw,0,flip,0),800,600).project(point)[0];
      const start = x();
      orbit.turn(.15,0);
      assert.ok(x() > start);
      orbit.turn(-.3,0);
      assert.ok(x() < start);
    }
  }
});

test("Les gestes tournent la carte dans les axes de l’écran, même après un demi-tour", () => {
  const identity = point => point;
  const right = spin(null, Math.PI/2, 0);
  assert.ok(withSpin(identity, right)([0,0,1])[0] > .999);
  const down = spin(right, 0, Math.PI/2);
  assert.ok(withSpin(identity, down)([-1,0,0])[1] < -.999);
  for (const board of [transmitter, receiver, pcb]) {
    for (const flip of [0,1]) {
      for (const plan of [0,1]) {
        const pose = poseAt(.88,0,0,flip,plan);
        const orbit = createBoardOrbit();
        const view = () => camera(board, pose, 800, 600, orbit);
        const before = view();
        orbit.turnBoard(Math.PI,0);
        const after = view();
        assert.equal(before.scale, after.scale);
        assert.ok(before.ct * after.ct < 0);
        assert.deepEqual(after.project(after.center), before.project(before.center));
      }
    }
  }
});

test("Le zoom garde la piste sous le pointeur et limite le déplacement du cadre", () => {
  const orbit = createBoardOrbit();
  orbit.turnBoard(.35,-.4);
  const project = () => camera(receiver,poseAt(.88,0,0,0,0),800,600,orbit).project([55,24,1]);
  const [x,y] = project();
  orbit.zoom(2.5,x/800-.5,y/600-.5);
  const [u,v] = project();
  assert.ok(Math.hypot(u-x,v-y) < 1e-8);
  assert.deepEqual(zoomAt(orbit.frame,10,0,0,12,-12), { zoom: 5, x: 2, y: -2 });
  orbit.zoom(.1);
  assert.equal(orbit.frame,homeFrame);
});

test("Changer de face réaligne la carte sans annuler le zoom, puis défiler rétablit le cadrage", () => {
  const orbit = createBoardOrbit();
  orbit.follow(.88,0);
  orbit.alignBoard(false,false,0);
  orbit.turnBoard(1,.2);
  orbit.zoom(2.5,.25,-.1);
  assert.equal(orbit.follow(.88,10),false);
  assert.ok(orbit.alignBoard(true,false,20));
  assert.ok(orbit.alignBoard(true,false,150));
  assert.ok(orbit.rotation);
  assert.equal(orbit.alignBoard(true,false,350),false);
  assert.equal(orbit.rotation,null);
  assert.equal(orbit.frame.zoom,2.5);
  orbit.turnBoard(.3,-.4);
  orbit.follow(.9,360);
  orbit.follow(.9,560);
  assert.ok(orbit.frame.zoom > 1 && orbit.frame.zoom < 2.5);
  assert.ok(orbit.rotation);
  orbit.follow(.9,1300);
  assert.equal(orbit.frame,homeFrame);
  assert.equal(orbit.rotation,null);
});

test("Seul le pincement dans le cadre est capté, avec les échelles cumulées de Safari", () => {
  const frame = new EventTarget();
  const surface = { getBoundingClientRect: () => ({ left: 10, top: 20, width: 800, height: 600 }) };
  const events = [];
  const remove = bindOrbitZoom(frame,surface,(...args) => events.push(args));
  const send = (type,extra) => frame.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),
    { clientX: 610, clientY: 170, ...extra }));
  assert.ok(send("wheel",{deltaY:30}));
  assert.equal(send("gesturestart",{scale:1}),false);
  send("gesturechange",{scale:1.5});
  send("gesturechange",{scale:3});
  send("gestureend",{scale:3});
  assert.deepEqual(events,[[1.5,.25,-.25,0,0],[2,.25,-.25,0,0]]);
  assert.equal(send("wheel",{ctrlKey:true,deltaY:-40}),false);
  assert.ok(events[2][0] > 1);
  remove();
  assert.ok(send("wheel",{ctrlKey:true,deltaY:-40}));
});
