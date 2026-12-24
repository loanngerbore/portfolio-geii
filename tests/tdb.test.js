import test from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { camera, poseAt, stages } from "../src/kah/view.js";
import { readThermometer } from "../src/bench/logic.js";
import { circuits, lamps, mm, pcb, traces } from "../src/tdb/board.js";
import { makeGeometry } from "../src/tdb/geometry.js";

const faces = makeGeometry();

test("TDB · calage ARES et empilement de la carte EQ21", () => {
  assert.deepEqual(mm(107,98),[0,0]);
  assert.deepEqual(mm(1121,706),[pcb.width,pcb.height]);
  for(const {points,normal} of faces) {
    assert.ok(points.length>=3 && points.every(point=>point.every(Number.isFinite)));
    assert.ok(Math.abs(Math.hypot(...normal)-1)<1e-6);
  }
  for(const [side,z] of [[2,0],[3,-1.6]]) {
    const layer=faces.filter(f=>f.finish===side);
    assert.ok(layer.length>0);
    assert.ok(layer.every(f=>!f.lift && f.points.every(point=>point[2]===z)));
    assert.ok(layer.every(f=>f.normal[2]===(side===2?1:-1)));
  }
  const icLift=faces.find(f=>f.finish===7).lift;
  assert.ok(faces.some(f=>f.group===3 && f.lift>0 && f.lift<icLift));
});

test("TDB · les couleurs suivent l’implantation et le comparateur U1:B", () => {
  const active=(mv,reversed=false)=>lamps.filter(led=>readThermometer(mv,reversed)[led.key]).map(led=>led.name);
  assert.deepEqual(active(350),["Bleu"]);
  assert.deepEqual(active(370),["Vert"]);
  assert.deepEqual(active(400),["Rouge"]);
  assert.deepEqual(active(360),[]);
  assert.deepEqual(active(390),[]);
  assert.deepEqual(active(370,true),["Rouge"]);
  assert.deepEqual(active(350,true),["Rouge","Bleu"]);
  assert.deepEqual(lamps.map(led=>led.key),["hot","warm","cold"]);
  for(const [i,lamp] of lamps.entries()) {
    const dome=faces.filter(f=>f.finish===4+i);
    assert.ok(dome.length);
    assert.ok(dome.every(f=>f.group===4 && f.points.every(([x,y])=>x>90 && Math.abs(y-lamp.y)<2)));
  }
});

test("TDB · cinq circuits repérables sur les deux faces en vue cuivre", () => {
  assert.equal(circuits.length,5);
  assert.equal(traces.length,circuits.length);
  for(const [index,circuit] of circuits.entries()) {
    assert.ok(faces.some(f=>f.group===index+1),circuit.ref);
    assert.ok(traces[index].some(path=>path.startsWith("M")));
    for(const [width,height] of [[264,198],[330,227],[734,412]]) {
      for(const flip of [0,1]) for(const plan of [0,1]) {
        const pose=poseAt(stages[3].at,0,0,flip,plan);
        const view=camera(pcb,pose,width,height);
        const [x,y,z]=circuit.point;
        const [u,v]=view.project([x,y,flip?-1.6:z]);
        assert.ok(u>10 && u<width-10 && v>10 && v<height-10,circuit.name);
      }
    }
  }
});

test("TDB · documents, typons et photographies des essais", () => {
  for(const file of ["tdb-ddf.pdf","tdb-ddv.pdf","eq21.png","froid.jpg","tiede.jpg","chaud.jpg",
    "typon-a.png","typon-b.png","implantation.png","percage.png"]) {
    assert.ok(statSync(new URL("../public/tdb/eq21/"+file,import.meta.url)).size>0,file);
  }
});
