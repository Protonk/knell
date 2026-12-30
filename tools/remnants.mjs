// Which details of two different pasts survive an integrated exposure?
import assert from "node:assert/strict";
import { square } from "../site/star/square.mjs";
import {
  inventory,
  moves,
  prepare,
  punch,
  supported,
} from "../site/star/specimen.mjs";
import { explore } from "../site/star/reach.mjs";

const { trials, fork } = square();
assert(fork);
const { model, approach, prefix, sky, away, rows } = fork;
const pair = trials.find((t) => t.model === model && t.approach === approach);
// At the same internal state the missing middle grain is decisive only
// if we also know the surroundings. Both continuations have spent one erg.
const late = pair.hit.paths.find((p) => p.label === "Late arrival");
const solo = trials[0].hit.paths.find((p) => p.loss).steps.at(-1);
const gap = late.steps[3];
assert.deepEqual({ ...gap.state, packet: null }, solo.state);
assert(!solo.restorable && !gap.supported && gap.restorable);
assert(late.steps.at(-1).supported);
assert.equal(moves(late.steps.at(-1).state).length, 0);
assert.deepEqual(late.steps.at(-1).state.teeth, [1, 2]);
console.log(
  "After escape, A alone has lost support. With a visitor en route it can recover.",
);
const examples = rows.map((r) => pair.hit.paths[r.pathIndex].steps);
assert.equal(prefix, 5);
assert.deepEqual(
  examples[0].slice(0, prefix + 1),
  examples[1].slice(0, prefix + 1),
);
assert.deepEqual(rows.map((r) => r.teeth), [[1, 2], [2, 1]]);
assert.deepEqual(rows.map((r) => r.verdict), ["possible", "never"]);
assert.deepEqual(sky, [384, 288, 0]);
assert.equal(away, 1);
const ends = examples.map((steps) => steps.at(-1).state);
assert.deepEqual({ ...ends[0], teeth: ends[1].teeth }, ends[1]);
const initial = punch(prepare({ model, approach }));
for (const [i, steps] of examples.entries()) {
  const flashes = [];
  assert.deepEqual(steps[0].state, initial);
  for (const [j, step] of steps.entries()) {
    if (!j) continue;
    const prev = steps[j - 1].state;
    const edge = moves(prev).find((e) => e.action === step.action);
    assert.deepEqual(step.state, edge.state);
    const q = step.state.sky[0] - prev.sky[0];
    if (q) flashes.push(q);
  }
  const end = ends[i];
  assert.deepEqual(end.sky, sky);
  assert.equal(end.away, away);
  assert.equal(inventory(end).energy, 768);
  assert.deepEqual(moves(end), []);
  const fresh = punch(structuredClone(end));
  const ctrl = explore(end, { moves, supported });
  const hit = explore(fresh, { moves, supported });
  assert.equal(ctrl.verdict, "never");
  assert.equal(ctrl.nodes.length, 1);
  assert.equal(hit.verdict, rows[i].verdict);
  for (const n of hit.nodes) {
    assert.equal(inventory(n.state).energy, 1024);
    assert.equal(inventory(n.state).grains, 4);
  }
  console.log(end.teeth, "red flashes", flashes, "fresh punch", hit.verdict);
}

// Check ALL histories including arbitrarily long excursions around cycles.
// Run two copies side by side. Either may make a silent move alone. Both
// must make the same next flash together. No shared physical clock is used.
const { nodes } = explore(initial, { moves, supported });
const same = (i, j) =>
  nodes[i].state.sky.every((q, k) => q === nodes[j].state.sky[k]);
const index = (s) =>
  nodes.findIndex((n) => JSON.stringify(n.state) === JSON.stringify(s));
const [left, right] = ends.map(index);
assert(left >= 0 && right >= 0 && same(left, right));
const code = (i, j) => i * nodes.length + j;
const seen = new Set([code(0, 0)]);
for (const id of seen) {
  const i = Math.floor(id / nodes.length), j = id % nodes.length;
  for (const a of nodes[i].edges) {
    if (same(a.to, j)) seen.add(code(a.to, j));
    else {for (const b of nodes[j].edges) {
        if (same(a.to, b.to)) seen.add(code(a.to, b.to));
      }}
  }
  for (const b of nodes[j].edges) if (same(i, b.to)) seen.add(code(i, b.to));
}
assert(!seen.has(code(left, right)));
assert.equal(seen.size, 3767);
console.log(
  seen.size,
  "paired states with identical sequences of nonzero flashes. The two remnants never coincide here.",
);
