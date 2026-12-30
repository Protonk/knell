// Replay the material behind a browser receipt with the traversal reversed.
// No camera, frame count or DOM participates in the reference computation.
import assert from "node:assert/strict";
import { cell, sphere } from "../site/star/shell.mjs";
import {
  copy,
  erg,
  inspect,
  prepare,
  punch,
  step,
} from "../site/star/current.mjs";
import {
  advance,
  begin,
  circuitSize,
  depth,
  opening,
  reading,
  strike,
} from "../site/star/exposure.mjs";

const args = typeof Deno === "undefined" ? process.argv.slice(2) : Deno.args;
const value = (key) =>
  args.includes(key) ? args[args.indexOf(key) + 1] : undefined;
const recordArg = value("--record");
const receipt = recordArg ? JSON.parse(recordArg) : null;
const reverseArg = value("--reverse");
const parsedReverse = reverseArg === undefined
  ? []
  : reverseArg.split(",").map((site) => {
    assert(/^(0|[1-9]\d*)$/.test(site), "--reverse needs integer site indices");
    return Number(site);
  });
const reverseInlets = receipt?.contact?.reverseInlets ?? parsedReverse;
assert(
  reverseInlets.every(Number.isSafeInteger) &&
    reverseInlets.every((site, i) =>
      site >= 0 && site < 9600 &&
      (!i || reverseInlets[i - 1] < site)
    ),
  "--reverse must list unique ascending site indices",
);
const model = receipt?.contact?.model ??
  (receipt ? "legacy" : value("--model") ?? "A");
const options = { model, ...(reverseInlets.length ? { reverseInlets } : {}) };
const graph = sphere();
const site = receipt?.site ??
  Number(value("--site") ?? cell([0, 0, 1], graph.side));
const at = receipt?.contact.at ?? Number(value("--at") ?? opening);
const after = Number(value("--after") ?? circuitSize);
assert(Number.isSafeInteger(at) && at >= opening);
assert(Number.isSafeInteger(site) && site >= 0 && site < graph.M);
assert(
  Number.isSafeInteger(after) && after >= depth &&
    Number.isSafeInteger(at + after),
);

function match(view, state, contacts) {
  for (let i = depth; i < contacts; i++) step(state, true);
  const light = new Float64Array(state.light.length);
  const start = state.escaped;
  for (let i = 0; i < depth; i++) {
    step(state, true);
    for (let j = 0; j < light.length; j++) light[j] += state.light[j];
  }
  assert.equal(light.reduce((a, b) => a + b), state.escaped - start);
  const totals = inspect(state);
  assert.equal(totals.incoming, totals.total);
  assert.deepEqual(view.state, state);
  assert.deepEqual(view.light, light);
}

const run = advance(begin(graph, options), at - opening);
const dark = prepare(graph, options);
match(run.live, dark, at);

const record = strike(run, site);
match(run.control, copy(dark), depth);
match(run.live, punch(copy(dark), site), depth);
assert.equal(
  record.after.live.totals.total - record.after.control.totals.total,
  erg,
);
assert.equal(record.after.at, at + depth);
assert.throws(() => strike(run, site));
// Test an equal horizon from the strike on both branches. The display
// charges its first four exchanges even if the view is held still.
advance(run, after - depth);
match(run.control, copy(dark), after);
match(run.live, punch(dark, site), after);
const frame = reading(run);
const { live: trial, control: baseline, fracture } = frame;
for (const { totals } of [trial, baseline]) {
  assert.equal(totals.total, totals.incoming);
  assert.equal(totals.mass, record.before.totals.mass);
}
assert.equal(frame.at, at + after);
assert.equal(baseline.totals.broken, 0);
assert.equal(trial.totals.broken, fracture.failures);
assert.equal(
  fracture.released,
  trial.totals.released - baseline.totals.released,
);
assert.equal(trial.totals.total - baseline.totals.total, erg);
if (receipt && !receipt.contact?.model) {
  assert.equal(cell(receipt.point, graph.side), site);
  const totals = (x) =>
    Object.fromEntries([
      "mass",
      "total",
      "incoming",
      "escaped",
      "returned",
      "emitted",
      "received",
      "broken",
      "stored",
      "heat",
      "moving",
      "radiation",
    ].map((key) => [key, x[key]]));
  const patch = (x) =>
    Object.fromEntries([
      "site",
      "broken",
      "load",
      "heat",
      "light",
      "ocean",
      "crust",
      "gas",
    ].map((key) => [key, x[key]]));
  const sample = (x) => ({
    totals: totals(x.totals),
    bands: x.bands,
    patch: x.patch ? patch(x.patch) : null,
  });
  const fracture = (x) =>
    Object.fromEntries([
      "failures",
      "released",
      "impulse",
      "red",
      "sameFlow",
      "status",
    ].map((key) => [key, x[key]]));
  const frame = (x) => ({
    side: x.side,
    at: x.at,
    exposure: x.exposure,
    live: sample(x.live),
    control: sample(x.control),
    fracture: x.fracture ? fracture(x.fracture) : undefined,
    changed: x.changed,
  });
  assert.deepEqual({
    point: receipt.point,
    site: record.site,
    contact: { side: record.contact.side, at: record.contact.at },
    before: sample(record.before),
    after: frame(record.after),
  }, receipt);
} else if (receipt) {
  const { point, ...observed } = receipt;
  assert.equal(cell(point, graph.side), site);
  assert.deepEqual(record, observed);
}
console.log(JSON.stringify({ record, after, frame }, null, 2));
