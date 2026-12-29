import assert from "node:assert/strict";
import {
  apply,
  inspect,
  legal,
  n,
  prepare,
  punch,
  replay,
} from "../site/star/engine.mjs";

function toPrimed(options = {}) {
  let s = punch(prepare(options), 0);
  for (let i = 0; i < 8 && s.gate !== "primed"; i++) s = apply(s, replay(s));
  assert.equal(s.gate, "primed");
  return s;
}
function resolve(s, first) {
  assert(legal(s).includes(first));
  s = apply(s, first);
  let slips = 0;
  for (let i = 0; i < 3 * n + 8 && (slips < n || s.phase !== "receive"); i++) {
    const choices = legal(s);
    assert.equal(choices.length, 1, "expected a unique continuation after the fork");
    const action = choices[0];
    s = apply(s, action);
    if (action === "slip") slips++;
  }
  assert.equal(slips, n);
  assert.equal(s.phase, "receive");
  return s;
}
const compact = (s, action) => ({
  action,
  outcome: inspect(s),
  bond: s.bond,
  gate: s.gate,
  beam: s.beam,
  heat: s.heat.flatMap((v, i) => v ? [[i, v]] : []),
});
const base = toPrimed(), noShutter = toPrimed({ shutter: false });
const noAlignment = toPrimed({ aligned: false });
const neither = toPrimed({ aligned: false, shutter: false });
const drop = (s, key) =>
  Object.fromEntries(Object.entries(s).filter(([k]) => k !== key));
assert.deepEqual(drop(base, "shutter"), drop(noShutter, "shutter"));
assert.deepEqual(legal(base), ["bridge", "close"]);
assert.deepEqual(legal(noShutter), ["bridge"]);
assert.deepEqual(drop(base, "aligned"), drop(noAlignment, "aligned"));
assert.deepEqual(legal(noAlignment), ["close"]);
assert.deepEqual(legal(neither), []);
const witnesses = [
  compact(resolve(base, "bridge"), "aligned: bridge"),
  compact(resolve(base, "close"), "aligned: close"),
  compact(resolve(noAlignment, "close"), "unaligned: close"),
  compact(resolve(noShutter, "bridge"), "shutterless: bridge"),
];
assert.deepEqual(witnesses.map((w) => w.outcome.quake), [
  true,
  false,
  false,
  true,
]);
assert(witnesses.every((w) => w.outcome.total === 17));
console.log(
  JSON.stringify(
    {
      primed: {
        base: legal(base),
        noShutter: legal(noShutter),
        noAlignment: legal(noAlignment),
        neither: legal(neither),
      },
      witnesses,
      refusal:
        "unaligned + shutterless has no legal continuation, hence no return",
      scope:
        "gate alternatives exhausted at primed state; unique legal continuations thereafter for one 48-slip circuit",
    },
    null,
    2,
  ),
);
