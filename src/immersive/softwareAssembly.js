import { softwareBoard } from "../rms/softwareBoard.js";

// Without WebGL, sorting whole faces by their centres lets the decks hide
// the motors and shows the weights through the closed tray. Submit the body
// to the same depth pass as the shield, without changing its mesh or UVs.
export function softwareAssembly(parts, board) {
  const mesh = {
    ...board,
    points: board?.points.slice() ?? [],
    normals: board?.normals.slice() ?? [],
    ids: board?.ids.slice() ?? [],
    indices: Array.from(board?.indices ?? []),
    materials: { ...board?.materials },
  };
  // The board reserves nonnegative IDs, including its two textured faces.
  const palette = new Map();
  for (const { faces, shift, drop } of parts) {
    for (const { points, normal, material, reverse } of faces) {
      if (!palette.has(material)) {
        const id = -1 - palette.size;
        palette.set(material, id);
        mesh.materials[id] = [...material.color, material.metal || 0];
      }
      const first = mesh.points.length;
      for (const point of points) {
        mesh.points.push({ point, shift, drop });
        mesh.normals.push(normal);
        mesh.ids.push(palette.get(material));
      }
      // The software rasterizer culls back faces by triangle winding.
      for (let i=1; i<points.length-1; i++) {
        const j = first+i;
        mesh.indices.push(first, reverse ? j+1 : j, reverse ? j : j+1);
      }
    }
  }

  const render = (board?.software ?? softwareBoard)(mesh);
  return (context,view,width,height,ratio) => {
    const transform = (vertex,offset) => vertex.point
      ? view.transform(vertex.point,vertex.shift,vertex.drop)
      : view.transform(vertex,offset);
    render(context,{...view,transform},width,height,ratio);
  };
}
