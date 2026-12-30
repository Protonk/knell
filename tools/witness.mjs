import assert from "node:assert/strict";
import { slab, sphere } from "../site/star/shell.mjs";
import {
  copy,
  inspect,
  prepare,
  punch,
  scatter,
  step,
  trace,
} from "../site/star/current.mjs";
import { begin, opening } from "../site/star/exposure.mjs";

function flatRun(options = {}, reverse = false) {
  const s = prepare(slab(8, 4), {
    model: "legacy",
    wind: 0,
    jet: 8,
    ...options,
  });
  const total = inspect(s).total, frames = [];
  for (let k = 1; k <= 12; k++) {
    step(s, reverse);
    assert.equal(inspect(s).total, total);
    frames.push(
      Array.from({ length: s.graph.M }, (_, i) => trace(s, i).light)
        .map((light, cell) => ({ cell, light })).filter((x) =>
          x.light.some((v) => v)
        ),
    );
  }
  return { s, frames, total };
}
function blueSources(s, target) {
  const { graph: g } = s,
    M = g.M,
    crust = 6 * (target + M),
    gas = 6 * (target + 2 * M);
  const dirs = [
    s.fluid[crust],
    s.fluid[crust + 1],
    s.fluid[crust + 2],
    s.fluid[crust + 3],
  ];
  const axis = s.axis ^ s.broken[target],
    cap = s.blocked === target ? 0 : s.broken[target] ? 6 : 1;
  let vent = 0, jet = 0;
  for (let d = 0; d < 4; d++) {
    const a = dirs[d];
    if ((d & 1) === axis) {
      const spill = Math.max(0, a - 1), q = Math.min(spill, cap);
      jet += q;
      vent += q;
    } else vent += Math.min(a, cap);
  }
  const debit = Math.min(s.reserve[target], vent * 16),
    local = Math.min(jet * 16, debit),
    carries = [];
  for (let j = 0; j < M; j++) {
    const k = 6 * (j + 2 * M),
      lateral = s.fluid[k] + s.fluid[k + 1] + s.fluid[k + 2] + s.fluid[k + 3],
      rise = s.fluid[k + 4];
    const p = s.beam[3 * j + 2];
    if (!p || !s.air || lateral + rise === 0) continue;
    const carry = scatter(p).carry, d = lateral ? 2 : 1;
    if (carry && g.next[4 * j + d] === target) {
      carries.push({ from: j, blue: carry });
    }
  }
  return {
    local,
    carries,
    beam: local + carries.reduce((a, x) => a + x.blue, 0),
    targetGas: [
      s.fluid[gas],
      s.fluid[gas + 1],
      s.fluid[gas + 2],
      s.fluid[gas + 3],
      s.fluid[gas + 4],
    ],
  };
}
function sphereSample(blocked = -1, target = 980) {
  let prior;
  const g = sphere(),
    s = prepare(g, { model: "legacy", blocked }),
    total = inspect(s).total,
    samples = [];
  for (let t = 1; t <= opening; t++) {
    const source = t >= 124 ? blueSources(s, target) : null,
      input = s.beam[3 * target + 2];
    step(s);
    if (source) assert.equal(s.beam[3 * target + 2], source.beam);
    assert.equal(inspect(s).total, total);
    if (t >= 125) {
      const gas = source.targetGas.reduce((a, b) => a + b, 0),
        output = trace(s, target).light[2];
      const expected = gas ? scatter(input).escape : input;
      assert.equal(output, expected);
      assert.equal(prior.beam, input);
      samples.push({
        contact: t,
        inputBlue: input,
        gasBefore: gas,
        localBlue: prior.local,
        carries: prior.carries,
        sourceBlue: prior.beam,
        outputBlue: output,
      });
    }
    prior = source;
  }
  return { samples, total: inspect(s).total, expectedTotal: total };
}
const flat = flatRun(),
  plug = flatRun({ blocked: 2 }),
  axis = flatRun({ axis: 1 }),
  airOff = flatRun({ air: false }),
  reverse = flatRun({}, true);
