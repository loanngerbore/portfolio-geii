// Removable wiring on the first assembled view. Coordinates are in the
// robot's frame. The terminal rows come from EQ32 V2.2, the loops and
// passages through the two decks are reconstructed from the photographs.
import { box } from "./robotModels.js";

const red = { color: [202, 25, 30], metal: .16 };
const black = { color: [23, 21, 26], metal: .13 };
const yellow = { color: [252, 183, 15], metal: .14 };
const white = { color: [228, 223, 212], metal: .11 };

const pitch = .11176; // 2.54 mm
// First pin and direction along the row. The rear CNY leaves pin 1 unused.
export const headers = {
  "J-C1": [-.49610, .98660, 0,-1, 4],
  "J-C2": [-.13948,-1.07876,-1, 0, 4],
  "J-C3": [ .04422,-1.69036,-1, 0, 3],
  "J-C4": [ .74052, .90806,-1, 0, 3],
  "J-C5": [ .10252, .83524,-1, 0, 3],
  "J-C6": [ .76010, .59387, 0,-1, 3],
  J5: [-.07392,-.04476, 1, 0, 4],
  J7: [-.88748,-1.07876, 0, 1, 2],
};

const sub = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const add = (a,b,t) => [a[0]+b[0]*t, a[1]+b[1]*t, a[2]+b[2]*t];
function unit(a) {
  const length = Math.hypot(...a);
  return a.map(n=>n/length);
}
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];

// Cubic Hermite segments with tangents scaled to the length of the
// current span, so a short vertical lead stays straight inside its plug.
function curve(knots) {
  const points = [];
  const tangents = knots.map((p,i)=>unit(sub(knots[i+1] || p,knots[i-1] || p)));
  for (let i=1; i<knots.length; i++) {
    const a=knots[i-1], b=knots[i];
    const distance = Math.hypot(...sub(b,a));
    const steps = Math.max(4,Math.ceil(distance*8));
    for (let j=0; j<steps; j++) {
      const t=j/steps, s=1-t;
      points.push(a.map((x,k)=>x + (b[k]-x)*t*t*(3-2*t)
        + distance*s*t*(s*tangents[i-1][k]-t*tangents[i][k])));
    }
  }
  points.push(knots.at(-1));
  return points;
}

const circle = Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4), Math.sin(i*Math.PI/4)]);

// Transport the section along the curve without twisting at inflections.
// Smooth normals are used on the GPU and face normals in the Canvas path.
function tube(part, points, radius, material) {
  let side = Math.abs(unit(sub(points[1],points[0]))[0]) < .9 ? [1,0,0] : [0,0,1];
  let prev;
  points.forEach((p,i)=>{
    const tangent = unit(sub(points[i+1] || p,points[i-1] || p));
    const up = unit(cross(tangent,side));
    side = cross(up,tangent);
    const ring = circle.map(([c,s])=>{
      const normal = add(side.map(n=>n*c),up,s);
      return { p:add(p,normal,radius), normal };
    });
    if (p[1] > 1.8) part.crown.push([p[0],p[1]+radius,p[2]]);
    if (prev) {
      for (let j=0; j<ring.length; j++) {
        const k=(j+1)%ring.length;
        const quad=[prev[j],prev[k],ring[k],ring[j]];
        const normals=quad.map(v=>v.normal);
        const normal=unit(add(normals[0],normals[2],1));
        part.faces.push({ points:quad.map(v=>v.p), normal, normals, material });
      }
    }
    prev = ring;
  });
}

