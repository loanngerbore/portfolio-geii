import { createMesh } from "./mesh.js";

const vertex = `
  attribute vec3 position, normal, color, separation;
  attribute vec2 finish;
  uniform mat3 rotation;
  uniform vec4 projection;
  uniform vec3 scene, focus;
  uniform float lift, panX;
  #ifdef SHIELD
  uniform vec2 trayMotion;
  attribute vec2 uv;
  varying vec2 tex;
  varying vec4 local;
  varying float surface;
  #endif
  varying vec3 vNormal, vColor;
  varying float metallic;

  void main() {
    vec3 delta = scene.x * separation;
    #ifdef SHIELD
    // Mechanical vertices use the otherwise unused UVs for grain and drop.
    if (finish.y < 1.5 && uv.y < 0.) {
      delta = trayMotion.x * separation;
      delta.y += trayMotion.y * uv.y;
    }
    #endif
    vec3 p = rotation * (position + delta - focus);
    #ifdef SHIELD
    tex = uv;
    local = vec4(position, 1.0 - scene.x);
    surface = finish.y;
    #endif
    #ifndef SHIELD
    p.y += lift * finish.y;
    #endif
    float w = 1.0 - p.z / scene.y;
    gl_Position = vec4(p.x * projection.x + panX * w,
      (p.y - projection.z) * projection.y + projection.w * w,
      -p.z * 0.08, w);
    vNormal = rotation * normal;
    vColor = color * (1.0 - step(0.5,finish.y) * (1.0-step(1.5,finish.y)) * scene.z * 0.18);
    metallic = finish.x;
  }
`;

const fragment = `
  precision highp float;
  #ifdef SHIELD
  uniform sampler2D silk, routes;
  uniform vec2 visibility;
  varying vec2 tex;
  varying vec4 local;
  varying float surface;
  #endif
  varying vec3 vNormal, vColor;
  varying float metallic;
  void main() {
    vec3 n = normalize(vNormal);
    float key = max(0.0, dot(n, normalize(vec3(-0.45,0.79,0.56))));
    float rim = max(0.0, dot(n, normalize(vec3(0.86,0.38,-0.36))));
    float glint = pow(max(dot(n,normalize(vec3(-0.41,0.53,0.71))),0.0),9.0);
    vec3 c = vColor * (vec3(0.48,0.5,0.57) + key*0.68 + rim*0.3);
    c += metallic * vec3(0.74,0.85,1.0) * (glint*0.52 + rim*0.37);
    c += vec3(0.053,0.07,0.095) * pow(max(1.0-abs(n.z),0.0),3.0);
    float opacity = 1.0;
    #ifdef SHIELD
    if (surface < 1.5) {
      opacity = visibility.x;
      if (opacity < 0.001) discard;
      // Surface detail stays attached to the part while orbiting. The
      // shading under the electronics lifts as the decks come apart.
      if (tex.x == 1.0) {
        vec2 p = local.xz;
        float fibre = fract(sin(dot(floor(p*vec2(71.,123.)),vec2(41.73,17.35))) * 3487.);
        float shade = 1. - smoothstep(1.05,1.62,max(abs(p.x),abs(p.y+.21)*.8));
        c *= (0.9 + .2*fibre) * (1. - .32*shade*local.w);
      } else if (tex.x == 2.0) {
        float grain = cos(114.*(local.x + local.z + local.y));
        c *= .93 + .093 * grain + .045 * sin(217.*local.y);
      } else if (tex.x == 3.0) {
        c *= .99 + .049*sin(176.*local.y) + .13*cos(3.9*local.y);
      }
    } else if (surface > 2.5) {
      vec3 base = texture2D(silk, tex).rgb;
      vec4 trace = texture2D(routes, tex);
      c = base * (0.72 + key*0.36 + rim*0.18) * (1.0 - 0.29*visibility.y);
      c = mix(c, trace.rgb, trace.a*visibility.y);
    } else {
      c *= 1.0 - 0.1*visibility.y;
    }
    #endif
    gl_FragColor = vec4(c,opacity);
  }
`;

