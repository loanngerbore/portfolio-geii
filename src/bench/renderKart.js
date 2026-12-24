import { createMesh } from "../immersive/mesh.js";
import { kartGeometry, rearHub, steeringHub } from "./kartGeometry.js";

// Keeping the mesh static lets the two joints move without re-uploading
// vertex data. Both rotations use the same centers as the solid model.
const vertexSource = `
  attribute vec3 position, normal, color;
  attribute vec2 part;
  uniform vec3 camera, propeller, wheel;
  uniform vec2 size, motion, pan;
  uniform float connected;
  varying vec3 vNormal, vColor, vLocal;
  varying vec2 vPart;

  mat2 rotate(float angle) {
    float s = sin(angle), c = cos(angle);
    return mat2(c, s, -s, c);
  }

  void main() {
    vec3 p = position, n = normal;
    vColor = color;
    vPart = part;
    if (part.x == 1.0) {
      vec2 hub = vec2(wheel.x, sign(p.z) * wheel.z);
      mat2 steer = rotate(motion.x);
      p.xz = steer * (p.xz - hub) + hub;
      n.xz = steer * n.xz;
    } else if (part.x == 2.0) {
      mat2 spin = rotate(motion.y);
      p.yz = spin * (p.yz - propeller.yz) + propeller.yz;
      n.yz = spin * n.yz;
    } else if (part.x == 3.0) {
      vColor *= 0.21 + connected * 1.3;
    }
    vLocal = p;
    p.y -= 1.34;
    mat2 yaw = rotate(-camera.x), pitch = rotate(camera.y);
    p.xz = yaw * p.xz;
    p.yz = pitch * p.yz;
    n.xz = yaw * n.xz;
    n.yz = pitch * n.yz;
    vNormal = n;
    float w = 1.0 - p.z / 19.0;
    gl_Position = vec4(p.xy * camera.z / size + pan * w, -p.z * 0.075, w);
  }
`;

const fragmentSource = `
  precision highp float;
  varying vec3 vNormal, vColor, vLocal;
  varying vec2 vPart;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(41.55, 51.29))) * 43758.55);
  }

  void main() {
    vec3 p = vLocal;
    if (vPart.x == 4.0) {
      vec2 footprint = max(abs(p.xz + vec2(0.13,0.0)) - vec2(2.42,0.62),0.0);
      float body = exp(-1.9 * dot(footprint, footprint));
      vec2 contact = (abs(p.xz - vec2(0.1,0.0)) - vec2(1.87,1.11)) * vec2(2.2,3.8);
      float wheels = exp(-dot(contact,contact));
      gl_FragColor = vec4(0.003,0.013,0.023, min(0.95, 0.66*body+0.7*wheels));
      return;
    }
    vec3 n = normalize(vNormal);
    vec3 key = normalize(vec3(-0.45,0.86,0.42));
    float light = max(dot(n,key),0.0);
    float rim = max(dot(n,normalize(vec3(0.8,0.4,-0.5))),0.0);
    float occlusion = smoothstep(0.03,0.68,p.y);
    float overDeck = smoothstep(0.65,0.73,p.y) * (1.0 - smoothstep(0.7,1.27,p.y));
    float gloss = vPart.y == 2.0 ? 0.82 : 0.12;
    vec3 albedo = vColor;
    if (vPart.y == 1.0) {
      float grain = p.y * 64.0 + p.z * 43.0 + 2.0 * sin(p.x*3.0 + p.z*4.0);
      albedo *= 0.94 + 0.045*sin(grain) + 0.085*hash(floor(p.xz*190.0));
    }
    vec3 diffuse = albedo * (vec3(0.52,0.54,0.61) + light*vec3(0.65,0.61,0.54) + rim*0.32);
    float specular = pow(max(dot(n, normalize(key+vec3(0,0,1))),0.0),24.0);
    vec3 finalColor = diffuse * (0.65+0.35*occlusion - 0.11*overDeck)
      + gloss * (specular + 0.34*pow(rim,5.0)) + 0.065*pow(max(1.0-abs(n.z),0.0),4.0);
    gl_FragColor = vec4(finalColor,1.0);
  }
`;

export function createKartRenderer(canvas) {
  const mesh = createMesh(canvas, vertexSource, fragmentSource,
    { position: 3, normal: 3, color: 3, part: 2 }, kartGeometry);
  if (!mesh) return null;
  const { gl, uniform } = mesh;
  const size = uniform("size"), camera = uniform("camera"), pan = uniform("pan");
  const motion = uniform("motion"), connected = uniform("connected");
  gl.uniform3fv(uniform("propeller"), rearHub);
  gl.uniform3fv(uniform("wheel"), steeringHub);

  return {
    draw({ yaw, pitch, angle, steering, received }, frame) {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (!width || !height) return;
      const scale = Math.min(width / 3.74, height / (2.43 + Math.sin(pitch)*1.13));
      gl.uniform2f(size, width, height);
      gl.uniform3f(camera, yaw, pitch, scale * frame.zoom);
      gl.uniform2f(pan, 2 * frame.x, -2 * frame.y);
      gl.uniform2f(motion, (steering - 15) * 0.033, angle);
      gl.uniform1f(connected, received ? 1 : 0);
      mesh.draw(width, height);
    },
    dispose: mesh.dispose,
  };
}
