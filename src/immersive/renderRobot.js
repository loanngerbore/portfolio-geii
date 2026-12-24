import { withSpin } from "./inspection.js";
import { createRobotMesh } from "./robotMesh.js";
import { softwareAssembly } from "./softwareAssembly.js";
import { sumoHarness } from "./sumoHarness.js";
import { robotModels } from "./robotModels.js";

const TAU = Math.PI * 2;
const CAMERA_DISTANCE = 15;
const transition = [0.14, 0.47, 0.75];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (from, to, amount) => from + (to - from) * amount;
const ease = (value) => value * value * (3 - 2 * value);

function range(progress, from, to) {
  return ease(clamp((progress - from) / (to - from), 0, 1));
}

function rotateYaw([x, y, z], sine, cosine) {
  return [x * cosine + z * sine, y, z * cosine - x * sine];
}

function rotatePitch([x, y, z], sine, cosine) {
  return [x, y * cosine - z * sine, y * sine + z * cosine];
}

function line(context, points, close = false) {
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) context.lineTo(x, y);
  if (close) context.closePath();
}

function setView(progress, model, width, height, orbit, bounds, board, state, harness, { frame, rotation }) {
  const track = model.focus;
  const turn = range(progress, transition[0], transition[1]);
  // Give the open tray a short hold before zooming into the PCB.
  const opening = range(progress, transition[1], board ? .675 : transition[2]);
  const inspection = range(progress, transition[2], 1);
  const spread = opening * (1 - 0.1 * inspection);
  const orbitPitch = board ? orbit.pitch*(1-inspection) : orbit.pitch;
  const orbitYaw = board ? orbit.yaw*(1-inspection) : orbit.yaw;
  const isolated = range(inspection,.64,1);
  const plan = board ? state.plan*isolated : 0;
  const distance = CAMERA_DISTANCE/(1-.99*plan);
  const tilt = (board ? mix(.505 + .025 * opening, 1.03, inspection)
    : mix(.34 + .06 * opening, .18, inspection)) + orbitPitch;
  const pitch = mix(clamp(tilt,.09,board ? Math.PI/2 : 1.05),Math.PI/2,plan);
  const profile = range(progress, 0, transition[0]);
  const yaw = TAU * turn + orbitYaw + (board
    ? mix(-.58 - .11 * profile + .31 * opening, 1.73, inspection) + (Math.PI/2 - 1.73)*plan
    : mix(.81 + .16 * profile - .25 * opening, 1.38, inspection));
  const shift = mix(mix(model.center, model.explodeCenter, opening), board ? 0 : model.focusCenter, inspection);
  // Follow the moving part through the final close-up.
  const focus = board || track;
  const center = focus.center.map((v,i)=>(v + focus.shift[i]*spread)*inspection);
  const flip = board ? state.flip * Math.PI * isolated : 0;
  const flipSin = Math.sin(flip), flipCos = Math.cos(flip);
  const pitchSin = Math.sin(pitch);
  const pitchCos = Math.cos(pitch);
  const yawSin = Math.sin(yaw);
  const yawCos = Math.cos(yaw);
  const rotateWorld = (point) => rotatePitch(point, pitchSin, pitchCos);
  const base = point => rotateWorld(rotateYaw(flip ? rotatePitch(point,flipSin,flipCos) : point, yawSin, yawCos));
  const rotateObject = withSpin(base, rotation);
  // Lower the tray clear of the line sensors, then bring it forward.
  // Both renderers, camera bounds and annotation tips share these phases.
  const slide = range(spread,.37,1);
  const lower = Math.min(1, spread / .56);
  const dropPhase = lower * (2 - lower) - slide;
  const position = ([x,y,z],offset,drop=0) => {
    const t = drop ? slide : spread;
    return rotateObject([x + offset[0]*t - center[0], y + offset[1]*t + drop*dropPhase - center[1],
      z + offset[2]*t - center[2]]);
  };

  // Constrain the camera against projected part bounds before the deliberate
  // final close-up. The lower margin leaves room for the orbit controls.
  let highest = 0, lowest = 0, widest = 0;
  for (const { points, offset, drop } of inspection === 1 ? [] : bounds) {
    for (const [px, py, pz] of points) {
      const [x,y,z] = position([px,py,pz],offset,drop);
      const depth = distance / (distance - z);
      highest = Math.max(highest, (y - shift) * depth);
      lowest = Math.min(lowest, (y - shift) * depth);
      widest = Math.max(widest, Math.abs(x * depth));
    }
  }
  // Slide the rest of the assembly out of the picture before the track
  // inspection. Leave the camera fit independent of this screen-space move.
  const lift = track ? 8 * range(inspection, .1, .84) : 0;
  const transform = lift ? (point,offset) => {
    const p = position(point,offset);
    if (offset !== track.shift) p[1] += lift;
    return p;
  } : position;
  const wiring = harness ? state.wiring * (1 - range(progress, .01, transition[0])) : 0;
  if (wiring) {
    // Only the opening shot needs headroom for the high cable loops.
    let crown = highest;
    for (const point of harness.crown) {
      const [,y,z] = rotateObject(point);
      crown = Math.max(crown, (y-shift)*distance/(distance-z));
    }
    highest = mix(highest,crown,Math.min(1,2*wiring));
  }
  const usable = height - (height < 300 ? 48 : 68);
  const desired = Math.min(width / 7.3, usable / 4.12) * model.scale *
    (1 + 0.05 * range(progress, 0, transition[0]) - 0.31 * opening);
  const fit = Math.min(desired, usable / (highest - lowest), width * 0.448 / widest);
  let closeScale = Math.min(width / 3.6, (height - 68) / (2.12 + Math.abs(yawCos)*.54));
  let closeY = height * .46;
  if (board && inspection) {
    // Frame the authored pose. Re-fitting the bounds on every drag makes
    // the board swell and slide as the user turns it.
    let maxX = 0, minY = 0, maxY = 0;
    for (const point of board.bounds) {
      const [x,y,z] = base(point);
      const q = distance / (distance-z);
      maxX = Math.max(maxX, Math.abs(x*q));
      minY = Math.min(minY,y*q);
      maxY = Math.max(maxY,y*q);
    }
    const margin = height < 310 ? 37 : width < 520 || height < 510 ? 46 : 57;
    closeScale = Math.min(width*.478/maxX, (height-margin*2)/(maxY-minY), width/3.2);
    closeY = height*.5 + (maxY+minY)*.5*closeScale;
  }
  const scale = mix(fit, closeScale, inspection) * frame.zoom;
  const preferred = height * (track ? .445 : 0.44 - 0.065 * opening);
  const safeY = clamp(preferred, highest * fit + 13, usable + 13 + lowest * fit);
  const originX = width * (.5 + frame.x);
  const originY = height * (.5 + frame.y) + (mix(safeY, closeY, inspection) - height*.5) * frame.zoom;

  return {
    scale, center, transform, wiring, lift,
    body: board ? 1-range(inspection,.06,.64) : 1,
    track: state?.track,
    highlight: state?.highlight || 0,
    shift,
    originX, originY,
    distance,
    spread, slide, dropPhase,
    // Hide leaders when the user turns the labelled parts out of sight.
    labelVisibility: range(Math.cos(orbitYaw)*Math.cos(orbitPitch),.6,.91),
    opening,
    inspection,
    rotateObject,
    project: ([x, y, z]) => {
      const perspective = distance / (distance - z);
      return [
        originX + x * perspective * scale,
        originY - (y - shift) * perspective * scale,
      ];
    },
    world: (point) => rotateWorld(point),
  };
}

