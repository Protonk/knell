import assert from "node:assert/strict";

// Ordinary, wrapped rows and open top and bottom. Keep the full bit mask.
const sites = Array.from({ length: 12 }, (_, i) => i);
const east = i => i % 4 === 3 ? i - 3 : i + 1;
const bit = (s, i) => (s >> i) & 1;
function gates(s, i, wrap = true) {
  const west = i % 4 ? i - 1 : i + 3;
  return [west, east(i), i - 4, i + 4].filter(j =>
    j >= 0 && j < 12 && bit(s, j) && (wrap || Math.abs(i - j) !== 3));
}
function price(s) {
  let n = 0, bonds = 0;
  for (const i of sites) {
    n += bit(s, i);
    if (bit(s, i) === bit(s, east(i))) bonds += 12;
    if (i < 8) {
      if (bit(s, i) === bit(s, i + 4)) bonds += 12;
      if (bit(s, i) === bit(s, east(i) + 4)) bonds += 3;
    }
  }
  return bonds + n * (12 - n);
}
function path(s, moves) {
  const states = [s];
  for (const i of moves) {
    assert(gates(s, i).length > 0);
    s ^= 1 << i;
    states.push(s);
  }
  return states;
}
function shortest(start, target) {
  const seen = new Set([start]);
  const queue = [[start, []]];
  for (const [s, moves] of queue) {
    if (s === target) return moves;
    for (const i of sites) {
      const next = s ^ (1 << i);
      if (seen.has(next) || !gates(s, i).length) continue;
      seen.add(next);
      queue.push([next, [...moves, i]]);
    }
  }
  throw Error("No return");
}
const outward = path(90, [8, 11, 8]);
assert.deepEqual(outward, [90, 346, 2394, 2138]);
assert.deepEqual(gates(346, 11), [8]);
assert.deepEqual(gates(346, 11, false), []);
assert.deepEqual(gates(2138, 11), []);
assert.equal(price(90) - price(346), 12);
assert.equal(price(2138) - price(2394), -10);
const home = shortest(2138, 90);
assert.equal(home.length, 3);
assert.deepEqual(path(2138, [8, 11, 8]), outward.toReversed());
console.log("Strip", outward, "shortest home", home, path(2138, home));

// Swirl
function advance([a, b]) {
  if (a === b) return null;
  return a < b ? [a + b, b] : [a, a + b];
}
const join = ([a, b], [c, d]) => [a + c, b + d];
const x = advance([3, 5]), y = advance([5, 3]);
assert.deepEqual(x, [8, 5]);
assert.deepEqual(y, [5, 8]);
assert.deepEqual(advance(x), [8, 13]);
assert.deepEqual(advance(y), [13, 8]);
assert.equal(advance(join(x, y)), null);
assert.deepEqual(advance(join(x, y.toReversed())), [16, 26]);
assert.deepEqual(advance(join(advance(x), y)), [34, 21]);
assert.deepEqual(advance([2, 7]), [9, 7]);
console.log("Swirl", x, y, join(x, y), join(x, y.toReversed()));

// Direct similarities A→B→C→A, with A=0, B=1, C=i.
function carry([x, y], weak) {
  // 1 + (i-1)z, then i + (-1+i)(z-1)/2, then 1+iz.
  const u = 1 - x - y, v = x - y;
  const p = (1 - u - v) / 2, q = 1 + (u - 1 - v) / 2;
  const sign = weak ? -1 : 1;
  return [(1 - q) * sign || 0, p * sign || 0];
}
for (const weak of [false, true]) {
  assert.deepEqual(carry([0, 0], weak), [0, 0]);
  assert.deepEqual(carry([1, 0], weak), [weak ? -1 : 1, 0]);
  console.log("Return", carry([0, 0], weak), "mark", carry([1, 0], weak));
}
