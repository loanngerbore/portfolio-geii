import { lamps, mm, outputs, traces } from "./board.js";

async function load(url) {
  const img = new Image();
  img.src = "/tdb/eq21/" + url;
  await img.decode();
  return img;
}

// DDF p. 7 is a contact print. Register both masks in component coordinates,
// using the four mounting holes. The trace reading is a teaching overlay.
export async function makeArtwork() {
  const masks = await Promise.all(["typon-a.png", "typon-b.png"].map(load));
  const atlas = document.createElement("canvas");
  const w = 1500, h = 900;
  atlas.width = w;
  atlas.height = h*2;
  const ctx = atlas.getContext("2d");
  masks.forEach((mask,i) => {
    ctx.save();
    ctx.translate(i ? 0 : w,i*h);
    ctx.scale(i ? 1 : -1,1);
    ctx.drawImage(mask,i ? -10 : 0,-3,w+(i ? 20 : 0),h+6);
    ctx.restore();
  });
  const image = ctx.getImageData(0,0,w,h*2);
  const bytes = image.data;
  for(let i=0;i<bytes.length;i+=4) {
    const density=bytes[i+3]/255*(1-bytes[i]/255);
    const x=(i/4%w)/w, y=(Math.floor(i/4/w)%h)/h;
    const grain=2*Math.sin(x*700)*Math.sin(y*440)+9*Math.cos(x*7+y*5);
    const t=i>=w*h*4;
    bytes[i]=(t?115:166)+grain+(t?40:19)*density;
    bytes[i+1]=(t?79:130)+grain-27*density;
    bytes[i+2]=(t?55:82)+grain-13*density;
    bytes[i+3]=255;
  }
  ctx.putImageData(image,0,0);
  const canvas = document.createElement("canvas");
  canvas.width=w; canvas.height=2*h;
  const paint=canvas.getContext("2d");
  let previous;
  return { canvas, activate(group,output) {
    // Update the artwork only on a circuit change or a threshold crossing.
    const live=group===4 ? lamps.map(led=>!!output[led.key]) : [];
    const key=group+":"+live.join();
    if (previous===key) return false;
    previous=key;
    paint.drawImage(atlas,0,0);
    if (!group) return true;
    paint.fillStyle="#15161ab8";
    paint.fillRect(0,0,w,h*2);
    for(let i=0;i<2;i++) {
      paint.save();
      paint.translate(0,i*h);
      paint.scale(w/1014,h/608);
      paint.translate(-107,-98);
      paint.lineCap="round";
      paint.lineJoin="round";
      function highlight(pair,color) {
        for(const [side,d] of pair.entries()) {
          if (!d) continue;
          paint.setLineDash(side===i ? [] : [10,8]);
          paint.lineWidth=side===i ? 10 : 6;
          paint.strokeStyle=color || (side===i ? "#ff752e" : "#ffda99");
          paint.stroke(new Path2D(d));
        }
      }
      highlight(traces[group-1],group===4 ? "#887b6a" : null);
      live.forEach((on,j)=>{ if(on) highlight(outputs[j],lamps[j].color); });
      paint.restore();
    }
    return true;
  }};
}

// One small map stores the footprint cast by the component geometry in red,
// and the IC references in green. The footprint fades as the parts lift off.
export function makeDetails(faces) {
  const map=document.createElement("canvas");
  map.width=1200;
  map.height=720;
  const g=map.getContext("2d");
  g.fillStyle="#000";
  g.fillRect(0,0,map.width,map.height);
  g.scale(12,12);
  g.fillStyle=g.shadowColor="#f00";
  g.shadowBlur=15;
  g.beginPath();
  for(const {points,normal,lift} of faces) {
    if(!lift || normal[2]-.26*normal[0]-.32*normal[1]<=0) continue;
    points.forEach(([x,y,z],i)=>{
      const h=Math.max(z,0);
      if(!i) g.moveTo(x+h*.26,y+h*.32);
      else g.lineTo(x+h*.26,y+h*.32);
    });
    g.closePath();
  }
  g.fill();
  g.shadowBlur=0;
  g.fillStyle="#ff0";
  g.font="bold 1.15px monospace";
  g.textAlign="center";
  g.textBaseline="middle";
  for(const [x,y,name] of [[605,380,"MCP6002"],[738,568,"74HC02"]]) {
    g.save();
    g.translate(...mm(x,y));
    g.rotate(Math.PI/2);
    g.fillText(name,0,0);
    g.restore();
  }
  return map;
}