export function sumoHarness() {
  const part = { id:"harness", shift:[0,0,0], faces:[], crown:[] };

  // Each waypoint specifies the centreline and the spacing vector of
  // adjacent cores. Fan out to the board pitch only at the crimp ends.
  function bundle(colors, knots, radius=.029) {
    colors.forEach((material,i)=>{
      const offset=i-(colors.length-1)/2;
      const path=knots.map(([x,y,z,dx=0,dy=0,dz=0])=>
        [x+offset*dx,y+offset*dy,z+offset*dz]);
      tube(part,curve(path),radius,material);
    });
  }

  function terminal(id, start=0, count=headers[id][4]) {
    const [x,z,dx,dz] = headers[id];
    const middle = (start+(count-1)/2)*pitch;
    return [x+dx*middle,1.596,z+dz*middle,dx*pitch,0,dz*pitch];
  }

  for (const [id,[x,z,dx,dz,count]] of Object.entries(headers)) {
    const [cx,,cz] = terminal(id);
    const width = dx ? pitch*count : .131, depth = dz ? pitch*count : .131;
    part.faces.push(...box(cx,1.46,cz,width,.302,depth,"rimEdge","sumoRim"));
    part.faces.push(...box(cx,1.576,cz,width+.017,.034,depth+.017,"sumoRim"));
    for (let i=0; i<count; i++) {
      part.faces.push(...box(x+i*dx*pitch,1.611,z+i*dz*pitch,.077,.006,.077,"recess"));
    }
  }

  // The two front Sharp sockets and the side module on the right.
  for (const side of [-1,1]) {
    const end=terminal(side>0 ? "J-C4" : "J-C5");
    const x=side*.995;
    bundle([yellow,black,red],[
      [x,1.397,1.911,-.068], [x,1.707,1.911,-.069],
      [x+side*.127,2.129,1.844,-.078,.025],
      [x+side*.117,side>0 ? 2.528 : 2.38,1.449,-.08,-.097,-.012],
      [end[0]+side*.165,2.219,1.054,-.082,-.071,.054],
      [end[0],1.847,end[2],-.105], end,
    ]);
  }
  bundle([yellow,black,red],[
    [-1.65,2.361,.3,0,0,-.068], [-1.65,2.586,.3,0,0,-.07],
    [-1.34,2.768,.249,.016,.06,-.081], [-.687,2.629,.257,.024,.063,-.08],
    [.064,2.586,.392,.022,.065,-.076], [.675,2.259,.495,.008,.032,-.092],
    [.76,1.812,.482,0,0,-.105], terminal("J-C6"),
  ]);

  // CNY70 strips. The front loom rises outside the lower plate and
  // through the right-hand ear. The rear one uses the opposite rear slot.
  bundle([white,yellow,red,black],[
    [-1.578,-1.058,1.449,0,0,-.063], [-1.711,-.837,1.455,0,0,-.064],
    [-1.846,.334,1.462,.003,0,-.066], [-1.853,1.435,1.463,.002,0,-.068],
    [-1.699,1.983,1.403,.03,-.041,-.069], [-1.198,2.491,1.195,.012,-.06,-.074],
    [-.68,2.141,.879,-.03,-.05,-.082], [-.496,1.756,.819,0,0,-.102], terminal("J-C1"),
  ],.027);
  bundle([yellow,red,black],[
    [.974,-1.063,-1.915,0,0,-.066], [1.32,-.828,-1.761,0,0,-.067],
    [1.341,.64,-1.697,0,0,-.068], [1.373,1.695,-1.62,0,0,-.074],
    [1.329,2.148,-1.48,-.008,.022,-.072], [.834,2.481,-1.197,-.024,.08,-.028],
    [.071,2.364,-1.251,-.037,.091,.012], [-.324,1.946,-1.074,-.1,.028],
    terminal("J-C2",1,3),
  ],.027);

  // The two motor pairs leave the centre row in opposite directions.
  for (const side of [-1,1]) {
    const start=terminal("J5",side>0 ? 2 : 0,2);
    bundle([red,black],[
      start,[start[0],1.872,start[2],.109],
      ...(side>0 ? [
        [.386,2.239,.018,.062,-.062,.008],
        [.995,2.04,.297,0,-.077,.046],
        [1.579,1.669,1.066,-.053,-.058,.028],
      ] : [
        [-.368,2.271,.193,.057,.063,.008],
        [-.921,2.049,.77,.033,.077,.022],
        [-1.087,1.848,1.273,-.012,.084,.013],
        [-1.463,1.572,1.379,-.051,.071,.016],
      ]),
      [side*1.691,.973,1.284,-.078,0,.016],
      [side*1.691,.369,1.281,-.078,0,.016],
      [side*1.427,.262,.794,-.012,0,side*.084],
    ],.033);
  }

  // Receiver, switch and battery. The receiver sits directly behind J-C3.
  bundle([yellow,red,black],[
    terminal("J-C3"),[-.095,1.722,-1.647,-.093,-.035,.037],
    [-.187,1.742,-1.682,-.037,-.055,.052],
    [-.222,1.558,-1.806,-.075,.012,.038],
    [-.123,1.364,-1.849,-.075,-.04,.02],[0,1.267,-1.928,-.102],
  ],.024);
  bundle([red,red],[
    terminal("J7"),[-.881,1.909,-1.004,0,0,.096],
    [-1.19,1.981,-1.259,-.071,.03,.063],[-1.305,1.55,-1.546,-.079,0,.03],
    [-1.305,.431,-1.547,-.076,-.015,.02],[-1.21,.252,-1.562,-.04,-.074,.035],[-.864,.21,-1.58,0,-.074,.041],
  ],.032);
  part.faces.push(...box(-.781,1.293,-1.396,.413,.225,.317,"nylon","ivory"));
  bundle([red,black],[
    [-.97,1.314,-1.396,0,0,-.103],[-1.469,1.312,-1.415,.008,0,-.097],[-1.557,1.219,-1.651,.06,.085,-.038],
    [-1.411,1.094,-1.859,.014,.025,-.091],[-1.374,.221,-1.846,.012,.02,-.09],
    [-.948,.165,-1.796,0,0,-.079],
  ],.035);
  return part;
}
