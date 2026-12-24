// A visual interpretation of the workshop photograph. Units and mechanical
// clearances are illustrative. X runs from the front bumper to the propeller.
const tau = Math.PI * 2;
const wood = 0xe7ae71;
const ply = 0xb67543;
const cut = 0x713b24;
const rubber = 0x232836;
const metal = 0xbac7d2;
const graphite = 0x323d4b;
const brass = 0xe59a50;
const ink = 0x11151e;
const pcb = 0xc98d54;

const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mul = (a, f) => a.map(v => v * f);
const unit = a => mul(a, 1 / Math.hypot(...a));
const cross = ([x, y, z], [u, v, w]) => [y*w-z*v, z*u-x*w, x*v-y*u];
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];

export const rearHub = [2.26, 1.99, 0];
export const steeringHub = [-1.77, 0.6, 1.11];

export function kartGeometry({ chassisFace } = {}) {
  const vertices = [];
  let joint = 0;

  // Convex faces with a known interior point. The GPU handles depth and
  // transforms for both steering pivots and the rotor in one draw call.
  function face(points, center, color) {
    let n = unit(cross(sub(points[1], points[0]), sub(points[2], points[0])));
    if (dot(n, sub(points[0], center)) < 0) n = mul(n, -1);
    if (chassisFace) {
      if (joint !== 4) chassisFace(points, n, color);
      return;
    }
    const rgb = [color >> 16, color >> 8 & 255, color & 255].map(v => v / 255);
    const finish = [wood, ply, cut].includes(color) ? 1 : [metal, brass].includes(color) ? 2 : 0;
    for (let i = 1; i < points.length - 1; i++) {
      for (const point of [points[0], points[i], points[i + 1]]) {
        vertices.push(...point, ...n, ...rgb, joint, finish);
      }
    }
  }

  function solid(a, b, color, side = color) {
    const center = mul([...a, ...b].reduce(add), 0.5 / a.length);
    face(a, center, color);
    face(b, center, color);
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      face([a[i], a[j], b[j], b[i]], center, side);
    }
  }

  function box(center, w, h, d, color, edge = color, angle = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const corners = y => [[-w,-d], [w,-d], [w,d], [-w,d]].map(([x,z]) =>
      add(center, mul([x*c - y*s, y*c + x*s, z], 0.5)));
    solid(corners(-h), corners(h), color, edge);
  }

  function rod(a, b, r, color, count = 12) {
    const dir = unit(sub(b, a));
    const u = unit(cross(dir, Math.abs(dir[1]) < 0.9 ? Y : Z));
    const v = cross(u, dir);
    const ring = Array.from({ length: count }, (_, i) =>
      add(mul(u, r * Math.cos(i * tau / count)), mul(v, r * Math.sin(i * tau / count))));
    solid(ring.map(q => add(q, a)), ring.map(q => add(q, b)), color);
  }

  function cylinder(center, axis, length, radius, color, count) {
    rod(sub(center, mul(axis, length/2)), add(center, mul(axis, length/2)), radius, color, count);
  }

  function rim(center, axis, r, inner, depth, count, color, edge, gap = 0) {
    const point = (a, radius, t) => {
      const x = Math.cos(a)*radius, y = Math.sin(a)*radius;
      return add(center, axis === X ? [t,y,x] : [x,y,t]);
    };
    for (let i = 0; i < count; i++) {
      const a = i*tau/count + gap, b = (i+1)*tau/count - gap;
      const slice = t => [point(a,r,t), point(b,r,t), point(b,inner,t), point(a,inner,t)];
      solid(slice(-depth/2), slice(depth/2), edge, color);
    }
  }

  // Laser-cut deck, mortises and bumper.
  box([-0.16,0.54,0], 5.85,0.18,1.8, wood,cut);
  box([-0.17,0.365,0], 5.82,0.08,1.78, ply,cut);
  for (const side of [-1, 1]) {
    box([-0.16,0.45,0.871*side], 5.83,0.265,0.065, cut,ply);
    for (let i = 0; i < 13; i++) box([-2.85+i*0.444,0.57,side*0.906], 0.22,0.104,0.023, ply,cut);
    for (const x of [-2.84, -1, 0.33, 1.75, 2.45]) cylinder([x,0.636,side*0.79], Y,0.04,0.043,metal,6);
  }
  box([-3.12,0.415,0],0.19,0.35,2.1, rubber);
  box([-3.22,0.42,0],0.025,0.19,1.85, graphite);

  // The inclined nose and seat have dark, exposed cut edges.
  box([-2.07,0.96,0],1.68,0.076,1.45,wood,cut,0.32);
  box([-1.405,0.87,0],0.07,0.61,1.28,ply,cut,-0.23);
  box([-1.77,0.775,0],0.57,0.27,0.55,graphite);
  box([-1.77,0.924,0],0.25,0.06,0.27,brass);
  for (const side of [-1,1]) {
    box([-2.15,0.829,side*0.535],1.37,0.155,0.067,ply,cut,0.32);
    cylinder([-1.55,1.182,side*0.54],Y,0.051,0.04,metal,6);
    box([-0.41,0.752,side*0.462],0.97,0.25,0.075,cut,ply);
    box([0.284,1.097,side*0.462],0.161,1.048,0.075,cut,ply,-0.48);
  }
  box([-0.41,0.896,0],1.08,0.081,1.17,wood,cut);
  box([0.229,1.222,0],0.092,0.952,1.17,cut,wood,-0.48);
  box([0.438,1.647,0],0.153,0.08,1.23,ply,cut,-0.48);

  // The four wheels and the linked steering pivots.
  for (const x of [steeringHub[0], 1.977]) {
    cylinder([x,0.60,0],Z,2.24,0.063,metal);
    for (const side of [-1,1]) {
      joint = x < 0 ? 1 : 0;
      const z = steeringHub[2]*side;
      const center = [x,0.6,z];
      rim(center,Z,0.585,0.504,0.367,48,rubber,rubber);
      for (const k of [-1,0,1]) rim(add(center,[0,0,k*0.114]),Z,0.599,0.58,0.09,36,graphite,rubber,0.009);
      rim(center,Z,0.537,0.466,0.382,36,cut,wood);
      cylinder(center,Z,0.392,0.143,ply,24);
      cylinder([x,0.6,z+0.211*side],Z,0.072,0.108,metal,20);
      cylinder([x,0.6,z+0.263*side],Z,0.079,0.063,graphite,6);
      for (let i=0; i<5; i++) {
        const angle=i*tau/5;
        const spoke = t => [[0.108,-0.065],[0.481,0.026],[0.477,0.139],[0.092,0.053]].map(([u,v]) =>
          [x+u*Math.cos(angle)-v*Math.sin(angle),0.6+u*Math.sin(angle)+v*Math.cos(angle),z+t]);
        solid(spoke(-0.175),spoke(0.175),ply,cut);
      }
      joint = 0;
    }
  }

  // The receiver story mounts the full PCB in place of this lightweight proxy.
  if (!chassisFace) {
    box([1.197,0.694,0],1.12,0.084,1.37,pcb,ply);
    box([1.123,0.795,0],0.546,0.103,0.247,ink,graphite);
    for (const side of [-1,1]) {
      for (let i=0;i<14;i++) {
        box([0.855+i*0.041,0.759,side*0.145],0.023,0.044,0.08,metal);
        box([0.855+i*0.054,0.738,side*0.38],0.012,0.009,0.255,brass);
      }
      for (const x of [0.807,1.604]) cylinder([x,0.716,side*0.549],Y,0.134,0.045,metal,8);
    }
    cylinder([1.55,0.831,0.22],Y,0.218,0.113,ink,20);
    cylinder([1.55,0.946,0.22],Y,0.015,0.037,graphite);
    joint = 3;
    cylinder([1.49,0.803,-0.27],Y,0.131,0.051,0x93d9ff);
    joint = 0;
  }
  [0xb44d38, brass, ink].forEach((color, i) => {
    const wire = [[0.848,0.75],[0.738,1.03],[0.53,1.16],[0.377,0.92],[0.29,0.72],[-0.22,0.68],[-1.57,0.67]];
    for (let k=1;k<wire.length;k++) rod([...wire[k-1],0.638+i*0.047],[...wire[k],0.638+i*0.047],0.024,color,7);
  });

  // Segmented duct, supports, hub and three twisted blades.
  const [hx, hy] = rearHub;
  rim(rearHub,X,1.37,1.307,0.601,16,ply,cut);
  rim(rearHub,X,1.378,1.353,0.576,16,wood,ply,0.006);
  for (const side of [-1,1]) {
    rim([hx+side*0.308,hy,0],X,1.369,1.277,0.045,16,cut,ply,0.003);
    box([hx,0.797,side*0.713],0.66,0.36,0.072,cut,ply);
    rod([hx-0.218,hy,0],[hx-0.218,hy-1.071,side*0.747],0.066,ply,6);
  }
  rod([hx-0.218,hy,0],[hx-0.218,hy+1.316,0],0.067,ply,6);
  cylinder([hx-0.16,hy,0],X,0.393,0.222,graphite,28);
  cylinder([hx+0.031,hy,0],X,0.14,0.198,brass,28);
  joint = 2;
  for (let i=0;i<3;i++) {
    const a=i*tau/3;
    const profile = [[0.078,-0.067], [0.59,-0.161], [1.13,-0.077], [1.203,0.032], [1.06,0.139],[0.49,0.15],[0.078,0.062]];
    const blade = t => profile.map(([r,s]) =>
      [hx+0.139+s*0.44+t, hy+Math.cos(a)*r-Math.sin(a)*s, Math.sin(a)*r+Math.cos(a)*s]);
    solid(blade(-0.026), blade(0.026),graphite,metal);
  }
  cylinder([hx+0.191,hy,0],X,0.15,0.127,metal,18);
  cylinder([hx+0.29,hy,0],X,0.074,0.074,graphite,6);
  joint = 4;
  face([[-5,0,-3], [5,0,-3], [5,0,3], [-5,0,3]], [0,-1,0], ink);
  return new Float32Array(vertices);
}
