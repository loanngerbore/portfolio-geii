import { softwareBoard } from "./softwareBoard.js";
import { traces } from "./traces.js";

// KiCad X points at the ramp, Z goes from the digital to the analogue pins.
// Distances inside the board model are in millimetres.
const unit = .044;
export const boardCenter = [0, 1.14, -.34];
export const boardShift = [0, 1.55, -.15];
export function boardPoint(x, z, y = 0) {
  return [-z*unit, boardCenter[1]+y*unit, boardCenter[2]+x*unit];
}

const materials = [
  [209,206,191,.48], [153,97,77,0], [229,227,209,.27], [38,39,42,0],
  [48,45,46,.045], [226,180,91,.59], [47,46,49,.03], [206,207,197,.45],
  [249,235,199,.05], [105,82,40,.12], [255,255,255,0], [255,255,255,0],
];

export function decodeBoard(bytes) {
  const view = new DataView(bytes);
  if (view.getUint32(0) !== 0x45513332) throw Error("Invalid EQ32 mesh");
  const count = view.getUint32(4,true);
  const points = [], normals = [], ids = [], uv = [];
  for (let i=0; i<count; i++) {
    const at = 8+i*10;
    const x = view.getInt16(at,true)/500, y = view.getInt16(at+2,true)/500, z = view.getInt16(at+4,true)/500;
    points.push(boardPoint(x,z,y-.755));
    normals.push([-view.getInt8(at+8)/127,view.getInt8(at+7)/127,view.getInt8(at+6)/127]);
    const id = view.getUint8(at+9);
    ids.push(id);
    uv.push([.5+x/68.58, (.5+z/53.34+(id===11 ? 1 : 0))*.5]);
  }
  const indices = new Uint16Array(bytes,8+count*10);
  return { points, normals, ids, uv, indices, materials };
}

// The two faces share the exact same, unmirrored coordinates. A change of
// circuit repaints one texture, independent of the camera and motorised flip.
function copper(context, track, back) {
  context.save();
  const { width, height } = context.canvas;
  context.translate(0, back ? height/2 : 0);
  context.scale(width/6858,height/2/5334);
  context.lineJoin = context.lineCap = "round";
  const front = new Path2D(back ? track.bottom : track.top);
  const reverse = new Path2D(back ? track.top : track.bottom);
  function stroke(path,color,width) {
    context.lineWidth = width;
    context.strokeStyle = color;
    context.stroke(path);
  }
  context.setLineDash([76,66]);
  stroke(reverse,"#12241b",67);
  stroke(reverse,"#fff9e6",34);
  context.setLineDash([]);
  stroke(front,"#29190c",101);
  stroke(front,"#ff631b",72);
  stroke(front,"#ffb156",22);
  for (const [x,y] of track.vias) {
    context.beginPath();
    context.arc(x,y,67,0,Math.PI*2);
    context.fillStyle = "#14191a";
    context.fill();
    context.lineWidth = 24;
    context.strokeStyle = "white";
    context.stroke();
  }
  context.restore();
}

export async function loadBoard() {
  const image = new Image();
  image.src = "/rms/eq32.svg";
  const [file] = await Promise.all([
    fetch("/rms/eq32.bin").then(r => {
      if (!r.ok) throw Error("Missing EQ32 mesh");
      return r.arrayBuffer();
    }),
    image.decode(),
  ]);
  const layer = document.createElement("canvas");
  layer.width = layer.height = 2048;
  const context = layer.getContext("2d");
  let previous;
  return {
    ...decodeBoard(file), image, layer, shift: boardShift, center: boardCenter,
    software: softwareBoard,
    pin: (x,y,flip) => boardPoint(x-134.29,y-73.33,flip>.5 ? -.8 : .8),
    bounds: [-1,1].flatMap(a=>[-1,1].flatMap(b=>[-.41,.48].map(y=>[a*26.67*unit,y,b*34.29*unit]))),
    update(key) {
      if (!key || key === previous) return false;
      previous = key;
      context.clearRect(0,0,layer.width,layer.height);
      copper(context,traces[key],false);
      copper(context,traces[key],true);
      return true;
    },
  };
}
