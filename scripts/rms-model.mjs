// Run with KiCad 10 on the EQ32 project file. The original board is read only.
// KICAD_CLI=/path/to/kicad-cli node scripts/rms-model.mjs /path/to/sumo.kicad_pcb
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const source = process.argv[2];
const work = mkdtempSync(join(tmpdir(), "eq32-"));
const out = new URL("../public/rms/", import.meta.url);
for (const ext of ["pcb","pro"]) copyFileSync(source.replace(/_pcb$/, "_" + ext), join(work,"sumo.kicad_" + ext));
function exportPCB(format, ...options) {
  execFileSync(process.env.KICAD_CLI || "kicad-cli", ["pcb","export",format,...options,"sumo.kicad_pcb"], {cwd:work, stdio:"inherit"});
}
exportPCB("glb","--user-origin","134.29x73.33mm","--cut-vias-in-body","-o","eq32.glb");
exportPCB("svg","--mode-multi","--page-size-mode","2","--exclude-drawing-sheet","--black-and-white","--drill-shape-opt","0",
  "-l","F.Cu,B.Cu,F.Silkscreen,B.Silkscreen,F.Mask,B.Mask,F.Paste","-o","layers");

// Bake the STEP placements from the KiCad GLB. Coordinates stay in the
// board frame: X right, Y above copper, Z towards the analogue header.
const file = readFileSync(join(work,"eq32.glb"));
const size = file.readUInt32LE(12);
const gltf = JSON.parse(file.subarray(20,20+size));
function data(id) {
  const a = gltf.accessors[id], v = gltf.bufferViews[a.bufferView];
  const type = {5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType];
  const length = a.type === "VEC3" ? 3 : 1;
  if (!type || (v.byteStride && v.byteStride !== length*type.BYTES_PER_ELEMENT)) throw Error("Unexpected KiCad stream");
  return new type(file.buffer,file.byteOffset+28+size+(v.byteOffset||0)+(a.byteOffset||0),a.count*length);
}
function rotate(x,y,z,[a,b,c,w]=[0,0,0,1]) {
  const i = 2*(b*z-c*y), j = 2*(c*x-a*z), k = 2*(a*y-b*x);
  return [x+w*i+b*k-c*j, y+w*j+c*i-a*k, z+w*k+a*j-b*i];
}
const vertices = [], indices = [], shadows = {F:"",B:""};
for (const id of gltf.nodes[0].children) {
  const node = gltf.nodes[id];
  const mesh = gltf.meshes[node.mesh ?? gltf.nodes[node.children[0]].mesh];
  const offset = node.translation || [0,0,0];
  const lo = [Infinity,Infinity,Infinity], hi = lo.map(x=>-x);
  for (const p of mesh.primitives) {
    const xyz = data(p.attributes.POSITION), normals = data(p.attributes.NORMAL);
    const base = vertices.length;
    for (let i=0; i<xyz.length; i+=3) {
      const pos = rotate(xyz[i],xyz[i+1],xyz[i+2],node.rotation).map((v,axis)=>(v+offset[axis])*1000);
      const n = rotate(normals[i],normals[i+1],normals[i+2],node.rotation);
      pos.forEach((v,a)=>{lo[a]=Math.min(lo[a],v);hi[a]=Math.max(hi[a],v);});
      // 10/11 are the two textured faces. Keep the true outline and drilled barrels.
      const material = p.material === 9 && Math.abs(n[1])>.999 ? (n[1]>0 ? 10 : 11) : p.material;
      vertices.push({pos,n,material});
    }
    for (const index of data(p.indices)) indices.push(base+index);
  }
  if (node.mesh != null) {
    if (Math.abs(hi[0]-34.29)>.001 || Math.abs(hi[2]-26.67)>.001) throw Error("Unexpected board origin");
  } else {
    const side = hi[1]>-lo[1] ? "F" : "B";
    const rnd = n => n.toFixed(3);
    shadows[side] += '<rect rx=".34" x="'+rnd(lo[0]+34.29)+'" y="'+rnd(lo[2]+26.67)+'" width="'+rnd(hi[0]-lo[0])+'" height="'+rnd(hi[2]-lo[2])+'"/>';
  }
}
if (vertices.length>65535 || gltf.materials.length!==10) throw Error("Unexpected KiCad mesh");
const buffer = Buffer.alloc(8+10*vertices.length+2*indices.length);
buffer.write("EQ32");
buffer.writeUInt32LE(vertices.length,4);
let cursor=8;
for (const {pos,n,material} of vertices) {
  for (const coord of pos) cursor=buffer.writeInt16LE(Math.round(coord*500),cursor);
  for (const normal of n) cursor=buffer.writeInt8(Math.round(normal*127),cursor);
  cursor=buffer.writeUInt8(material,cursor);
}
for (const index of indices) cursor=buffer.writeUInt16LE(index,cursor);
writeFileSync(new URL("eq32.bin",out),buffer);

// Two unmirrored layer plots in one square mipmapped texture. The 3D
// transform handles the reverse view, including the orientation of the vias.
function plot(name,color) {
  const svg = readFileSync(join(work,"layers","sumo-"+name+".svg"),"utf8");
  if (!svg.includes("68.5800 53.3400")) throw Error("Unexpected plot bounds");
  return svg.slice(svg.indexOf("<g "),svg.indexOf("</svg>")).replaceAll("#000000",color)
    .replace(/<text[\s\S]*?<\/text>/g,"").replace(/(\.\d*?[1-9])0+\b/g,"$1").replace(/\.0+\b/g,"").replace(/\s+/g," ").trim();
}
const layers = ["F","B"].map((side,i)=>`<g transform="translate(0 ${i*53.34})">
<rect width="68.58" height="53.34" fill="#153e2c"/>
${plot(side+"_Cu","#34642e")}
${plot(side+"_Mask","#ffd34a")}
${i===0?plot("F_Paste","#e3e3da"):""}
${plot(side+"_Silkscreen","#fffef4")}
<g opacity=".45" filter="url(#shadow)" transform="translate(.16 .28)">${shadows[side]}</g>
</g>`);
writeFileSync(new URL("eq32.svg",out),`<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048" viewBox="0 0 68.58 106.68" preserveAspectRatio="none">
<defs><filter id="shadow"><feGaussianBlur stdDeviation=".36"/></filter></defs>
${layers.join("\n")}</svg>`);
console.log(vertices.length,"vertices",indices.length/3,"triangles");
