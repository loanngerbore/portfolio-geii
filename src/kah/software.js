import { softwareBoard } from "../rms/softwareBoard.js";
import { movePoint } from "./view.js";

// Adapt our board-local mesh to the portfolio's Canvas depth renderer.
// The two paths share the PCB texture, the joints and the camera.
export function softwareRenderer(canvas,board,faces,texture) {
  const ctx=canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const points=[], normals=[], uv=[], indices=[], ids=[], styles=[];
  const materials=[
    [27,28,34,.04], [51,54,61,.05], [188,194,197,.8], [214,161,85,.2],
    [237,174,42,.16], [39,223,137,.35], [73,160,250,.35], [242,107,48,.2],
    [117,60,35,.18], [56,62,70,.3], [0,0,0,0],
  ];
  let boardIndices;
  for (const f of faces) {
    if (f.joint===4 && boardIndices===undefined) boardIndices=indices.length;
    const start=points.length;
    const {color,group,finish,lift,joint}=f;
    const material = finish === 2 || finish === 3 ? 10 : finish === 1 ? 2 :
      finish === 5 || finish === 6 ? finish : color===0xf5b521 ? 4 :
      color>>16 > 170 ? 3 : color>>16 > 88 ? 8 : color>>16 > 42 ? 1 : 0;
    for (const p of f.points) {
      points.push([...p,lift,joint]);
      normals.push(f.normal);
      uv.push([p[0]/board.width,(p[1]/board.height+(finish===3?1:0))*.5]);
      ids.push(material);
      styles.push([group,material]);
    }
    for (let i=1;i<f.points.length-1;i++) indices.push(start,start+i+1,start+i);
  }
  const full=indices.slice();
  const paint = softwareBoard({
    points,normals,uv,indices,ids,materials,image:texture.canvas,
    layer:texture.canvas,update() {},
  });
  return {
    draw(view,pose,group,command,width,height) {
      const ratio = Math.min(1.35,window.devicePixelRatio || 1,1024/width);
      const w=Math.round(width*ratio),h=Math.round(height*ratio);
      if (canvas.width!==w || canvas.height!==h) {
        canvas.width=w; canvas.height=h;
        ctx.setTransform(ratio,0,0,ratio,0,0);
      }
      texture.activate(group);
      for (let i=0;i<ids.length;i++) {
        const [c,id]=styles[i];
        ids[i] = c && group===c ? 7 : id===6 && !command.output.received ? 9 : id;
      }
      if (boardIndices!==undefined) {
        if (pose.mounted===0) indices.length=boardIndices;
        else if (indices.length===boardIndices) {
          for (let i=boardIndices;i<full.length;i++) indices.push(full[i]);
        }
      }
      ctx.clearRect(0,0,width,height);
      const unit=board.width/2;
      paint(ctx,{
        originX:view.originX, originY:view.originY, shift:0, scale:view.scale*unit, distance:view.distance/unit,
        highlight:1, track:group, rotateObject:view.rotate,
        transform(p) {
          if (p[4]===4 && !pose.mounted) return [0,0,0];
          const moved=movePoint(p,p[4],command);
          moved[2]+=p[4]===4 ? -pose.drop : pose.lift*p[3];
          return view.transform(moved).map(x=>x/unit);
        },
      },width,height,ratio);
    },
    dispose() {},
  };
}