function drawFloor(context, view, model) {
  const { world, project, opening, inspection } = view;
  const projectFloor = (x, z) => project(world([x, model.floor, z]));
  const [x, y] = projectFloor(0, 0);
  const [edge] = projectFloor(3.2, 0);
  const shadowWidth = Math.max(10, Math.abs(edge - x));

  context.save();
  context.translate(x, y);
  context.scale(1, 0.35);
  const shadow = context.createRadialGradient(0, 0, 0, 0, 0, shadowWidth);
  shadow.addColorStop(0, "rgba(0, 0, 0, .66)");
  shadow.addColorStop(0.55, "rgba(0, 0, 0, .31)");
  shadow.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = shadow;
  context.fillRect(-shadowWidth, -shadowWidth, shadowWidth * 2, shadowWidth * 2);
  context.restore();

  context.lineWidth = 0.7;
  context.strokeStyle = `rgba(226, 225, 219, ${0.18 - 0.06 * inspection})`;
  context.setLineDash([3, 5]);
  for (const radius of [3.0 + 0.31 * opening, 3.32 + 0.38 * opening]) {
    const ring = Array.from({ length: 64 }, (_, index) => {
      const angle = index / 64 * TAU;
      return projectFloor(Math.cos(angle) * radius, Math.sin(angle) * radius);
    });
    line(context, ring, true);
    context.stroke();
  }
  context.setLineDash([]);

  context.strokeStyle = "rgba(226, 225, 219, .1)";
  for (const offset of [-3.6, -2.7, -1.8, -0.9, 0, 0.9, 1.8, 2.7, 3.6]) {
    line(context, [projectFloor(-3.9, offset), projectFloor(3.9, offset)]);
    context.stroke();
    line(context, [projectFloor(offset, -3.9), projectFloor(offset, 3.9)]);
    context.stroke();
  }
}