// Preserve the authored solids and their separation vectors. A depth buffer
// keeps faces on a large board from painting over the smaller parts on it.
function packParts(parts, board) {
  const values = [];
  for (const { id, faces, shift, drop, detail } of parts) {
    const dim = detail || id === "board" || id === "sensor" ? 0 : 1;
    for (const { points, normal, normals, material } of faces) {
      const color = material.color.map(c => c/255);
      for (let i=1; i<points.length-1; i++) {
        for (const j of [0,i,i+1]) {
          values.push(...points[j], ...(normals ? normals[j] : normal), ...color, ...shift, material.metal || 0, dim);
          if (board) values.push(material.grain || 0, drop || 0);
        }
      }
    }
  }
  return values;
}

function pack(parts, board, leads) {
  const values = packParts(parts, board);
  if (!board) return new Float32Array(values);
  const buffer = new Float32Array(values.length + board.indices.length * 16 + leads.length);
  buffer.set(values);
  let offset = values.length;
  for (const i of board.indices) {
    const id = board.ids[i];
    const [r,g,b,gloss] = board.materials[id];
    buffer.set([...board.points[i], ...board.normals[i], r/255,g/255,b/255,
      ...board.shift, gloss, id >= 10 ? 3 : 2, ...board.uv[i]], offset);
    offset += 16;
  }
  buffer.set(leads,offset);
  return buffer;
}

export function createRobotMesh(canvas, parts, board, harness) {
  const define = board ? "#define SHIELD\n" : "";
  const layout = { position: 3, normal: 3, color: 3, separation: 3, finish: 2 };
  if (board) layout.uv = 2;
  let bodyCount, leadCount;
  const mesh = createMesh(canvas, define+vertex, define+fragment, layout, () => {
    const leads = harness ? packParts([harness],board) : [];
    const vertices = pack(parts,board,leads);
    if (harness) {
      bodyCount = (vertices.length - leads.length) / 16;
      leadCount = leads.length / 16;
    }
    return vertices;
  });
  if (!mesh) return null;
  const { gl, uniform } = mesh;
  const rotation = uniform("rotation"), projection = uniform("projection"), scene = uniform("scene");
  const focus = uniform("focus"), visibility = uniform("visibility");
  const trayMotion = board && uniform("trayMotion");
  const lift = !board && uniform("lift");
  const panX = uniform("panX");
  const textures = [];
  function upload(slot, name, image) {
    gl.activeTexture(gl.TEXTURE0 + slot);
    textures[slot] ??= gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, textures[slot]);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(uniform(name), slot);
  }
  if (board) {
    upload(0, "silk", board.image);
    upload(1, "routes", board.layer);
  }
  return {
    gl,
    draw(view, width, height, ratio) {
      const { rotateObject, scale, shift, originY, spread, distance, inspection } = view;
      gl.uniformMatrix3fv(rotation, false, [
        ...rotateObject([1,0,0]), ...rotateObject([0,1,0]), ...rotateObject([0,0,1]),
      ]);
      gl.uniform1f(panX, 2 * view.originX / width - 1);
      gl.uniform4f(projection, 2 * scale / width, 2 * scale / height, shift, 1 - 2 * originY / height);
      gl.uniform3f(scene, spread, distance, inspection);
      gl.uniform3fv(focus,view.center);
      if (!board) gl.uniform1f(lift,view.lift);
      if (board) {
        if (board.update(view.track)) upload(1,"routes",board.layer);
        gl.uniform2f(trayMotion,view.slide,view.dropPhase);
        gl.uniform2f(visibility,view.body,view.highlight);
      }
      // In close-up the assembly is transparent. Submit only the shield,
      // avoiding the cost of shading the hidden robot behind the enlarged PCB.
      const first = board && !view.body ? bodyCount - board.indices.length : 0;
      mesh.draw(Math.round(width * ratio), Math.round(height * ratio),
        first ? board.indices.length : bodyCount, first);
      if (!harness || !view.wiring) return;

      // Composite only the nearest cable surface, even where loops cross.
      // Keep using the assembly depth so hidden lengths stay behind the decks.
      if (view.wiring < 1) {
        gl.colorMask(false,false,false,false);
        gl.drawArrays(gl.TRIANGLES,bodyCount,leadCount);
        gl.colorMask(true,true,true,true);
        gl.depthFunc(gl.EQUAL);
        gl.uniform2f(visibility,view.wiring,0);
      }
      gl.drawArrays(gl.TRIANGLES,bodyCount,leadCount);
      if (view.wiring < 1) gl.depthFunc(gl.LESS);
    },
    dispose() {
      textures.forEach(texture => gl.deleteTexture(texture));
      mesh.dispose();
    },
  };
}
