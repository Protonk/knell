import assert from "node:assert/strict";
import { horizon, predict, square } from "../site/star/square.mjs";
import {
  inventory,
  moves,
  prepare,
  punch,
  supported,
} from "../site/star/specimen.mjs";
import { explore, openingCounts } from "../site/star/reach.mjs";

const bits = (i) => [0, 1, 2, 3].map((j) => (i >> j) & 1);
const tables = new Set();
for (let i = 0; i < 16; i++) {
  const [a, b, x, y] = bits(i);
  tables.add([a ^ x, a ^ y, b ^ x, b ^ y].join(""));
}
assert.equal(tables.size, 8);
for (let i = 0; i < 16; i++) {
  const [a0, a1, b0, b1] = bits(i);
  assert.equal(predict(a0, b0, b1) === a1, tables.has(bits(i).join("")));
}
const receipt = square();
const { trials, prediction, observed, residual, can, must, misses } = receipt;
assert.deepEqual(
  trials.map(
    (t) => [
      t.model,
      t.approach,
      t.hit.verdict,
      t.hit.nodes,
      t.hit.edges,
      t.control.nodes,
      t.excess,
    ],
  ),
  [
    ["A", "alone", "possible", 6, 5, 1, [1]],
    ["A", "contact", "possible", 185, 386, 18, [0, 1, 2]],
    ["B", "alone", "never", 4, 3, 1, [0]],
    ["B", "contact", "possible", 72, 140, 10, [0, 1, 2, 3]],
  ],
);
for (const t of [...trials, ...misses]) {
  // Selecting a different example path is harmless. Changing what the
  // material can do when we list the moves backwards would be fatal.
  for (const mode of ["hit", "control"]) {
    const s = prepare(t);
    const g = explore(mode === "hit" ? punch(s) : s, {
      moves: (state) => moves(state).reverse(),
      supported,
    });
    assert.equal(g.verdict, t[mode].verdict);
    assert.equal(g.nodes.length, t[mode].nodes);
    assert.deepEqual(openingCounts(g, horizon), t[mode].counts);
  }
  assert.deepEqual(t.control.counts, [0]);
  assert.equal(t.control.verdict, "never");
  assert.deepEqual(t.control.endings, ["quiet"]);
  assert(!t.control.cyclic);
  assert.equal(t.hit.cyclic, t.approach === "contact");
  assert.deepEqual(
    t.hit.endings,
    t.approach === "contact"
      ? ["changed after opening", "quiet", "repaired"]
      : t.model === "A"
      ? ["changed after opening", "repaired"]
      : ["quiet"],
  );
  if (t.approach === "miss") {
    const alone = trials.find((x) =>
      x.model === t.model && x.approach === "alone"
    );
    assert.deepEqual(t.excess, alone.excess);
    assert.equal(t.hit.verdict, alone.hit.verdict);
  }
}
assert.equal(prediction, null);
assert.equal(observed, null);
assert.deepEqual(residual, [-1, 0, 1, 2, 3, 4]);
assert.deepEqual(can, { bits: [1, 1, 0, 1], prediction: 0, observed: 1 });
assert.deepEqual(must, { bits: [0, 0, 0, 0], prediction: 0, observed: 0 });

const args = typeof Deno === "undefined" ? process.argv.slice(2) : Deno.args;
if (args[0] === "--record") {
  assert.equal(args.length, 2);
  assert.deepEqual(JSON.parse(args[1]), receipt);
  console.log("Browser and headless receipts agree");
} else if (args[0] === "--json") console.log(JSON.stringify(receipt));
else {
  assert.equal(args.length, 0);
  console.log(
    "Count through move",
    horizon,
    "or earlier rest. Verdicts use all reachable states.",
  );
  console.log(
    "Row   Approach   Run      States  Edges   Rest  Loop   Loss      Openings",
  );
  for (const t of [...trials, ...misses]) {
    for (const k of ["hit", "control"]) {
      const r = t[k];
      const fields = [
        t.model,
        t.approach,
        k,
        r.nodes,
        r.edges,
        r.resting,
        r.cyclic,
        r.verdict,
        r.counts,
      ];
      console.log(
        fields.map((x, i) => String(x).padEnd([6, 11, 9, 8, 8, 6, 7, 10, 0][i]))
          .join(""),
      );
    }
  }
  console.log("A encounter", { prediction, observed, residual });
  console.log("Retrospective", { can, must });
  console.log(
    "B encounter, one route to loss. Teeth, impulses, loose grains, escapes, energy, support, recovery",
  );
  for (
    const { action, state: s, supported, restorable } of trials[3].hit.paths
      .find((p) => p.loss).steps
  ) {
    console.log(
      (action ?? "one erg").padEnd(15),
      s.teeth.join(),
      s.pulse.join().padEnd(9),
      s.loose.join(),
      s.away,
      inventory(s).energy,
      supported,
      restorable,
    );
  }
}
