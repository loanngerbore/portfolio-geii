import { homeFrame, withSpin } from "../immersive/inspection.js";
import { createGuidedOrbit } from "../immersive/navigation.js";

export const mountStart = -.42;
export const stages = [
  { label: "Assemblage", at: 0 },
  { label: "Rotation", at: .29 },
  { label: "Éclaté", at: .59 },
  { label: "Cuivre", at: .88 },
];
export const clamp = (x, a=0, b=1) => Math.min(b,Math.max(a,x));
function ramp(x,a,b) {
  const t = clamp((x-a)/(b-a));
  return t*t*(3-2*t);
}
const chapterStarts = [-.09, .115, .48, .73];
const liftStart = .415, liftEnd = .8;
export function chapter(p) {
  return chapterStarts.findLastIndex(start => p >= start);
}

export function createBoardOrbit() {
  return createGuidedOrbit(-.38, .39, [liftStart, liftEnd]);
}

export function poseAt(p, yaw, tilt, flip, plan) {
  const spin = ramp(p,.055,.515);
  const lift = ramp(p,liftStart,.56)-ramp(p,.645,liftEnd);
  const inspect = ramp(p,.675,.83);
  const mounted = 1-ramp(p,-.37,-.018);
  const base = .65 + Math.sin(spin*Math.PI)*.32 + lift*.42 - inspect*.25;
  return {
    // Board coordinates run down the PCB. A right drag must move the near edge right.
    angle: (-yaw - .19 - mounted*1.86 + spin*Math.PI*2 + inspect*.13)*(1-plan),
    tilt: (base + tilt + mounted*.5)*(1-plan)*(1-2*flip) + Math.PI*flip,
    lift, mounted, drop:620*ramp(p,-.37,-.016),
  };
}

// A single camera for the mesh, the software fallback and annotation pins.
export function camera(board, pose, width, height, { rotation, frame = homeFrame } = {}) {
  const { angle, tilt, lift, mounted } = pose;
  const co=Math.cos(angle), si=Math.sin(angle), ct=Math.cos(tilt), st=Math.sin(tilt);
  const tx = board.id === "emetteur";
  const extX=board.width/2+(tx?5:1), extY=board.height/2+(tx?8:1);
  const w=Math.abs(extX*co)+Math.abs(extY*si);
  const h=(Math.abs(extY*co)+Math.abs(extX*si))*Math.abs(ct)
    + Math.abs(st)*((tx?14:9)+lift*(tx?23:15));
  const close=Math.min(width/(2.14*w),height/(2.1*h),width/board.width);
  const full=Math.min(width/542,height/(330+(195-75*Math.abs(si))*Math.abs(ct)));
  let scale=1/((1-mounted)/close+mounted/full);
  const center = [board.width/2,board.height/2-(tx?2:0), (tx?5:4)+lift*7];
  center[1] -= 92*mounted;
  center[2] += 42*mounted;
  const distance=560+760*mounted;
  const base = ([x,y,z]) => {
    const v=si*x+co*y;
    return [co*x-si*y,st*z-ct*v,st*v+ct*z];
  };
  // Fit the guided pose only. A drag rotates around the centre at a fixed scale.
  const relative = ([x,y,z]) => [x-center[0],y-center[1],z-center[2]];
  // Constrain the camera by the moving grip and the front bumper, which
  // can protrude past the nominal board bounds during a manual turn.
  function fit(point,radius) {
    const [x,y,z]=base(relative(point));
    const k=.48*(1-(z+radius)/distance);
    scale=Math.min(scale,k*width/(Math.abs(x)+radius),k*height/(Math.abs(y)+radius));
  }
  if (tx) {
    for (let i=-3;i<=3;i++) {
      const t=i*.42;
      fit([102.3+21.6*Math.sin(t),44-21.6*Math.cos(t),20.8+31*lift],11.4);
    }
  } else if (mounted>.98) {
    for (const x of [-27,127]) fit([x,-288,-34],8);
  }
  const rotate = withSpin(base, rotation);
  const transform = point => rotate(relative(point));
  const matrix = [...rotate([1,0,0]), ...rotate([0,1,0]), ...rotate([0,0,1])];
  scale *= frame.zoom;
  const originX = width * (.5 + frame.x), originY = height * (.5 + frame.y);
  function project(p) {
    const [x,y,z]=transform(p);
    const s=scale*distance/(distance-z);
    return [originX+x*s,originY-y*s];
  }
  return { matrix, frame, ct:matrix[8], scale, originX, originY, center, distance, rotate, transform, project };
}

export function movePoint([x,y,z],joint,command) {
  if (joint === 1) y += (3.5-command.power)*6;
  if (joint === 2) {
    const a = (command.steering-15)*.084;
    const c = Math.cos(a), s = Math.sin(a);
    const u=x-102.3, v=y-44;
    x=102.3+u*c-v*s;
    y=44+u*s+v*c;
  }
  if (joint === 3 && command.horn) y+=1.55;
  return [x,y,z];
}
