import { softwareBoard } from "../rms/softwareBoard.js";
import { lamps } from "./board.js";

// The same faces and copper artwork are depth-rendered on devices without WebGL.
export function makeFallback(canvas,faces,artwork) {
  const ctx=canvas.getContext("2d");
  if(!ctx) throw new Error("Canvas indisponible");
  const points=[], normals=[], uv=[], indices=[], ids=[], styles=[];
  const materials=[
    [31,31,37,.06],[62,62,69,.15],[189,190,195,.8],[220,180,118,.2],
    [226,83,60,.2],[255,64,28,.2],[59,255,140,.2],[70,172,255,.2],
    [150,88,45,.12],[255,145,62,.15],[0,0,0,0],
  ];
  for(const f of faces) {
    const start=points.length;
    const {color,group,finish,lift}=f;
    const material=finish===2 || finish===3 ? 10 : finish===1 || finish>=4 && finish<=6 ? 2 :
      color>>16>180 ? 3 : color>>16>86 ? 8 : color>>16>42 ? 1 : 0;
    for(const p of f.points) {
      points.push([...p,lift]);
      normals.push(f.normal);
      uv.push([p[0]/100,(p[1]/60+(finish===3?1:0))*.5]);
      ids.push(material);
      styles.push([group,material,finish<7 ? finish-4 : -1]);
    }
    for(let i=1;i<f.points.length-1;i++) indices.push(start,start+i+1,start+i);
  }
  const paint=softwareBoard({points,normals,uv,indices,ids,materials,image:artwork.canvas,layer:artwork.canvas,update() {}});
  let revision=0;
  return {
    draw(view,pose,group,output,width,height) {
      const ratio=Math.min(2,1200/width,Math.sqrt(780000/(width*height)));
      const w=Math.round(width*ratio),h=Math.round(height*ratio);
      if(canvas.width!==w || canvas.height!==h) {
        canvas.width=w; canvas.height=h;
        ctx.setTransform(ratio,0,0,ratio,0,0);
      }
      if(artwork.activate(group,output)) revision++;
      for(let i=0;i<ids.length;i++) {
        const [part,id,lamp]=styles[i];
        ids[i]=lamp>=0 && output[lamps[lamp].key] ? 5+lamp : part && part===group ? 9 : id;
      }
      ctx.clearRect(0,0,width,height);
      paint(ctx,{
        originX:view.originX, originY:view.originY, shift:0,scale:view.scale*50,distance:view.distance/50,
        highlight:1,track:group?revision:0,rotateObject:view.rotate,
        transform:([x,y,z,lift])=>view.transform([x,y,z+pose.lift*lift]).map(v=>v/50),
      },width,height,ratio);
    },
    dispose() {},
  };
}