assert.deepEqual(flat.frames[4].find((x) => x.cell === 2).light, [0, 0, 2]);
assert.equal(plug.frames[5].find((x) => x.cell === 3).light[2], 2);
assert(!plug.frames[4].some((x) => x.cell === 2));
assert(axis.frames.every((f) => !f.some((x) => x.light[2])));
assert(airOff.frames.some((f) => f.some((x) => x.light[2] === 16)));
assert.deepEqual(flat.s.fluid, reverse.s.fluid);
const open980 = sphereSample(-1), sealed980 = sphereSample(980);
const openExposure = [30, 9, 2, 2], sealedExposure = [11, 48, 2, 0];
assert.deepEqual(open980.samples.map((x) => x.outputBlue), openExposure);
assert.deepEqual(sealed980.samples.map((x) => x.outputBlue), sealedExposure);
assert.equal(open980.samples.reduce((a, x) => a + x.outputBlue, 0), 43);
assert.equal(sealed980.samples.reduce((a, x) => a + x.outputBlue, 0), 61);
const g = sphere(),
  initial = begin(g, { model: "legacy" }),
  before = copy(initial.live.state),
  hit = copy(before),
  control = copy(before);
punch(hit, 4020);
for (let i = 0; i < 4; i++) {
  step(hit);
  step(control);
  assert.equal(inspect(hit).total, inspect(hit).incoming);
  assert.equal(inspect(control).total, inspect(control).incoming);
}
const quietHit = copy(before), quietControl = copy(before);
punch(quietHit, 820);
for (let i = 0; i < 4; i++) {
  step(quietHit);
  step(quietControl);
  for (const t of [quietHit, quietControl]) {
    assert.equal(inspect(t).total, t.incoming);
  }
}
assert.equal(trace(hit, 4020).broken, 1);
assert.equal(trace(control, 4020).broken, 0);
assert.equal(trace(quietHit, 820).broken, 0);
assert.equal(trace(quietControl, 820).broken, 0);
for (const row of sealed980.samples) assert.equal(row.localBlue, 0);
const one = [sphereSample(-1, 1), sphereSample(1, 1)];
assert.deepEqual(one.map((r) => r.samples.map((x) => x.outputBlue)), [[
  0,
  0,
  0,
  2,
], [0, 0, 0, 0]]);
const s = prepare(g, { model: "legacy" });
const clear = prepare(g, { model: "legacy", air: false });
for (let t = 1; t <= opening; t++) {
  step(s);
  step(clear);
  for (const state of [s, clear]) {
    assert.equal(inspect(state).total, state.incoming);
  }
  if (t === 126) {
    assert.deepEqual([...s.fluid.slice(6 * (g.M + 1), 6 * (g.M + 1) + 4)], [
      2,
      0,
      1,
      0,
    ]);
    assert.equal(s.reserve[1], 1048113);
  }
  if (t === 127) {
    assert.equal(s.reserve[1], 1048097);
    assert.equal(s.beam[5], 16);
    assert.equal(trace(s, 1).gas, 1);
  }
}
assert.equal(clear.light[5], 16);
assert.equal(one[0].samples[3].localBlue, 16);
assert.deepEqual(scatter(16), { reflect: 2, carry: 12, escape: 2 });
for (const state of [quietHit, quietControl]) {
  assert.equal(inspect(state).total, state.incoming);
}
for (const [label, r] of [["open", open980], ["sealed", sealed980]]) {
  console.log(
    label,
    "980 | departure | local | carried (source:quanta) | waiting | gas | escape",
  );
  for (const x of r.samples) {
    const carried = x.carries.map((c) => c.from + ":" + c.blue).join(", ") ||
      "none";
    console.log(
      [
        label,
        x.contact,
        x.localBlue,
        carried,
        x.inputBlue,
        x.gasBefore,
        x.outputBlue,
      ].join(" | "),
    );
  }
  console.log("Exposure", r.samples.reduce((a, b) => a + b.outputBlue, 0));
}
console.log(
  "Slab passed. Cell 1 open, sealed, clear",
  s.light[5],
  one[1].samples[3].outputBlue,
  clear.light[5],
);
console.log(
  "Broken at 4020,820 versus control",
  [hit, quietHit, control].map((s) => inspect(s).broken),
);
