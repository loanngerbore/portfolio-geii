import { createMesh } from "../immersive/mesh.js";
import { makeGeometry } from "./geometry.js";
import { makeArtwork, makeDetails } from "./artwork.js";
import { lamps } from "./board.js";

const vertex = `
  attribute vec3 position, normal, color, info;
  uniform vec3 center;
  uniform mat3 rotation;
  uniform vec4 camera;
  uniform vec2 pan;
  uniform float lift;
  varying vec3 vNormal, vColor, local;
  varying vec2 mat;
  void main() {
    vec3 p=position;
    p.z+=info.z*lift;
    vec3 q=rotation * (p-center);
    gl_Position=vec4(q.xy*camera.z*2./camera.xy,-q.z/740.,1.-q.z/camera.w);
    gl_Position.xy += pan * gl_Position.w;
    vNormal = rotation * normal;
    vColor=color;
    local=position;
    mat=info.xy;
  }
`;
const fragment = `
  precision highp float;
  uniform sampler2D artwork, details;
  uniform vec3 leds;
  uniform float focusId, lift;
  varying vec3 vNormal, vColor, local;
  varying vec2 mat;
  const vec3 red=vec3(1.,.092,.035), green=vec3(.045,1.,.32), blue=vec3(.075,.48,1.);
  float pool(float y) {
    vec2 d=local.xy-vec2(93.17,y);
    return exp(-.046*dot(d,d));
  }
  void main() {
    vec3 n=normalize(vNormal);
    vec3 key=normalize(vec3(-.44,.68,.8));
    float diff=max(dot(n,key),0.);
    float edge=max(dot(n,normalize(vec3(.84,.6,-.27))),0.);
    float gloss=pow(max(0.,dot(n,normalize(key+vec3(0.,0.,1.)))),27.);
    float fresnel=pow(1.-abs(n.z),4.);
    vec3 base=vColor;
    bool board=mat.x>1.5 && mat.x<3.5;
    bool selected=focusId>.5 && abs(focusId-mat.y)<.25;
    if(board) {
      vec2 uv=vec2(local.x/100.,(local.y/60.+step(2.5,mat.x))*.5);
      base=texture2D(artwork,uv).rgb;
    }
    float metal=1.-step(.25,abs(mat.x-1.));
    vec3 rgb=base*(vec3(.48,.49,.53)+diff*vec3(.60,.57,.53)+edge*.39);
    rgb+=(.07+.74*metal)*gloss+(.08+.18*metal)*fresnel+.25*metal*pow(edge,4.);
    if (board && mat.x<2.5) {
      float contact=texture2D(details,local.xy/vec2(100.,60.)).r;
      rgb*=1.-.39*contact*(1.-smoothstep(0.,.42,lift));
      rgb+=.56*(1.-lift)*(leds.r*red*pool(20.)+leds.g*green*pool(30.)+leds.b*blue*pool(40.));
    }
    if (focusId>.5) {
      if(board) rgb=mix(rgb,base*1.25,smoothstep(.72,.97,max(base.r,max(base.g,base.b))));
      else if(selected) rgb+=vec3(.24,.09,.015)+fresnel*.2;
      else rgb*=.52;
    }
    if (mat.x>6.5 && n.z>0.) {
      rgb+=.33*texture2D(details,local.xy/vec2(100.,60.)).g;
    } else if (mat.x>3.5 && mat.x<6.5) {
      vec3 lamp=mat.x<4.5 ? red*leds.r : mat.x<5.5 ? green*leds.g : blue*leds.b;
      rgb=.47*rgb+.34*edge+.8*gloss+.3*fresnel+1.25*lamp;
    }
    gl_FragColor=vec4(rgb,1.);
  }
`;

function triangles(faces) {
  const values=[];
  for(const {points,normal,color,finish,group,lift} of faces) {
    const rgb=[color>>16,color>>8&255,color&255].map(n=>n/255);
    for(let i=1;i<points.length-1;i++) {
      for(const point of [points[0],points[i],points[i+1]]) {
        values.push(...point,...normal,...rgb,finish,group,lift);
      }
    }
  }
  return new Float32Array(values);
}

export async function makeRenderer(canvas) {
  const artwork=await makeArtwork();
  const faces=makeGeometry();
  const mesh=createMesh(canvas,vertex,fragment,{position:3,normal:3,color:3,info:3},()=>triangles(faces));
  if(!mesh) {
    const { makeFallback }=await import("./software.js");
    return makeFallback(canvas,faces,artwork);
  }
  const { gl,uniform }=mesh;
  const u=Object.fromEntries(["center","rotation","pan","camera","lift","focusId","leds"].map(name=>[name,uniform(name)]));
  function texture(unit, name) {
    const tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.uniform1i(uniform(name),unit);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    return tex;
  }
  const details=texture(1,"details");
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,makeDetails(faces));
  const atlas=texture(0,"artwork");
  return {
    draw(view,pose,group,output,w,h) {
      const ratio=Math.min(2,window.devicePixelRatio || 1);
      const {matrix,frame,scale,center,distance}=view;
      if(artwork.activate(group,output)) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,artwork.canvas);
      gl.uniformMatrix3fv(u.rotation,false,matrix);
      gl.uniform2f(u.pan,2*frame.x,-2*frame.y);
      gl.uniform4f(u.camera,w,h,scale,distance);
      gl.uniform3fv(u.center,center);
      gl.uniform1f(u.lift,pose.lift);
      gl.uniform1f(u.focusId,group);
      gl.uniform3fv(u.leds,lamps.map(({key})=>Number(output[key])));
      mesh.draw(Math.round(w*ratio),Math.round(h*ratio));
    },
    dispose() { gl.deleteTexture(atlas); gl.deleteTexture(details); mesh.dispose(); },
  };
}