const sumoLabels = {
  lateral: [0, .065], ir: [1, .075], board: [1, .234], sensor: [0, .382],
  power: [0, .485], frame: [1, .655],
  rightDrive: [1, .541], blade: [0, .728], ballast: [0, .846], tray: [1, .818],
};

function drawSumoLabels(context, model, parts, view, width, height) {
  const opacity = view.labelVisibility * range(view.opening,.77,.99) * (1-range(view.inspection,0,.095));
  if (!opacity) return;
  const compact = width < 560 || height < 400;
  const margin = Math.round(width * .035);
  context.save();
  context.globalAlpha *= opacity;
  context.font = (compact ? "11px" : "12px") + " ui-monospace, Menlo, monospace";
  context.textBaseline = "bottom";
  context.lineJoin = "round";
  for (const id of model.annotationIds) {
    const part = parts.find(p=>p.id === id);
    const arrow = id === "ballast" || id === "tray";
    if (compact && !arrow) continue;
    const [right, ratio] = sumoLabels[id];
    const [x,y] = view.project(view.transform(part.anchor,part.shift,part.drop));
    const label = width < 450 && id === "tray" ? "Boîtier" : part.label;
    const textWidth = context.measureText(label).width;
    const left = right ? width - margin - textWidth : margin;
    const baseline = compact ? height - (right ? 66 : 46) : height * ratio;
    const join = right ? left - 8 : left + textWidth + 8;
    const corner = join + (x-join)*.36;
    const color = arrow ? "#ff8c56" : "rgba(241,238,232,.62)";
    context.lineWidth = arrow ? 1.25 : .8;
    context.strokeStyle = color;
    line(context, [[right ? width-margin : margin,baseline],[corner,baseline],[x,y]]);
    context.stroke();
    context.fillStyle = "#ff8043";
    if (arrow) {
      context.save();
      context.translate(x,y);
      context.rotate(Math.atan2(y-baseline,x-corner));
      line(context, [[0,0],[-9,-4],[-7,0],[-9,4]],true);
      context.fill();
      context.restore();
    } else {
      context.beginPath();
      context.arc(x,y,2.7,0,TAU);
      context.fill();
    }
    context.fillStyle = "rgba(17,18,19,.91)";
    context.fillRect(left-4,baseline-20,textWidth+8,19);
    context.fillStyle = arrow ? "#ffad80" : "#f4f1ea";
    context.fillText(label,left,baseline-4);
  }
  context.restore();
}

const calloutPositions = [[.055, .76], [.795, .255], [.12, .12], [.05, .34], [.81, .69]];
const focusPositions = [[.075, .38], [.56, .11], [.78, .35]];

function drawAnnotations(context, model, parts, view, width, height) {
  if (model === robotModels.miniSumo) {
    drawSumoLabels(context, model, parts, view, width, height);
    return;
  }
  if (width < 560 || view.opening < 0.45) return;
  const focused = view.inspection > 0.42;
  const ids = focused ? model.focusIds : model.annotationIds;
  const positions = focused ? focusPositions : calloutPositions;
  const opacity = view.labelVisibility * (focused ? range(view.inspection, .78, 1)
    : range(view.opening, .68, 1) * (1 - range(view.inspection, 0, .23)));
  if (!opacity) return;
  context.save();
  context.globalAlpha *= opacity;
  context.font = "12px ui-monospace, Menlo, monospace";
  context.lineWidth = 0.75;
  context.textBaseline = "bottom";

  ids.forEach((id, index) => {
    const part = parts.find((item) => item.id === id);
    if (!part?.anchor) return;
    const [x, y] = view.project(view.transform(part.anchor,part.shift));
    if (x < 0 || y < 0 || x > width || y > height) return;
    const [xRatio, yRatio] = positions[index];
    const labelWidth = context.measureText(part.label).width;
    const calloutX = clamp(width * xRatio, 20, width - labelWidth - 14);
    const calloutY = height * yRatio;
    const labelEnd = calloutX + labelWidth + 4;
    const join = xRatio < 0.5 ? labelEnd : calloutX - 10;
    context.strokeStyle = "rgba(241, 238, 232, .72)";
    line(context, [[x, y], [mix(x, join, 0.58), calloutY + 4], [xRatio < 0.5 ? calloutX : labelEnd, calloutY + 4]]);
    context.stroke();
    context.fillStyle = "#ff6b30";
    context.beginPath();
    context.arc(x, y, 3.2, 0, TAU);
    context.fill();
    context.fillStyle = "#f4f1ea";
    context.save();
    context.fillStyle = "rgba(17, 18, 19, .9)";
    context.fillRect(calloutX - 5, calloutY - 18, labelWidth + 10, 21);
    context.restore();
    context.fillText(part.label, calloutX, calloutY - 1);
  });
  context.restore();
}

