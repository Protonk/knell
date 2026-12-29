// Run without an engine, browser or clock.
import assert from "node:assert/strict";
import { sphere, slab, cell, centre } from "../site/star/shell.mjs";
import { plate } from "../site/star/glass.mjs";
import { drag, home, pick, project } from "../site/star/orbit.mjs";

function topology({ kind, M, next, back }) {
  const seen = new Uint8Array(4*M);
  let corners = 0, faces = 0;
  for (let k = 0; k < 4*M; k++) {
    const inverse = 4*next[k] + back[k];
    assert.equal(4*next[inverse] + back[inverse], k);
    if (seen[k]) continue;
    // Turn one port past the return port at every arrival.
    let j = k, length = 0;
    do {
      assert.equal(seen[j], 0);
      seen[j] = 1;
      j = 4*next[j] + (back[j]+1)%4;
      ++length;
    } while (j !== k);
    if (length === 3) corners++;
    else assert.equal(length, 4);
    faces++;
  }
  assert.equal(corners, kind === "sphere" ? 8 : 0);
  assert.equal(M - 2*M + faces, kind === "sphere" ? 2 : 0);
}

function optical(g) {
  const { side: s, M, next } = g;
  const light = new Float64Array(3*M);
  const data = plate(g, light);
  assert(data.every(x => x === 0));
  for (let k = 0; k < light.length; k++) light[k] = 11 + k%3;
  plate(g, light, data);
  assert(data.every((x, k) => x === 11 + k%3));

  // Index each band uniquely. Check every tap including all edge
  // continuations and the shared three-sided corner averages.
  for (let k = 0; k < light.length; k++) light[k] = k;
  plate(g, light, data);
  const w = s+2, shifts = [1,w,-1,-w];
  for (let i = 0; i < M; i++) {
    const x = i%s, y = Math.floor(i/s)%s;
    const at = Math.floor(i/(s*s))*w*w + (y+1)*w + x+1;
    const sample = (offset, site) => {
      for (let b = 0; b < 3; b++) assert.equal(data[3*(at+offset)+b], 3*site+b);
    };
    sample(0, i);
    for (let d = 0; d < 4; d++) sample(shifts[d], next[4*i+d]);
    for (const a of [0,2]) for (const b of [1,3]) {
      if (x !== (a ? 0 : s-1) || y !== (b === 1 ? s-1 : 0)) continue;
      const sum = i + next[4*i+a] + next[4*i+b];
      assert.equal(data[3*(at+shifts[a]+shifts[b])], sum);
    }
  }
}

let hits = 0;
const cameras = [home(), drag(home(), [1,0], [0,1]), drag(home(), [0,-1], [0,0])];
for (const side of [1,2,3,8,24,40,48,64]) {
  const g = sphere(side);
  assert.equal(g.M, 6*side*side);
  topology(g);
  optical(g);
  for (let i = 0; i < g.M; i++) {
    assert.equal(new Set(g.next.subarray(4*i,4*i+4)).size, 4);
    const point = centre(i, side);
    assert.equal(cell(point, side), i);
    for (const camera of cameras) {
      const angle = i * Math.PI/96;
      const { u, v, visible } = project(point, camera, angle);
      if (!visible) continue;
      assert.equal(cell(pick(u,v,camera,angle,1).point, side), i);
      hits++;
    }
  }
}
assert.equal(cell([1,1,1], 8), 63);
assert.equal(cell([1,1,0], 8), 124);
for (const [w,h] of [[1,1],[2,3],[7,5],[40,40]]) {
  const g = slab(w,h);
  topology(g);
  assert.equal(g.next[2], w-1);
  assert.equal(g.next[3], (h-1)*w);
  assert.throws(() => plate(g, new Float64Array(3*g.M)), RangeError);
}
console.log("Shell and slab ports, camera samples, zero and uniform inputs,", hits, "visible centre picks passed.");
