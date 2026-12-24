import { createMesh } from "../immersive/mesh.js";
import { makeArtwork } from "./artwork.js";
import { makeBoard, makeChassis } from "./geometry.js";

const vertex = `
  attribute vec3 position, normal, color;
  attribute vec4 info;
  uniform vec3 center, motion;
  uniform mat3 rotation;
  uniform vec4 camera;
  uniform vec2 pan;
  uniform vec2 boardSize;
  uniform float lift, drop;
  varying vec3 vNormal, vColor, local;
  varying vec2 uv, mat;

  void main() {
    vec3 p = position;
    vec3 n = normal;
    if (info.w == 1.) p.y += motion.x;
    if (info.w == 2.) {
      float c = cos(motion.y), s = sin(motion.y);
      mat2 turn = mat2(c,s,-s,c);
      vec2 hub = vec2(102.3,44.);
      p.xy = hub + turn*(p.xy-hub);
      n.xy = turn*n.xy;
    }
    if (info.w == 3.) p.y += motion.z;
    if (info.w == 4.) p.z -= drop;
    p.z += info.z*lift;
    vec3 q = rotation * (p-center);
    gl_Position = vec4(q.xy*camera.z*2./camera.xy, -q.z/740., 1.-q.z/camera.w);
    gl_Position.xy += pan * gl_Position.w;
    vNormal = rotation * n;
    vColor = color;
    local = p;
    uv = position.xy/boardSize;
    uv.y = (uv.y+step(2.5,info.x))*.5;
    mat = info.xy;
  }
`;

const fragment = `
  precision highp float;
  uniform sampler2D artwork;
  uniform float focusId, connected;
  varying vec3 vNormal, vColor, local;
  varying vec2 uv, mat;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 key = normalize(vec3(-.44,.68,.8));
    vec3 rim = normalize(vec3(.76,.6,-.27));
    float diff = max(dot(n,key),0.);
    float edge = max(dot(n,rim),0.);
    float gloss = pow(max(dot(n,normalize(key+vec3(0.,0.,1.))),0.),30.);
    float fresnel = pow(1.-abs(n.z),4.);
    vec3 base = vColor;
    float metal = float(mat.x == 1.);
    bool board = mat.x == 2. || mat.x == 3.;
    bool selected = mat.y == focusId && focusId > .5;
    if (board) base = texture2D(artwork,uv).rgb;
    if (mat.x == 4.) base *= .93+.07*sin(local.x*6.+.55*sin(local.y*1.8));
    vec3 rgb = base*(vec3(.48,.49,.53)+diff*vec3(.60,.57,.53)+edge*.39);
    rgb += (.09+.76*metal)*gloss + (.08+.13*metal)*fresnel + .25*metal*pow(edge,4.);
    if (mat.x >= 5.) {
      float on = mat.x == 5. ? 1. : connected;
      rgb = base*(.29+1.04*on) + .31*gloss + .13*edge + on*.10;
    }
    if (focusId > .5) {
      if (board) {
        float signal = smoothstep(.91,.99,base.r);
        rgb = mix(rgb*.60,base*1.17,signal);
      } else if (selected) rgb += vec3(.23,.095,.025) + fresnel*.2;
      else rgb *= .65;
    }
    gl_FragColor = vec4(rgb,1.);
  }
`;

function build(faces) {
  const values=[];
  for (const { points,normal,color,finish,group,lift,joint } of faces) {
    const rgb = [color>>16, color>>8 & 255, color&255].map(n => n/255);
    for (let i=1;i<points.length-1;i++) {
      for (const point of [points[0],points[i],points[i+1]]) {
        values.push(...point,...normal,...rgb,finish,group,lift,joint);
      }
    }
  }
  return new Float32Array(values);
}

export async function createBoardRenderer(canvas, board) {
  const texture = await makeArtwork(board);
  const faces = makeBoard(board);
  const boardCount=faces.reduce((n,f)=>n+3*(f.points.length-2),0);
  if (board.id==="recepteur") faces.push(...makeChassis());
  const mesh = createMesh(canvas,vertex,fragment,
    { position:3, normal:3, color:3, info:4 }, () => build(faces));
  if (!mesh) {
    const { softwareRenderer } = await import("./software.js");
    return softwareRenderer(canvas,board,faces,texture);
  }
  const { gl,uniform } = mesh;
  const u = Object.fromEntries(["center","motion","rotation","pan","camera","lift","drop","focusId","connected"]
    .map(name => [name,uniform(name)]));
  gl.uniform2f(uniform("boardSize"),board.width,board.height);
  const atlas = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,atlas);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  let uploaded = false;
  return {
    draw(view,pose,group,command,width,height) {
      const ratio = Math.min(2,window.devicePixelRatio || 1);
      const { matrix,frame,scale,center,distance } = view;
      if (texture.activate(group) || !uploaded) {
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture.canvas);
        gl.generateMipmap(gl.TEXTURE_2D);
        uploaded = true;
      }
      gl.uniformMatrix3fv(u.rotation,false,matrix);
      gl.uniform2f(u.pan,2*frame.x,-2*frame.y);
      gl.uniform4f(u.camera,width,height,scale,distance);
      gl.uniform3fv(u.center,center);
      gl.uniform3f(u.motion, (3.5-command.power)*6, (command.steering-15)*.084, command.horn?1.55:0);
      gl.uniform1f(u.drop,pose.drop);
      gl.uniform1f(u.lift,pose.lift);
      gl.uniform1f(u.focusId,group);
      gl.uniform1f(u.connected,Number(command.output.received));
      mesh.draw(Math.round(width*ratio),Math.round(height*ratio),pose.mounted>0 ? undefined : boardCount);
    },
    dispose() {
      gl.deleteTexture(atlas);
      mesh.dispose();
    },
  };
}