function partBounds({ faces, shift, drop }) {
  // Eight corners per part bound the entire solid at any rotation.
  const axes = Array.from({ length: 3 }, () => [Infinity, -Infinity]);
  for (const { points } of faces) {
    for (const point of points) {
      for (let i=0; i<3; i++) {
        axes[i][0] = Math.min(axes[i][0], point[i]);
        axes[i][1] = Math.max(axes[i][1], point[i]);
      }
    }
  }
  const points = axes[0].flatMap(x => axes[1].flatMap(y => axes[2].map(z => [x,y,z])));
  return { points, offset: shift, drop };
}

function prepareLayer(canvas, width, height, ratio) {
  const targetWidth = Math.round(width * ratio);
  const targetHeight = Math.round(height * ratio);
  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }
  const context = canvas.getContext("2d");
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  return context;
}

export function createRobotRenderer(canvas, kind, board, gears) {
  if (!canvas.getContext("2d")) return null;
  const model = robotModels[kind];
  const parts = model.parts(gears);
  const bounds = parts.map(partBounds);
  if (board) bounds.push({ points: board.bounds.map(p=>p.map((v,i)=>v+board.center[i])), offset: board.shift });
  const object = document.createElement("canvas");
  const labels = document.createElement("canvas");
  const harness = board ? sumoHarness() : null;
  const mesh = createRobotMesh(object, parts, board, harness);
  let software, assembly, wiredAssembly;
  if (mesh) {
    for (const layer of [object, labels]) {
      layer.setAttribute("aria-hidden", "true");
      canvas.parentElement.append(layer);
    }
  }

  return {
    draw(progress, orbit, state, controls) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = board ? Math.min(2,Math.max(1.5,window.devicePixelRatio || 1)) : Math.min(window.devicePixelRatio || 1, 1.7);
      const context = prepareLayer(canvas, width, height, ratio);
      const view = setView(progress, model, width, height, orbit, bounds, board, state, harness, controls);
      context.globalAlpha = view.body;
      if (board) context.globalAlpha *= 1 - .82 * view.opening;
      if (model.focus) context.globalAlpha *= 1 - view.inspection;
      if (view.body) drawFloor(context, view, model);
      context.globalAlpha = 1;
      const accelerated = mesh && !mesh.gl.isContextLost();
      if (accelerated) mesh.draw(view, width, height, ratio);
      else if (board) {
        if (view.body < 1) {
          context.globalAlpha = 1;
          software ??= board.software(board);
          software(context,view,width,height,ratio);
        }
        if (view.body && view.wiring < 1) {
          context.globalAlpha = view.body;
          assembly ??= softwareAssembly(parts,board);
          assembly(context,view,width,height,ratio);
        }
        // Blend complete depth-tested images only during the short fade.
        if (view.wiring) {
          context.globalAlpha = view.wiring;
          wiredAssembly ??= softwareAssembly([...parts,harness],board);
          wiredAssembly(context,view,width,height,ratio);
        } else if (view.opening) {
          // Release the extra depth buffer before the high-resolution PCB.
          wiredAssembly = undefined;
        }
      } else {
        assembly ??= softwareAssembly(parts);
        assembly(context,view,width,height,Math.min(ratio, 1.4));
      }
      const top = mesh ? prepareLayer(labels, width, height, ratio) : context;
      top.globalAlpha = view.body;
      if (view.body) drawAnnotations(top, model, parts, view, width, height);
      if (board && state.pins) {
        const facing = view.rotateObject([0,1,0])[2];
        for (const pin of state.pins.children) {
          const point = board.pin(Number(pin.dataset.x), Number(pin.dataset.y),facing < 0 ? 1 : 0);
          const [x,y] = view.project(view.transform(point,board.shift));
          const behindTools = (y < 68 && (x < 260 || x > width-110)) || y > height-66;
          pin.hidden = x<0 || x>width || y<0 || y>height || Math.abs(facing)<.045 ||
            (controls.frame.zoom > 1 && behindTools);
          pin.style.transform = "translate3d("+x+"px,"+y+"px,0) translate(-50%,-50%)";
        }
      }
    },
    dispose() {
      mesh?.dispose();
      object.remove();
      labels.remove();
    },
  };
}
