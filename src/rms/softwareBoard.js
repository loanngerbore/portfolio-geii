// Canvas fallback for browsers without WebGL. Rasterise the same indexed
// KiCad triangles with a depth buffer, including the holes and the back.
export function softwareBoard(board) {
  const { points, normals, ids, indices, materials, uv } = board;
  const screen = points.map(()=>new Float32Array(3));
  const surface = document.createElement("canvas");
  const ctx = surface.getContext("2d");
  const paint = document.createElement("canvas");
  const brush = paint.getContext("2d", {willReadFrequently:true});
  let pixels, depth, texture, last;
  return (context, view, width, height, ratio) => {
    const w = Math.round(width*ratio), h = Math.round(height*ratio);
    if (surface.width !== w || surface.height !== h || !pixels) {
      surface.width = w;
      surface.height = h;
      pixels = ctx.createImageData(w,h);
      depth = new Float32Array(w*h);
    }
    const size = view.scale*ratio < 140 ? 512 : 2048;
    const mark = view.highlight > .3 ? view.track : null;
    if (board.image && (last!==mark || paint.width!==size)) {
      paint.width = paint.height = size;
      brush.drawImage(board.image,0,0,size,size);
      if (mark) {
        board.update(mark);
        brush.fillStyle="rgba(0,0,0,.29)";
        brush.fillRect(0,0,size,size);
        brush.drawImage(board.layer,0,0,size,size);
      }
      texture = new Uint32Array(brush.getImageData(0,0,size,size).data.buffer);
      last = mark;
    }
    const dst = new Uint32Array(pixels.data.buffer);
    dst.fill(0);
    depth.fill(-Infinity);
    for (let i=0; i<points.length; i++) {
      const [x,y,z] = view.transform(points[i],board.shift);
      const q = view.distance/(view.distance-z);
      screen[i][0] = (view.originX + x*q*view.scale)*ratio;
      screen[i][1] = (view.originY - (y-view.shift)*q*view.scale)*ratio;
      screen[i][2] = q;
    }
    for (let i=0; i<indices.length; i+=3) {
      const a=indices[i], b=indices[i+1], c=indices[i+2];
      const [ax,ay,az]=screen[a], [bx,by,bz]=screen[b], [cx,cy,cz]=screen[c];
      const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
      if (det>=0) continue;
      const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))), x1=Math.min(w,Math.ceil(Math.max(ax,bx,cx)));
      const y0=Math.max(0,Math.floor(Math.min(ay,by,cy))), y1=Math.min(h,Math.ceil(Math.max(ay,by,cy)));
      const [nx,ny,nz] = view.rotateObject(normals[a]);
      const light=.5+.68*Math.max(0,-.43*nx+.78*ny+.55*nz)+.27*Math.max(0,.84*nx+.38*ny-.35*nz);
      const [r,g,blue,metal]=materials[ids[a]];
      const spec=metal*110*Math.pow(Math.max(0,-.42*nx+.54*ny+.72*nz),9);
      const tone=v=>Math.min(255,light*v+spec)|0;
      const color=0xff000000|(tone(blue)<<16)|(tone(g)<<8)|tone(r);
      const du=(cy-ay)/det, dv=(ay-by)/det;
      for (let y=y0; y<y1; y++) {
        let u=((x0+.5-ax)*(cy-ay)-(y+.5-ay)*(cx-ax))/det;
        let v=((y+.5-ay)*(bx-ax)-(x0+.5-ax)*(by-ay))/det;
        for (let x=x0; x<x1; x++,u+=du,v+=dv) {
          if (u<0 || v<0 || u+v>1) continue;
          const slot=y*w+x, s=(1-u-v)*az, t=u*bz, d=v*cz, z=s+t+d;
          if (depth[slot]>=z) continue;
          depth[slot]=z;
          if (ids[a]<10) dst[slot]=color;
          else {
            const tx=(s*uv[a][0]+t*uv[b][0]+d*uv[c][0])*size/z;
            const ty=(s*uv[a][1]+t*uv[b][1]+d*uv[c][1])*size/z;
            dst[slot]=texture[(ty|0)*size+(tx|0)];
          }
        }
      }
    }
    ctx.putImageData(pixels,0,0);
    context.drawImage(surface,0,0,width,height);
  };
}
