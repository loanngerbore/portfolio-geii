import { lamps, mm, pcb } from "./board.js";

// Model from the placement plan and the photograph in DDV p. 6. Package
// heights, bends and the exploded offsets are illustrative, not measurements.
const tau = 2 * Math.PI;
const black = 0x19191e, caseGrey = 0x303036, tin = 0xcacdd3, gold = 0xe7b975;
const sub = (a,b) => a.map((v,i)=>v-b[i]);
const cross = ([x,y,z],[u,v,w]) => [y*w-z*v, z*u-x*w, x*v-y*u];
const unit = a => a.map(n=>n/Math.hypot(...a));
const circle = (count,fn) => Array.from({length:count}, (_,i)=>fn(i*tau/count));

export function makeGeometry() {
  const faces = [];
  let group = 0, lift = 0;
  function part(id, offset) { group = id; lift = offset; }
  // Polygon normals point outwards in board coordinates. The camera flips Y.
  function face(points, color, finish=0) {
    const normal = unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
    faces.push({points, normal, color, finish, group, lift});
  }
  function sides(a,b,color,finish) {
    a.forEach((v,i)=>{
      const j = (i+1)%a.length;
      face([v,a[j],b[j],b[i]],color,finish);
    });
  }
  function box(x,y,z,w,h,d,color,finish=0) {
    const layer = t => [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,y+v*h/2,t]);
    const a=layer(z-d/2), b=layer(z+d/2);
    sides(a,b,color,finish);
    face(a.reverse(),color,finish);
    face(b,color,finish);
  }
  function rod(a,b,r,color=tin,finish=1,n=10,end=r) {
    const dir=unit(sub(b,a));
    const u=unit(cross(dir,Math.abs(dir[2])>.94?[1,0,0]:[0,0,1]));
    const v=cross(dir,u);
    const ring=(p,radius)=>circle(n,t=>p.map((x,i)=>x+radius*(u[i]*Math.cos(t)+v[i]*Math.sin(t))));
    const bottom=ring(a,r), top=ring(b,end);
    sides(bottom,top,color,finish);
    face(bottom.reverse(),color,finish);
    face(top,color,finish);
  }
  const cylinder=(x,y,z0,z1,r,c,f=1,n=12,r2=r)=>rod([x,y,z0],[x,y,z1],r,c,f,n,r2);
  const {width:w,height:h}=pcb;
  const edge=0x9d6941;
  function plate(points) {
    const top=points.map(([x,y])=>[x,y,0]);
    face(top,edge,2);
    face(top.map(([x,y])=>[x,y,-1.6]).reverse(),edge,3);
  }
  plate([[10,0],[w-10,0],[w-10,h],[10,h]]);
  for (const x of [0,w-10]) plate([[x,10],[x+10,10],[x+10,h-10],[x,h-10]]);
  // Four real openings, including the bore walls, visible from underneath.
  for (const x of [5,w-5]) for (const y of [5,h-5]) {
    const point=(t,r)=>[x+r*Math.cos(t),y+r*Math.sin(t)];
    const rim=circle(32,t=>point(t,5/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t)))));
    const bore=circle(32,t=>point(t,1.56));
    bore.forEach((p,i)=>{
      const j=(i+1)%bore.length;
      plate([p,rim[i],rim[j],bore[j]]);
      face([[...p,0],[...bore[j],0],[...bore[j],-1.6],[...p,-1.6]],edge);
    });
  }
  const corners=[[0,0],[w,0],[w,h],[0,h]];
  sides(corners.map(p=>[...p,-1.6]),corners.map(p=>[...p,0]),edge);
  function pin(x,y,z) {
    cylinder(x,y,-2.5,z,.24);
    const height=lift;
    lift=0;
    cylinder(x,y,-2.36,-1.6,.37,tin,1,10,.88);
    cylinder(x,y,.01,.18,.71,tin,1,10,.47);
    lift=height;
  }
  function resistor(x,y,vertical,bands,body=0xead29e) {
    const p=t=>[x+(vertical?0:t),y+(vertical?t:0),1.75];
    for (const i of [-5.08,5.08]) {
      const [a,b]=p(i);
      pin(a,b,1.75);
      rod(p(i),p(i*.52),.22);
    }
    rod(p(-2.8),p(2.8),1.02,body,0,16);
    for(const i of [-1,1]) {
      rod(p(i*2.35),p(i*2.8),1.09,body,0,16,.96);
      rod(p(i*2.8),p(i*3.1),.96,body,0,16,.63);
    }
    for (let i=0;i<4;i++) {
      const t=[-2.25,-1.2,-.12,1.95][i];
      rod(p(t),p(t+.45),1.04,bands[i]??gold,0,16);
    }
  }
  function dip(x,y,pairs,notch) {
    const len=pairs*2.54;
    part(3,8);
    box(x,y,1.7,9.3,len,3.2,black);
    for (const side of [-1,1]) for(let i=0;i<pairs;i++){
      const a=x+side*3.81,b=y+(i-(pairs-1)/2)*2.54;
      pin(a,b,3.5);
      box(a,b,3.48,1.26,1.38,.32,gold,1);
    }
    part(3,20);
    box(x,y,5.45,6.45,len-.22,3.6,caseGrey);
    box(x,y,7.36,6.1,len-.52,.25,0x24252a,7);
    cylinder(x,y+notch*(len/2-.62),7.49,7.58,.84,black,0);
    cylinder(x+notch*2,y+notch*(len/2-1.62),7.49,7.58,.31,0xc1bba4,0);
    for(const side of [-1,1]) for(let i=0;i<pairs;i++){
      const b=y+(i-(pairs-1)/2)*2.54;
      box(x+side*3.81,b,4,.34,1,3.5,tin,1);
      box(x+side*3.4,b,5.6,1.08,1,.34,tin,1);
    }
  }
  dip(...mm(605,380),4,1);
  dip(...mm(738,568),7,-1);
  const red=0xb32c1c, brown=0x673422, orange=0xf38b25, yellow=0xf5c227, violet=0x783c92;
  part(2,10);
  resistor(...mm(249,281),false,[brown,black,brown]);
  resistor(...mm(342,251),false,[orange,black,red]);
  resistor(...mm(340,332),true,[yellow,orange,orange]);
  resistor(...mm(340,463),true,[orange,black,brown],0x47835b);
  resistor(...mm(290,545),false,[orange,0x274898,red]);

  lamps.forEach(({y},i)=>{
    part(4,10);
    resistor(80,y,false,[[0x274898,0x888888,brown],[brown,black,red],[yellow,violet,red]][i],i===0?0x5bbeb6:undefined);
    part(4,16);
    for (const x of [91.9,94.44]) pin(x,y,3.5);
    cylinder(93.17,y,3,3.6,1.82,0xd4cfc5,1,20);
    cylinder(93.17,y,3.6,7,1.5,0xd4cfc5,4+i,20);
    for (let j=0;j<5;j++) {
      const a=j*tau/20,b=(j+1)*tau/20;
      cylinder(93.17,y,7+1.5*Math.sin(a),7+1.5*Math.sin(b),1.5*Math.cos(a),
        0xd4cfc5,4+i,20,Math.max(.06,1.5*Math.cos(b)));
    }
  });

  // U3 lies on its side at the edge, U6 stands vertically beside C1/C2.
  part(1,17);
  for (let i=-1;i<=1;i++) {
    pin(10.95,28+i*2.54,3.2);
    rod([10.95,28+i*2.54,3.2],[3,28+i*1.27,3.2],.22);
  }
  box(8.7,28,2.1,4.35,7.9,4,black);
  rod([-.55,28,3.2],[4.4,28,3.2],2.42,caseGrey,0,20);
  box(1.95,28,4.65,5,4.45,1.6,black);
  part(5,13);
  for(let i=-1;i<=1;i++) pin(41.92+i*2.54,9.15,5);
  cylinder(41.92,9.15,3.6,8.35,2.47,caseGrey,0,20);
  box(41.92,10.36,6,4.55,1.82,4.83,black);
  for(const [x,y] of [mm(376,157),mm(649,215)]) {
    pin(x-2.54,y,2.6); pin(x+2.54,y,2.6);
    rod([x-1.32,y,2.75],[x+1.32,y,2.75],1.65,0xe29d27,0,16);
    box(x,y,2.4,3.1,1.55,3.4,0xe29d27);
  }
  box(59.68,6,1.55,5.06,2.55,3,black);
  for(const x of [58.41,60.95]) {
    pin(x,6,2.9);
    box(x,6,5.96,.68,.68,6.1,gold,1);
  }
  for(const x of [78,80.54,83.08]) for(const y of [6.1,9.1]) pin(x,y,2);
  box(80.54,7.6,2,9.3,4.7,3.8,black);
  box(80.54,7.6,4,9.6,4.8,.74,tin,1);
  box(80.54,7.6,4.45,6,2.2,.15,black);
  box(81.55,7.6,5.25,2.8,1.87,1.6,caseGrey);
  return faces;
}
