import { kartGeometry } from "../bench/kartGeometry.js";
import pads from "./pads.json" with { type: "json" };

// Board-local millimetres. X goes right, Y goes down the implantation plan,
// Z points out of the component face. Package heights are illustrative.
const BLACK = 0x191b21, CASE = 0x32353a, INK = 0x090b0e;
const TIN = 0xc3c5c6, STEEL = 0x777e84, BRASS = 0xe9b45e, CUT = 0x82421f;
const tau = Math.PI * 2;
const sub = (a,b) => a.map((v,i) => v-b[i]);
const cross = ([x,y,z],[u,v,w]) => [y*w-z*v, z*u-x*w, x*v-y*u];
const unit = a => a.map(n => n / Math.hypot(...a));
const dot = (a,b) => a.reduce((s,n,i) => s+n*b[i],0);
const ring = (count,fn) => Array.from({length:count}, (_,i) => fn(i*tau/count));

export function makeBoard(board) {
  const { width, height, id } = board;
  const tx = id === "emetteur";
  const faces = [];
  let group = 0, lift = 0, joint = 0;
  // Each rigid part travels along the board normal for the exploded view.
  function part(circuit, distance, move = 0) {
    group = circuit;
    lift = distance;
    joint = move;
  }

  function face(points, inside, color, finish = 0) {
    let normal = unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
    if (dot(normal,sub(points[0],inside)) < 0) {
      normal = normal.map(v => -v);
      points = points.slice().reverse();
    }
    faces.push({ points, normal, color, finish, lift, group, joint });
  }

  function solid(a,b,color,finish = 0, side = color) {
    const center = [0,1,2].map(i => [...a,...b].reduce((s,p) => s+p[i],0)/(2*a.length));
    face(a,center,color,finish);
    face(b,center,color,finish);
    a.forEach((v,i) => {
      const j = (i+1) % a.length;
      face([v,a[j],b[j],b[i]],center,side,finish);
    });
  }

  function box(x,y,z,w,h,d,color,finish = 0,angle = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const slice = t => [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v]) =>
      [x + (u*w*c-v*h*s)/2, y + (u*w*s+v*h*c)/2, t]);
    solid(slice(z-d/2),slice(z+d/2),color,finish);
  }

  function rod(a,b,r,color,finish = 1,n = 10,end = r) {
    const dir = unit(sub(b,a));
    const u = unit(cross(dir,Math.abs(dir[2]) > .9 ? [1,0,0] : [0,0,1]));
    const v = cross(dir,u);
    const slice = (p,radius) => ring(n,t => p.map((c,i) => c+radius*(u[i]*Math.cos(t)+v[i]*Math.sin(t))));
    solid(slice(a,r),slice(b,end),color,finish);
  }
  function disk(x,y,z,r,d,color,finish = 0,n = 24,end = r) {
    rod([x,y,z],[x,y,z+d],r,color,finish,n,end);
  }
  function hoop(x,y,z,r,w,h,color,segments = 48, gap = 0) {
    const slice = a => [[r,z],[r,z+h],[r-w,z+h],[r-w,z]].map(([rad,t]) =>
      [x+rad*Math.cos(a),y+rad*Math.sin(a),t]);
    for (let i=0;i<segments;i++) {
      if (Math.abs(i+.5-segments*.75)>=gap) solid(slice(i*tau/segments),slice((i+1)*tau/segments),color);
    }
  }

  const plane = z => [[0,0,z],[width,0,z],[width,height,z],[0,height,z]];
  const center = [width/2,height/2,-.8];
  face(plane(0),center,0xffffff,2);
  face(plane(-1.6),center,0xffffff,3);
  for (let i=0;i<4;i++) {
    const j = (i+1)%4;
    face([plane(0)[i],plane(0)[j],plane(-1.6)[j],plane(-1.6)[i]],center,0xbc884b);
  }
  for (const [x,y] of pads[id]) {
    const mount = (x<7 || x>width-7) && (y<7 || y>height-7);
    if (mount) {
      part(0, 7);
      disk(x,y,.05,2.25,.4,STEEL,1);
      disk(x,y,.44,1.98,.78,TIN,1,16,1.48);
      for (let k=0;k<2;k++) box(x,y,1.24,2.1,.42,.04,CASE,0,k*Math.PI/2+.24);
      part(0,-6);
      disk(x,y,-3.6,2.45,1.96,STEEL,1,6);
      disk(x,y,-4,.98,.46,TIN,1,10);
      part(0,0);
    } else {
      disk(x,y,-2.36,.41,.76,TIN,1,7,.98);
      disk(x,y,.02,.73,.23,BRASS,1,8,.49);
    }
  }

  function chip(x,y,circuit) {
    part(circuit, 9);
    box(x,y,1.58,35.6,9,3.1,BLACK);
    box(x,y,3.2,32,4,.28,INK);
    for (let i=0;i<14;i++) for (const side of [-1,1]) {
      const u = x+(i-6.5)*2.54, v = y+side*3.81;
      part(circuit,9);
      disk(u,v,2.96,.79,.51,BRASS,1,9);
      box(u,v,0,.62,.44,3.6,TIN,1);
      part(circuit,24);
      box(u,v,3.45,.64,.36,3.55,TIN,1);
      box(u,v-side*.34,5.13,1.15,.85,.39,TIN,1);
    }
    part(circuit,24);
    box(x,y,5.48,35.45,6.85,3.62,CASE);
    box(x,y,7.36,34.9,6.49,.22,0x292c31);
    disk(x-15,y+1.75,7.49,.68,.07,0xbfb5a1);
    for (const u of [-10.7,10.7]) disk(x+u,y,7.48,1.32,.08,BLACK);
    disk(x-17.35,y,7.5,1.15,.09,INK);
  }

  function header(x,y,count,vertical,circuit = 0,below = false) {
    part(circuit, below ? -12 : 14);
    for (let i=0;i<count;i++) {
      const u=x+(vertical ? 0 : i*2.54), v=y+(vertical ? i*2.54 : 0);
      box(u,v,below?-2.9:1.28,2.5,2.5,2.51,BLACK);
      box(u,v,below?-5.1:3.47,.66,.66,9.2,BRASS,1);
      box(u,v,below?-9.77:8.14,.46,.46,.18,TIN,1);
    }
  }

  function crystal(x,y,circuit) {
    part(circuit,13);
    for (const delta of [-2.54,2.54]) disk(x+delta,y,-1,.27,2,TIN,1,8);
    box(x,y,2.6,6.15,4.24,4.8,TIN,1);
    box(x,y,.55,7,5,.65,STEEL,1);
    for (const delta of [-3.08,3.08]) {
      disk(x+delta,y,.19,2.5,.69,STEEL,1,16);
      disk(x+delta,y,.8,2.12,4.18,TIN,1,18);
    }
  }

  function resistor(x,y,vertical,bands,circuit = 0) {
    part(circuit, 7);
    const p = (t,h=1.52) => [x+(vertical?0:t),y+(vertical?t:0),h];
    rod(p(-5.08),p(5.08),.24,TIN,1,6);
    for (const t of [-5.08,5.08]) rod(p(t,-.6),p(t),.24,TIN,1,6);
    rod(p(-3.13),p(3.13),1.08,0xebd2a7,0);
    [...bands,BRASS].forEach((band,i) => {
      const t = [-2.18,-1.03,.12,1.88][i];
      rod(p(t),p(t+.53),1.128,band,0);
    });
  }

  function ceramic(x,y,vertical=false) {
    part(0,8);
    const p = n => [x+(vertical?0:n),y+(vertical?n:0),2.03];
    for (const n of [-2.54,2.54]) rod([...p(n).slice(0,2),-.45],p(n),.24,TIN,1,6);
    rod(p(-1.48),p(1.48),.98,0xf5b521,0);
  }
  function can(x,y,r=2.53,h=7) {
    part(0,11);
    disk(x,y,.24,r,h,0x1e2025,0);
    disk(x,y,h+.25,r*.87,.22,TIN,1);
    disk(x,y,.51,r+.08,.56,STEEL,1);
    box(x,y-r,h/2+.22,1.5,.17,h-.6,STEEL);
    for (const angle of [-.8,.8]) box(x,y,h+.49,r*1.52,.16,.05,STEEL,1,angle);
  }
  function led(x,y,circuit,blue) {
    part(circuit,16);
    for (const d of [-1.27,1.27]) disk(x+d,y,-.6,.24,3,TIN,1,6);
    const color = blue ? 0x215af7 : 0x0dc342;
    const finish = blue ? 6 : 5;
    disk(x,y,2.1,2.81,.78,TIN,1);
    disk(x,y,2.89,2.45,4,color,finish);
    disk(x,y,6.88,2.45,1.42,color,finish,22,1.85);
    disk(x,y,8.29,1.85,.78,color,finish,22,.55);
  }

  const red = 0xb62815, brown = 0x833215, green = 0x1c7953;
  if (tx) {
    chip(60.94,36.8,4);
    crystal(68.65,54,4);
    header(47,58.7,4,false);
    header(96.7,59.5,2,true,0,true);
    led(60,18.86,0,false);
    for (const [x,y] of [[36.4,69.7],[66.9,69],[85.8,73.7],[93.85,27.6],[88.75,48.2]]) can(x,y);
    for (const p of [[35,38,true],[62.2,27.7],[68.65,59.2],[77.6,56.65,true],[62,69,true],[85.5,68.2]]) ceramic(...p);
    resistor(52,23.75,true,[red,red,red]);
    resistor(71.5,25.3,true,[brown,red,red],5);
    resistor(86.2,27.5,true,[0x4275cf,red,0xdaa32c],5);
    resistor(49.55,48.9,false,[red,red,red]);
    resistor(66,49.9,false,[brown,BLACK,green],4);
    for (const [x,y,c] of [[75.05,65.8,0],[79.2,24.5,5]]) {
      part(c,10);
      for (const d of [-2.54,0,2.54]) disk(x+d,y,-1,.25,4,TIN,1,6);
      disk(x,y,2.25,2.42,3.86,BLACK,0,14);
      box(x,y+.8,4.2,4.65,2.45,3.9,CASE);
    }
    part(0,12);
    box(86.3,60.3,2.75,9.1,4.54,5.4,TIN,1);
    box(86.3,60.3,5.56,6,2.54,.34,INK);
    box(84.7,60.3,6.42,2.4,1.85,1.56,BLACK);

    // RV1 and laser-cut wooden slider, photographed in the DDV p. 120.
    part(1,12);
    box(19.6,40.5,3.33,8.6,60,6.6,STEEL,1);
    box(19.6,40.5,6.65,8.3,59.8,.43,TIN,1);
    box(19.6,40.5,6.91,3.26,52.1,.19,INK);
    for (const d of [-27.8,27.8]) disk(19.6,40.5+d,6.89,1.07,.23,BLACK);
    part(1,30,1);
    box(19.6,40,8.53,1.7,4.75,4.14,TIN,1);
    disk(19.6,40,10,10.9,3.2,CUT,4,42);
    disk(19.6,40,13.21,10.51,.34,0xe4b775,4,42);
    hoop(19.6,40,13.57,8.16,.45,.12,0x723e27);
    box(19.6,40,13.7,1.7,5,.39,STEEL,1);

    // RV2, steering ring, three spokes and the small grip ring.
    part(2,10);
    box(102.3,44,4.9,10,11,9.7,STEEL,1);
    disk(102.3,44,9.8,4.87,2.35,TIN,1,6);
    disk(102.3,44,12,2.98,8.52,BLACK);
    part(2,31,2);
    hoop(102.3,44,18.8,23,3.48,3.86,BLACK,64,4);
    hoop(102.3,22.4,18.74,10.5,2.86,4.05,BLACK);
    disk(102.3,44,18.54,5.66,4.46,CASE);
    disk(102.3,44,23.01,3.46,.36,INK);
    for (let i=0;i<3;i++) {
      const a=i*tau/3-Math.PI/2, d=i?11:7;
      box(102.3+d*Math.cos(a),44+d*Math.sin(a),20.6,i?18.4:10,2.78,3.52,BLACK,0,a);
    }

    part(3,-11);
    box(99,7.4,-3.94,7.58,6.36,4.5,CASE);
    box(99,4.12,-4.18,7.63,.43,5.12,TIN,1);
    part(3,-11,3);
    rod([99,4,-4.12],[99,.25,-4.12],1.86,BLACK,0);
    part(5,-11);
    for (const side of [-1,1]) {
      const x=60+side*3.72;
      for (const d of [-1.27,1.27]) {
        rod([x+d,5,0],[x+d,5,-4],.3,TIN);
        rod([x+d,5,-4],[x+d+side*1.68,-1.59,-4],.3,TIN);
      }
      const at = v => [x+v*side*.23,5-v,-4];
      rod(at(6),at(7),2.94,0x122338,1,20);
      rod(at(7),at(12.5),2.54,0x1d385a,1,20);
      rod(at(12.5),at(14.55),2.54,0x284975,1,20,.89);
    }
  } else {
    chip(51.6,28.8,2);
    crystal(57.45,39.3,2);
    header(32.8,47.3,4,false);
    header(42.7,11.5,3,true,1);
    header(53.5,60.6,3,true,3);
    header(74.8,60.5,3,true,4);
    led(91.75,53,1,true);
    led(91.5,18.8,0,false);
    can(60,64.4,3.72,12);
    can(68.4,64.4,3.72,12);
    for (const p of [[34.25,11.5],[32.55,37],[55.6,52.3,true],[62.9,52.3,true],[80.9,34.45,true]]) ceramic(...p);
    resistor(30,40.2,false,[red,red,red]);
    resistor(58,45.1,false,[brown,BLACK,green],2);
    resistor(79.1,18.8,false,[0x285697,0x999999,red]);
    resistor(79.1,53.1,false,[0xf06e22,0xfafaf8,0xf06e22],1);
    part(5,18);
    disk(89.7,35.75,.28,6.28,9.26,BLACK,0,36);
    disk(89.7,35.75,9.52,6,.47,CASE,0,36);
    disk(89.7,35.75,10,1.21,.04,INK);
    hoop(89.7,35.75,10.05,1.45,.2,.17,STEEL,20);
    box(86.5,35.75,10.05,1.67,.3,.1,TIN);
    box(86.5,35.75,10.05,.3,1.67,.1,TIN);
  }
  return faces;
}

// In the assembly the short edge runs along the kart. The edge marked
// RCPTIR faces the seat and the two actuator headers face the propeller.
export function makeChassis() {
  const faces=[];
  const place=([x,y,z])=>[50-z*73,37.5+(x-1.197)*73,(y-.74)*73];
  kartGeometry({chassisFace(points, [nx,ny,nz], color) {
    const normal=[-nz,nx,ny];
    const vertices=points.map(place);
    const [a,b,c]=vertices;
    if (dot(normal,cross(sub(b,a),sub(c,a)))<0) vertices.reverse();
    const finish = [0xe7ae71,0xb67543,0x713b24].includes(color) ? 4 : color===0xbac7d2 ? 1 : 0;
    faces.push({points:vertices,normal,color,finish,lift:0,group:0,joint:4});
  }});
  return faces;
}
