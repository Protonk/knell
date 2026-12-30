// Reverse a subset of the four inlets before any grain moves.
import assert from "node:assert/strict";
import { sphere } from "../site/star/shell.mjs";
import {
  copy,
  erg,
  inspect,
  prepare,
  punch,
  step,
  trace,
} from "../site/star/current.mjs";
import {
  begin,
  circuitSize,
  depth,
  opening,
  strike,
} from "../site/star/exposure.mjs";

const graph = sphere(40), site = 2928, ports = [site, 2968, 2967, 3008];
function budget(s) {
  const b = inspect(s);
  assert.equal(b.total, s.incoming);
  assert.equal(b.mass, s.mass);
  assert.equal(b.released, b.broken * 2 * erg);
  return b;
}

function run(inlets, reverse) {
  const s = prepare(graph, { reverseInlets: inlets });
  const window = Array.from(
    { length: depth },
    () => new Float64Array(3 * graph.M),
  );
  for (let t = 0; t < opening; t++) {
    step(s, reverse);
    window[t % depth].set(s.light);
  }
  const start = copy(s);
  const untouched = copy(s);
  punch(s, site);
  assert.equal(s.incoming, untouched.incoming + erg);
  const events = [], stops = [], difference = new Float64Array(3 * graph.M);
  const counts = [];
  for (let h = 1; h <= circuitSize; h++) {
    const pending = [];
    for (let i = 0; i < graph.M; i++) {
      if (s.broken[i]) continue;
      const parents = [];
      for (let d = 0; d < 4; d++) {
        if (s.shock[4 * i + d]) {
          assert.equal(s.shock[4 * i + d], erg / 4);
          parents.push(graph.next[4 * i + d]);
        }
      }
      if (!parents.length && !s.heat[i]) continue;
      pending.push({
        h,
        i,
        parents,
        pressure: trace(s, i).crust,
        left: s.seat[3 * i],
        bound: s.bound[i],
      });
    }
    step(s, reverse);
    step(untouched, reverse);
    for (const e of pending) {
      const lost = e.bound === 3 &&
        e.pressure + Math.abs(e.left) +
              Math.floor((e.h === 1 ? 1 : 0) + e.parents.length / 4) > 4;
      assert.equal(s.broken[e.i], Number(lost));
      (lost ? events : stops).push(e);
    }
    if (h > circuitSize - depth) {
      for (let j = 0; j < difference.length; j++) {
        difference[j] += s.light[j] - untouched.light[j];
      }
    }
    if ([1, 2, 3, 4, 8, 16, 32, circuitSize].includes(h)) {
      counts.push(budget(s).broken);
      assert.equal(counts.at(-1), events.length);
      assert.equal(budget(untouched).broken, 0);
    }
  }
  assert(!s.shock.some(Boolean));
  let changed = 0;
  for (let j = 0; j < difference.length; j += 3) {
    if (difference[j] || difference[j + 1] || difference[j + 2]) changed++;
  }
  return { start, s, untouched, events, stops, window, counts, changed };
}
for (
  const list of [[0, 0], [-1], [graph.M], [1.5], [NaN], null, "1", new Array(1)]
) {
  assert.throws(() => prepare(graph, { reverseInlets: list }), RangeError);
}
assert.throws(
  () => prepare(graph, { model: "legacy", reverseInlets: [1] }),
  RangeError,
);
const recipe = [2968, site];
const camera = begin(graph, { reverseInlets: recipe });
recipe.length = 0;
assert.deepEqual(strike(camera, site).contact.reverseInlets, [site, 2968]);
let reference;
console.log(
  "Flipped at launch | failures at 1,2,3,4,8,16,32,192 | changed cells at 192",
);
for (let mask = 0; mask < 16; mask++) {
  const inlets = ports.filter((_, d) => mask & (1 << d));
  const r = run(inlets, false);
  assert.deepEqual(r, run(inlets, true));
  const { start, window, untouched, events, counts, changed, stops } = r;
  reference ??= { start, window, untouched };
  assert.deepEqual(window, reference.window);
  assert.deepEqual(budget(start), budget(reference.start));
  for (
    const [state, original] of [[start, reference.start], [
      untouched,
      reference.untouched,
    ]]
  ) {
    const { seat, ...rest } = state;
    const expected = original.seat.slice();
    for (const i of inlets) {
      assert.equal(state.jig[i], 0);
      assert.equal(state.bound[i], 3);
      assert.notEqual(expected[3 * i], expected[3 * i + 1]);
      [expected[3 * i], expected[3 * i + 1]] = [
        expected[3 * i + 1],
        expected[3 * i],
      ];
    }
    assert.deepEqual(seat, expected);
    assert.deepEqual({ ...rest, seat: original.seat }, original);
  }
  console.log(inlets.join(",") || "none", "|", counts.join(","), "|", changed);
  if ([0, 1, 2, 3, 14, 15].includes(mask)) {
    assert.equal(
      events.length,
      ({ 0: 0, 1: 1, 2: 0, 3: 79, 14: 0, 15: 75 })[mask],
    );
    if (mask === 3 || mask === 15) {
      assert.deepEqual(
        events.slice(0, mask === 3 ? 3 : 4).map((e) => e.i),
        mask === 3 ? [site, 2968, 3008] : ports,
      );
      const gate = events.find((e) => e.i === 3048);
      assert.deepEqual(gate.parents, [3008]);
      assert.equal(gate.pressure, 4);
      assert.equal(gate.left, -1);
      console.log(
        "Final release depth",
        events.at(-1).h,
        "final held inputs",
        stops.filter((e) => e.h === events.at(-1).h + 1).map(
          (e) => [e.i, e.pressure, e.left],
        ),
      );
    }
  }
}
