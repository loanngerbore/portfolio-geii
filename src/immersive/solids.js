const TAU = Math.PI * 2;

const materials = {
  sumoTyre: { color: [31, 30, 33], edge: .015 },
  sumoRim: { color: [39, 38, 42], edge: .02, metal: .077 },
  rimEdge: { color: [17, 16, 20], edge: .015, metal: .06 },
  recess: { color: [6, 6, 9], edge: 0 },
  glass: { color: [14, 23, 35], edge: .05, metal: .35 },
  scoop: { color: [53, 58, 69], edge: .05, metal: .11, grain: 3 },
  purple: { color: [110, 63, 149], edge: .04 },
  ply: { color: [181, 133, 76], edge: .055, grain: 1 },
  plyEdge: { color: [83, 47, 30], edge: .045 },
  bracket: { color: [132, 60, 67], edge: .04, metal: .065, grain: 2 },
  printedEdge: { color: [177, 80, 83], edge: .035 },
  weight: { color: [135, 142, 147], edge: .03, metal: .42 },
  trayInside: { color: [63, 29, 34], edge: 0 },
  red: { color: [179, 28, 27], edge: .05 },
  nylon: { color: [224, 217, 198], edge: .035 },
  seam: { color: [164, 151, 129], edge: .02 },
  ivory: { color: [252, 246, 222], edge: .04 },
  honey: { color: [223, 157, 56], edge: .02 },
  graphite: { color: [51, 65, 66], edge: 0.1 },
  carbon: { color: [30, 40, 42], edge: 0.11 },
  rubber: { color: [31, 40, 40], edge: 0.04 },
  tread: { color: [53, 65, 61], edge: 0.08 },
  aluminum: { color: [142, 165, 165], edge: 0.12, metal: 0.3 },
  polished: { color: [190, 202, 189], edge: 0.22, metal: 0.46 },
  titanium: { color: [89, 106, 105], edge: 0.12, metal: 0.32 },
  black: { color: [17, 26, 28], edge: 0.06 },
  pcb: { color: [47, 105, 78], edge: 0.16 },
  trace: { color: [125, 161, 98], edge: 0.02 },
  gold: { color: [189, 154, 87], edge: 0.08, metal: 0.36 },
  indicator: { color: [165, 190, 226], edge: 0.12 },
  amber: { color: [188, 130, 59], edge: 0.19 },
  blue: { color: [47, 87, 100], edge: 0.13, metal: 0.1 },
  shield: { color: [52, 89, 80], edge: 0.12 },
  optic: { color: [25, 55, 62], edge: 0.18, metal: 0.46 },
  copper: { color: [153, 85, 58], edge: 0.07 },
};

export function face(points, material, center) {
  const [a, b, c] = points;
  const u = b.map((coordinate, axis) => coordinate - a[axis]);
  const v = c.map((coordinate, axis) => coordinate - a[axis]);
  const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const length = Math.hypot(...normal);
  const inward = normal.reduce((value, coordinate, axis) => value + coordinate * (center[axis] - a[axis]), 0) > 0;
  return { points, reverse: inward, normal: normal.map((coordinate) => coordinate * (inward ? -1 : 1) / length), material: typeof material === "string" ? materials[material] : material };
}

export function solid(bottom, top, material, topMaterial = material) {
  const center = bottom[0].map((_, axis) =>
    [...bottom, ...top].reduce((sum, point) => sum + point[axis], 0) / (bottom.length * 2)
  );

  return [
    face(bottom, material, center),
    face(top, topMaterial, center),
    ...bottom.map((point, index) => {
      const next = (index + 1) % bottom.length;
      return face([point, bottom[next], top[next], top[index]], material, center);
    }),
  ];
}

function footprint(outline, y) {
  return outline.map(([x, z]) => [x, y, z]);
}

function prism(outline, bottom, top, material, topMaterial) {
  return solid(footprint(outline, bottom), footprint(outline, top), material, topMaterial);
}

export function box(x, y, z, width, height, depth, material, topMaterial) {
  const left = x - width / 2;
  const right = x + width / 2;
  const front = z + depth / 2;
  const back = z - depth / 2;
  return prism([[left, back], [right, back], [right, front], [left, front]], y - height / 2, y + height / 2, material, topMaterial);
}

export function cylinder(x, y, z, radius, length, axis, material, ends = material, sides = 16) {
  const ring = (offset) => Array.from({ length: sides }, (_, index) => {
    const theta = index / sides * TAU;
    const a = Math.cos(theta) * radius;
    const b = Math.sin(theta) * radius;
    if (axis === "x") return [x + offset, y + a, z + b];
    if (axis === "y") return [x + a, y + offset, z + b];
    return [x + a, y + b, z + offset];
  });

  return solid(ring(-length / 2), ring(length / 2), material, ends);
}
