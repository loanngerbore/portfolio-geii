// The data map packs top and bottom copper into R and G. The same atlas
// feeds WebGL and the software renderer. Only the chosen signal changes.
export async function makeArtwork(board) {
  const img = new Image();
  img.src = "/kah/cartes/" + board.id + ".png";
  await img.decode();
  const canvas = document.createElement("canvas");
  const w = canvas.width = canvas.height = window.innerWidth < 750 ? 1024 : 2048;
  const h = w/2;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, w, h);
  const fields = ctx.getImageData(0,0,w,h).data;
  const atlas = ctx.createImageData(w,w);
  const data = atlas.data;
  const signals = Array.from({length:6}, () => []);
  const tx = board.id === "emetteur";
  for (let side=0;side<2;side++) {
    for (let i=0;i<w*h;i++) {
      const k = 4*(i+side*w*h);
      const near = fields[4*i+side], far = fields[4*i+1-side];
      const grain = ((Math.imul(i, 1597334677) >>> 24)/255-.5)*9;
      const tint = grain - (far && !near ? 13 : 0);
      // Unmasked laminate, darker crosshatching on the solder side.
      data[k] = (near ? side ? 170 : 158 : 217) + tint;
      data[k+1] = (near ? side ? 99 : 85 : 170) + tint;
      data[k+2] = (near ? side ? 56 : 42 : 106) + tint;
      data[k+3] = 255;
      if (near >= 64) signals[near/32-1].push(k);
      if (far >= 64) signals[far/32-1].push(-k);
    }
  }
  ctx.putImageData(atlas,0,0);
  ctx.save();
  ctx.scale(w/board.width, h/board.height);
  function shade(x,y,rx,ry) {
    ctx.save();
    ctx.translate(x+.65,y+.7);
    ctx.scale(rx,ry);
    const g = ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,"#321500b5");
    g.addColorStop(.58,"#30140160");
    g.addColorStop(1,"#30140100");
    ctx.fillStyle = g;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  const shadows = tx
    ? [[61,37,26,8],[20,40,9,42],[102,44,12,10],[69,54,10,5],[86,60,8,5],[36,70,5,5],[85,74,5,5],[67,69,6,6]]
    : [[52,29,26,8],[89,36,10,10],[58,39,9,5],[64,64,15,7],[43,14,4,8],[75,63,4,8]];
  shadows.forEach(s => shade(...s));
  ctx.restore();
  const base = ctx.getImageData(0,0,w,w);
  const pixels = base.data;
  // Keep the original colour only for pixels that can change.
  const bits = new Uint32Array(pixels.buffer);
  const originals = signals.map(list => Uint32Array.from(list,k=>bits[Math.abs(k)/4]));
  let previous = 0;
  return {
    canvas,
    activate(group) {
      if (group === previous) return false;
      signals[previous].forEach((index,i)=>{
        bits[Math.abs(index)/4]=originals[previous][i];
      });
      for (const index of signals[group]) {
        const k = Math.abs(index);
        pixels[k] = 255;
        pixels[k+1] = index>0 ? 246 : 90;
        pixels[k+2] = index>0 ? 180 : 12;
      }
      ctx.putImageData(base,0,0);
      previous = group;
      return true;
    },
  };
}
