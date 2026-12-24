import test from "node:test";
import assert from "node:assert/strict";
import { initial, presets, updateCommand, linkState } from "../src/kah/commands.js";
import { receiver, transmitter } from "../src/kah/boards.js";
import { camera, chapter, mountStart, poseAt, stages } from "../src/kah/view.js";
import { makeBoard, makeChassis } from "../src/kah/geometry.js";
import { statSync } from "node:fs";

test("KAH · cinq couples adresse/donnée de l’essai de traitement (DDV p. 104)", () => {
  const values = presets.map(([,power,steering,horn]) => {
    const { frame, output } = linkState({power,steering,horn,hold:null});
    assert.deepEqual(output, { power,steering,horn,received:true });
    return [frame.address,frame.data];
  });
  assert.deepEqual(values, [[0x21,0x0f],[0x21,0xef],[0x21,0xe0],[0x21,0xfe],[0xa1,0xef]]);
});

test("KAH · le récepteur coupe la propulsion et conserve les derniers ordres", () => {
  let command = updateCommand(initial,{power:7,steering:30,horn:true});
  command = updateCommand(command,"toggle");
  command = updateCommand(command,{power:5,steering:0,horn:false});
  assert.deepEqual(linkState(command).frame, {address:0x21,data:0xa0});
  assert.deepEqual(linkState(command).output, {received:false,power:0,steering:30,horn:true});
  const restored = updateCommand(command,"toggle");
  assert.deepEqual(linkState(restored).output, {received:true,power:5,steering:0,horn:false});
});

test("KAH · rotation, séparation et retour au cuivre", () => {
  for (const [i,{at}] of stages.entries()) assert.equal(chapter(at),i);
  assert.equal(chapter(mountStart),-1);
  assert.equal(poseAt(mountStart,0,0,0,0).mounted,1);
  assert.equal(poseAt(0,0,0,0,0).mounted,0);
  assert.equal(poseAt(stages[2].at,0,0,0,0).lift,1);
  assert.equal(poseAt(stages[3].at,0,0,0,0).lift,0);
  for (const board of [transmitter,receiver]) {
    const faces=makeBoard(board);
    for (const {points,normal} of faces) {
      assert.ok(points.length>=3 && points.every(point=>point.every(Number.isFinite)));
      assert.ok(Math.abs(Math.hypot(...normal)-1)<1e-6);
    }
    for (const [i,c] of board.circuits.entries()) {
      assert.ok(faces.some(face=>face.group===i+1),c.label);
      for (const [width,height] of [[288,196],[745,512]]) {
        for (const flip of [0,1]) {
          const view=camera(board,poseAt(1,0,0,flip,0),width,height);
          const [x,y]=view.project(c.point);
          assert.ok(x>0 && x<width && y>0 && y<height,c.label);
        }
      }
    }
  }
  assert.ok(makeChassis().every(face=>face.joint===4 && face.normal.every(Number.isFinite)));
});

test("KAH · dossiers, cartes de cuivre et photos locales",()=>{
  for (const file of ["docs/kah-essais.pdf","docs/kah-emetteur.pdf","docs/kah-recepteur.pdf",
    "cartes/emetteur.png","cartes/recepteur.png","essais/recepteur.jpg","essais/emetteur.jpg",
    "essais/adresse.png","essais/periode.png","essais/klaxon.jpg"]) {
    assert.ok(statSync(new URL("../public/kah/"+file,import.meta.url)).size>0,file);
  }
});
