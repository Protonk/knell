import assert from "node:assert/strict";
import { sphere } from "../site/star/shell.mjs";
import { copy, inspect } from "../site/star/current.mjs";
import { advance, begin, reading, strike } from "../site/star/exposure.mjs";

const graph = sphere(40);
const opened = Object.fromEntries(
  ["A", "B"].map((model) => [model, begin(graph, { model })]),
);
const [a, b] = ["A", "B"].map((model) => opened[model].live.state);
assert.deepEqual(opened.A.live.light, opened.B.live.light);
assert.equal(inspect(a).total, inspect(b).total);
assert.equal([...a.jig].filter(Boolean).length, 213);
assert.equal([...b.jig].filter(Boolean).length, 213);
assert.equal([...a.bound].reduce((x, y) => x + y), 28161);
assert.equal([...b.bound].reduce((x, y) => x + y), 28161);
assert.equal([...a.jig].filter((x, i) => x !== b.jig[i]).length, 213);
assert.notDeepEqual(a.seat, b.seat);
assert.deepEqual(
  { ...a, model: null, seat: null, jig: null },
  { ...b, model: null, seat: null, jig: null },
);

function fork(source, model = source.model) {
  const run = structuredClone(opened[model]);
  run.live.state = copy(source);
  run.live.state.model = model;
  run.control = null;
  run.at = 128;
  return run;
}
function outcome(source, site, model = source.model) {
  const run = fork(source, model);
  const record = strike(run, site);
  advance(run, 4);
  const frame = reading(run);
  return {
    record,
    status: frame.fracture.status,
    failures: frame.fracture.failures,
    released: frame.fracture.released,
    changed: frame.changed,
  };
}
function signature(result) {
  return [result.status, result.failures, result.released, result.changed];
}

// At the same opening, the response at 2928 follows the formed catches.
const native = [outcome(a, 2928), outcome(b, 2928)];
assert.deepEqual(native.map(signature), [["quiet", 0, 0, 2], [
  "quake, arrested",
  4,
  2048,
  32,
]]);
assert.deepEqual(native.map((x) => x.record.before.patch.crust), [3, 3]);

// The model string is a label. Renaming a fixed state changes no response.
assert.deepEqual(signature(outcome(a, 2928, "B")), signature(native[0]));
assert.deepEqual(signature(outcome(b, 2928, "A")), signature(native[1]));

// Hold the formed seats fixed while exchanging only the 213 waiting jig IDs.
const aWithBWaiters = copy(a);
aWithBWaiters.jig.set(b.jig);
const bWithAWaiters = copy(b);
bWithAWaiters.jig.set(a.jig);
assert.deepEqual(signature(outcome(aWithBWaiters, 2928)), signature(native[0]));
assert.deepEqual(signature(outcome(bWithAWaiters, 2928)), signature(native[1]));

// Hold the waiting jig IDs fixed while exchanging only the formed seat map.
const bWithASeats = copy(b);
bWithASeats.seat.set(a.seat);
const aWithBSeats = copy(a);
aWithBSeats.seat.set(b.seat);
assert.deepEqual(signature(outcome(bWithASeats, 2928)), signature(native[0]));
assert.deepEqual(signature(outcome(aWithBSeats, 2928)), signature(native[1]));

// A distinct site reverses the outcome. The two nearby controls stay quiet.
const reversed = [outcome(a, 1517), outcome(b, 1517)];
const quiet = [outcome(a, 980), outcome(b, 980)];
assert.deepEqual(reversed.map(signature).map((x) => x.slice(0, 3)), [
  ["quake, arrested", 1, 512],
  ["quiet", 0, 0],
]);
assert.deepEqual(quiet.map(signature).map((x) => x.slice(0, 3)), [
  ["quiet", 0, 0],
  ["quiet", 0, 0],
]);

// The old material remains the fixed control at the same opening.
const legacy = begin(graph, { model: "legacy" });
assert.equal(inspect(legacy.live.state).total, 10_115_481_600);
assert.equal(inspect(legacy.live.state).stored, 10_087_829_400);

console.log(JSON.stringify(
  {
    at: 128,
    site: 2928,
    waitingJigs: 213,
    native: native.map(signature),
    renamed: [
      signature(outcome(a, 2928, "B")),
      signature(outcome(b, 2928, "A")),
    ],
    exchangedWaitingJigs: [
      signature(outcome(aWithBWaiters, 2928)),
      signature(outcome(bWithAWaiters, 2928)),
    ],
    exchangedSeats: [
      signature(outcome(bWithASeats, 2928)),
      signature(outcome(aWithBSeats, 2928)),
    ],
    reversed1517: reversed.map(signature),
    quiet980: quiet.map(signature),
    legacy: inspect(legacy.live.state),
  },
  null,
  2,
));
