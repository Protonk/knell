// Face order +Z,+X,-Z,-X,+Y,-Y. Each row gives signed coordinate
// axes (normal, east, north). 1,2,3 denote X,Y,Z respectively.
const faces = [
  [ 3,  1,  2],
  [ 1, -3,  2],
  [-3, -1,  2],
  [-1,  3,  2],
  [ 2,  1, -3],
  [-2,  1,  3],
];
const dot = (p, axis) => Math.sign(axis) * p[Math.abs(axis) - 1];
const dx = [1, 0, -1, 0], dy = [0, 1, 0, -1];

function point(f, x, y, side) {
  const [n, u, v] = faces[f];
  const p = [];
  p[Math.abs(n) - 1] = Math.sign(n) * side;
  p[Math.abs(u) - 1] = Math.sign(u) * (2*x + 1 - side);
  p[Math.abs(v) - 1] = Math.sign(v) * (2*y + 1 - side);
  return p;
}

export function centre(i, side) {
  const p = point(Math.floor(i / side**2), i % side, Math.floor(i / side) % side, side);
  const norm = Math.hypot(...p);
  return p.map(c => c / norm);
}

export function cell(p, side) {
  // Break equal components in Z, X, Y order. The high edge belongs
  // to the last row or column when the ray lands on a face boundary.
  const [x, y, z] = p;
  const radius = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
  const f = Math.abs(z) === radius ? (z > 0 ? 0 : 2)
    : Math.abs(x) === radius ? (x > 0 ? 1 : 3) : (y > 0 ? 4 : 5);
  const index = axis => Math.min(side - 1, Math.floor((dot(p, axis) / radius + 1) * side / 2));
  return f * side**2 + index(faces[f][2]) * side + index(faces[f][1]);
}

function graph(kind, width, height) {
  for (const n of [width, height]) {
    if (!Number.isSafeInteger(n) || n < 1) throw RangeError("Positive integral dimensions required");
  }
  const M = width * height * (kind === "sphere" ? 6 : 1);
  const next = new Int32Array(4*M), back = new Uint8Array(4*M);
  return { kind, width, height, side: width, M, next, back };
}

export function slab(width, height = width) {
  const g = graph("slab", width, height);
  for (let i = 0; i < g.M; ++i) {
    const x = i % width, y = Math.floor(i / width);
    for (let d = 0; d < 4; ++d) {
      g.next[4*i+d] = (x + dx[d] + width) % width + (y + dy[d] + height) % height * width;
      g.back[4*i+d] = (d+2) % 4;
    }
  }
  return g;
}

export function sphere(side = 40) {
  const g = graph("sphere", side, side);
  const { M, next, back } = g;
  for (let i = 0; i < M; ++i) {
    const f = Math.floor(i / side**2);
    const x = i % side, y = Math.floor(i / side) % side;
    for (let d = 0; d < 4; ++d) {
      const u = x + dx[d], v = y + dy[d];
      next[4*i+d] = u < 0 || u >= side || v < 0 || v >= side
        ? cell(point(f, u, v, side), side)
        : i + dx[d] + side * dy[d];
    }
  }
  for (let k = 0; k < 4*M; ++k) {
    const j = next[k];
    let reverse = 0;
    while (reverse < 4 && next[4*j+reverse] !== Math.floor(k / 4)) reverse++;
    if (reverse === 4) throw Error("Missing return port");
    back[k] = reverse;
  }
  return g;
}
