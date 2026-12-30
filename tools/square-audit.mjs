import assert from "node:assert/strict";
import {
  history,
  inventory,
  moves,
  prepare,
  punch,
  supported,
} from "../site/star/specimen.mjs";
import { circuit, explore, openingCounts } from "../site/star/reach.mjs";
import { predict, run, square } from "../site/star/square.mjs";

const H = 8;
const clone = structuredClone;
const key = (x) =>
  JSON.stringify(
    x,
    (_, v) =>
      v && typeof v === "object" && !Array.isArray(v)
        ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]]))
        : v,
  );
const local = ({ packet: _packet, ...s }) => s;
const mechanic = ({ packet: _packet, away: _away, sky: _sky, ...s }) => s;
const setDiff = (a, b) =>
  [...new Set(a.flatMap((x) => b.map((y) => x - y)))]
    .sort((x, y) => x - y);

function directCounts(initial, horizon) {
  let frontier = new Map([[key(initial), {
    state: initial,
    counts: new Set([0]),
  }]]);
  for (let t = 0; t < horizon; t++) {
    const next = new Map();
    for (const { state, counts } of frontier.values()) {
      const edges = moves(state);
      for (const e of edges.length ? edges : [{ state }]) {
        const k = key(e.state);
        if (!next.has(k)) next.set(k, { state: e.state, counts: new Set() });
        for (const n of counts) {
          next.get(k).counts.add(n + Number(Boolean(e.paid)));
        }
      }
    }
    frontier = next;
  }
  return [...new Set([...frontier.values()].flatMap((x) => [...x.counts]))]
    .sort((a, b) => a - b);
}

function auditGraph(initial) {
  const g = explore(initial, { moves, supported });
  assert.deepEqual(g.nodes[0].state, initial);
  const ids = new Set();
  g.nodes.forEach((n) => {
    assert(!ids.has(key(n.state)), "duplicate complete state");
    ids.add(key(n.state));
    const before = key(n.state), ms = moves(n.state);
    assert.equal(key(n.state), before, "moves mutated its input");
    assert.equal(new Set(ms.map((e) => e.action)).size, ms.length);
    assert.equal(n.edges.length, ms.length);
    for (const e of n.edges) {
      assert(e.to >= 0 && e.to < g.nodes.length);
      const m = ms.find((x) => x.action === e.action);
      assert(m, `illegal enumerated edge ${e.action}`);
      assert.deepEqual(g.nodes[e.to].state, m.state);
      assert.equal(e.paid, m.paid);
      assert.equal(e.released, m.released);
      assert.equal(e.opened, Boolean(e.paid));
      const a = inventory(n.state), b = inventory(m.state);
      assert.equal(a.energy, b.energy, `${e.action} energy`);
      assert.equal(a.grains, b.grains, `${e.action} grains`);
      assert(Number.isSafeInteger(e.paid) && e.paid >= 0);
      assert(Number.isSafeInteger(e.released) && e.released >= 0);
    }
  });

  const can = new Set(g.nodes.flatMap((n, i) => n.supported ? [i] : []));
  for (let changed = true; changed;) {
    changed = false;
    g.nodes.forEach((n, i) => {
      if (!can.has(i) && n.edges.some((e) => can.has(e.to))) {
        can.add(i);
        changed = true;
      }
    });
  }
  g.nodes.forEach((n, i) => assert.equal(n.restorable, can.has(i)));
  const bad = g.nodes.some((n) => !n.restorable);
  const forced = new Set(g.nodes.flatMap((n, i) => !n.restorable ? [i] : []));
  for (let changed = true; changed;) {
    changed = false;
    g.nodes.forEach((n, i) => {
      if (
        !forced.has(i) && n.edges.length &&
        n.edges.every((e) => forced.has(e.to))
      ) {
        forced.add(i);
        changed = true;
      }
    });
  }
  const verdict = forced.has(0) ? "forced" : bad ? "possible" : "never";
  assert.equal(g.verdict, verdict);
  assert.equal(
    g.bit,
    verdict === "possible" ? null : Number(verdict === "forced"),
  );

  for (const p of g.paths) {
    assert.deepEqual(p.steps[0].state, initial);
    assert.equal(p.steps[0].action, null);
    for (let i = 1; i < p.steps.length; i++) {
      const step = p.steps[i], prev = p.steps[i - 1];
      const m = moves(prev.state).find((e) => e.action === step.action);
      assert(m, `illegal path action ${step.action}`);
      assert.deepEqual(m.state, step.state);
    }
    assert.equal(p.loss, p.steps.some((s) => !s.restorable));
    if (p.loop !== null) {
      assert(p.loop < p.steps.length - 1);
      assert.deepEqual(p.steps[p.loop].state, p.steps.at(-1).state);
    }
  }
  if (g.verdict === "possible") {
    assert(g.paths.some((p) => p.loss));
    assert(g.paths.some((p) => !p.loss));
  }
  assert.deepEqual(openingCounts(g, H), directCounts(initial, H));
  const cycle = circuit(g);
  if (cycle) {
    assert.equal(cycle.steps[0].action, null);
    assert.deepEqual(cycle.steps[0].state, initial);
    assert(cycle.loop < cycle.steps.length - 1);
    assert.deepEqual(cycle.steps[cycle.loop].state, cycle.steps.at(-1).state);
    for (let i = 1; i < cycle.steps.length; i++) {
      const prev = cycle.steps[i - 1], step = cycle.steps[i];
      const edge = moves(prev.state).find((e) => e.action === step.action);
      assert(edge);
      assert.deepEqual(edge.state, step.state);
    }
  }
  return g;
}

function toy(initial, table, isSupported) {
  return explore(initial, {
    supported: isSupported,
    moves: (s) =>
      (table[s.id] ?? []).map((id) => ({
        action: `${s.id}->${id}`,
        state: { id },
        paid: id === "bad" ? 96 : 0,
        released: id === "bad" ? 96 : 0,
        opened: id === "bad",
      })),
  });
}
const loopExit = toy(
  { id: "root" },
  { root: ["loop", "bad"], loop: ["loop", "bad"], bad: [] },
  (s) => s.id !== "bad",
);
assert.equal(loopExit.verdict, "possible");
assert(loopExit.paths.some((p) => p.loss));
assert(loopExit.paths.some((p) => !p.loss && p.loop !== null));
const forcedToy = toy(
  { id: "root" },
  { root: ["bad", "bad2"], bad: [], bad2: [] },
  (s) => s.id === "root",
);
assert.equal(forcedToy.verdict, "forced");
assert.equal(forcedToy.bit, 1);
const repairToy = toy(
  { id: "root" },
  { root: ["open"], open: ["seated"], seated: [] },
  (s) => s.id !== "open",
);
assert.equal(repairToy.verdict, "never");
assert.equal(repairToy.nodes[1].supported, false);
assert.equal(repairToy.nodes[1].restorable, true);
const capped = explore({ id: "root" }, {
  limit: 1,
  supported: () => true,
  moves: () => [{ action: "leave", state: { id: "next" } }],
});
assert.deepEqual(capped, { verdict: "open", bit: null, paths: [], nodes: [] });

const starts = new Map();
for (const model of ["A", "B"]) {
  for (const approach of ["alone", "contact", "miss"]) {
    const hist = history({ model, approach });
    const base = inventory(hist[0].state);
    for (const x of hist.slice(0, -1)) {
      const book = inventory(x.state);
      assert.equal(book.energy, base.energy, "loading history changed energy");
      assert.equal(book.grains, base.grains, "loading history changed grains");
    }
    const beforeLoad = hist.at(-2).state;
    const afterLoad = hist.at(-1).state;
    const expectedLoad = clone(beforeLoad);
    expectedLoad.load = 1;
    assert.equal(inventory(afterLoad).energy, inventory(beforeLoad).energy);
    assert.equal(inventory(afterLoad).grains, inventory(beforeLoad).grains);
    assert.deepEqual(afterLoad, expectedLoad);
    const s = prepare({ model, approach });
    assert.deepEqual(s, hist.at(-1).state);
    assert.equal(s.load, 1);
    assert(supported(s));
    starts.set(`${model}/${approach}`, s);
  }
}
for (const approach of ["alone", "contact", "miss"]) {
  const a = starts.get(`A/${approach}`), b = starts.get(`B/${approach}`);
  assert.notDeepEqual(a.teeth, b.teeth);
  assert.deepEqual({ ...a, teeth: null }, { ...b, teeth: null });
  assert.deepEqual(inventory(a), inventory(b));
  assert.deepEqual(a.sky, b.sky);
}
assert.deepEqual(starts.get("A/alone").teeth, [1, 2]);
assert.deepEqual(starts.get("B/alone").teeth, [2, 1]);

function hitAndControl(model, approach) {
  const control = clone(starts.get(`${model}/${approach}`));
  const hit = clone(control), before = clone(hit), old = inventory(hit);
  punch(hit);
  assert.equal(inventory(hit).energy - old.energy, 256);
  assert.equal(inventory(hit).grains, old.grains);
  before.pulse[0] += 256;
  assert.deepEqual(hit, before, "punch changed more than the one-erg pulse");
  return { hit, control };
}

function prefixes(model, approach, struck) {
  const solo = clone(starts.get(`${model}/alone`));
  const withPacket = clone(starts.get(`${model}/${approach}`));
  if (struck) {
    punch(solo);
    punch(withPacket);
  }
  const todo = [[solo, withPacket]], seen = new Set();
  let contacts = 0, misses = 0;
  while (todo.length) {
    const [a, b] = todo.pop(), k = `${key(a)}|${key(b)}`;
    if (seen.has(k)) continue;
    seen.add(k);
    if (b.packet) {
      assert.deepEqual(local(a), local(b), "star changed before contact");
    } else {assert.deepEqual(
        mechanic(a),
        mechanic(b),
        "miss changed support mechanics",
      );}
    const am = moves(a), bm = moves(b);
    const localA = am.map((e) => e.action).filter((x) =>
      !["approach", "contact", "miss"].includes(x)
    ).sort();
    const localB = bm.map((e) => e.action).filter((x) =>
      !["approach", "contact", "miss"].includes(x)
    ).sort();
    assert.deepEqual(localA, localB, "local action sets differ before contact");
    for (const e of bm) {
      if (e.action === "approach") {
        todo.push([a, e.state]);
      } else if (e.action === "contact") {
        contacts++;
        assert.equal(e.state.packet, null);
        assert.equal(e.state.pulse[0], b.pulse[0] + 128);
        assert.equal(e.state.loose[0], b.loose[0] + 1);
        assert.equal(inventory(e.state).energy, inventory(b).energy);
        assert.equal(inventory(e.state).grains, inventory(b).grains);
        assert.equal(inventory(e.state).outside, inventory(b).outside);
      } else if (e.action === "miss") {
        misses++;
        assert.deepEqual(mechanic(a), mechanic(e.state));
        assert.equal(e.state.away, b.away + b.packet.grains);
        assert.equal(e.state.sky[2], b.sky[2] + b.packet.energy);
        assert.equal(inventory(e.state).energy, inventory(b).energy);
        assert.equal(inventory(e.state).grains, inventory(b).grains);
        assert.equal(inventory(e.state).outside - inventory(b).outside, 224);
        todo.push([a, e.state]);
      } else {
        const mate = am.find((x) => x.action === e.action);
        assert(mate, `local action ${e.action} absent in alone prefix`);
        if (e.state.packet) assert.deepEqual(local(mate.state), local(e.state));
        else assert.deepEqual(mechanic(mate.state), mechanic(e.state));
        todo.push([mate.state, e.state]);
      }
    }
  }
  if (approach === "contact") assert(contacts > 0);
  if (approach === "miss") assert(misses > 0);
  return { states: seen.size, contacts, misses };
}

const audited = [];
for (const model of ["A", "B"]) {
  for (const approach of ["alone", "contact", "miss"]) {
    const { hit, control } = hitAndControl(model, approach);
    const hitGraph = auditGraph(hit), controlGraph = auditGraph(control);
    for (
      const [actual, expected] of [
        [run(model, approach, true), hitGraph],
        [run(model, approach, false), controlGraph],
      ]
    ) {
      assert.equal(actual.verdict, expected.verdict);
      assert.equal(actual.bit, expected.bit);
      assert.equal(actual.nodes, expected.nodes.length);
      assert.equal(
        actual.edges,
        expected.nodes.reduce((n, x) => n + x.edges.length, 0),
      );
      assert.deepEqual(actual.counts, openingCounts(expected, H));
    }
    audited.push({
      model,
      approach,
      hit: [hitGraph.verdict, openingCounts(hitGraph, H)],
      control: [controlGraph.verdict, openingCounts(controlGraph, H)],
      nodes: hitGraph.nodes.length,
      edges: hitGraph.nodes.reduce((n, x) => n + x.edges.length, 0),
      reSeats: hitGraph.nodes.reduce(
        (n, x) =>
          n + x.edges.filter((e) => e.action.startsWith("seat ")).length,
        0,
      ),
      cycle: Boolean(circuit(hitGraph)),
    });
  }
}

// A paid opening is not the same as irreversible loss. From the actual
// A-alone opened-middle state, seating restores support; escape cannot.
const aHit = auditGraph(hitAndControl("A", "alone").hit);
const opened = aHit.nodes.flatMap((n, i) =>
  n.edges
    .filter((e) => e.action === "open middle")
    .map((e) => ({ from: i, edge: e, state: aHit.nodes[e.to] }))
)[0];
assert(opened && opened.edge.opened);
assert.equal(opened.edge.paid, 96);
assert.equal(opened.edge.released, 0);
assert.equal(opened.state.supported, false);
assert.equal(opened.state.restorable, true);
const seat = opened.state.edges.find((e) => e.action === "seat middle");
const escape = opened.state.edges.find((e) => e.action === "escape middle");
assert(seat && escape);
assert.equal(seat.released, 96);
assert.equal(aHit.nodes[seat.to].supported, true);
assert.equal(aHit.nodes[escape.to].supported, false);
assert.equal(aHit.nodes[escape.to].restorable, false);

const prefixResults = [];
const diamonds = [];
function take(s, action) {
  const edge = moves(s).find((e) => e.action === action);
  assert(edge, `missing transition ${action}`);
  return edge.state;
}
for (const model of ["A", "B"]) {
  for (const approach of ["contact", "miss"]) {
    for (const struck of [false, true]) {
      prefixResults.push({
        model,
        approach,
        struck,
        ...prefixes(model, approach, struck),
      });
    }
  }
  const start = hitAndControl(model, "contact").hit;
  const capThenApproach = take(take(start, "cap"), "approach");
  const approachThenCap = take(take(start, "approach"), "cap");
  assert.deepEqual(capThenApproach, approachThenCap);
  const cap = take(start, "cap");
  const localAction = model === "A" ? "open middle" : "pass middle";
  const localThenApproach = take(take(cap, localAction), "approach");
  const approachThenLocal = take(take(cap, "approach"), localAction);
  assert.deepEqual(localThenApproach, approachThenLocal);
  diamonds.push(`${model}: cap/approach, ${localAction}/approach`);
}

const report = square();
const [a0, a1, b0, b1] = report.trials;
assert.deepEqual(report.trials.map((t) => [t.model, t.approach]), [
  ["A", "alone"],
  ["A", "contact"],
  ["B", "alone"],
  ["B", "contact"],
]);
assert.equal(report.prediction, predict(a0.hit.bit, b0.hit.bit, b1.hit.bit));
assert.equal(report.observed, a1.hit.bit);
assert.deepEqual(
  report.residual,
  setDiff(setDiff(b1.excess, b0.excess), setDiff(a1.excess, a0.excess)),
);
const aCap = take(hitAndControl("A", "alone").hit, "cap");
const bCap = take(hitAndControl("B", "alone").hit, "cap");
assert.equal(moves(aCap).find((e) => e.action === "open middle")?.paid, 96);
assert.equal(moves(bCap).some((e) => e.action === "open middle"), false);
assert(moves(bCap).some((e) => e.action === "pass middle"));

console.log(JSON.stringify(
  {
    audited,
    openedMiddle: {
      paid: opened.edge.paid,
      openingRelease: opened.edge.released,
      reseatRelease: seat.released,
      reseatedSupported: aHit.nodes[seat.to].supported,
      escapedRestorable: aHit.nodes[escape.to].restorable,
    },
    prefixes: prefixResults,
    diamonds,
    gate: {
      A: moves(aCap).map((e) => [e.action, e.paid]),
      B: moves(bCap).map((e) => [e.action, e.paid]),
    },
    missedPacket: { energy: 128, grains: 1, exteriorTransfer: 224 },
    square: {
      prediction: report.prediction,
      observed: report.observed,
      can: report.can,
      must: report.must,
      residual: report.residual,
      misses: report.misses.map((x) => [x.model, x.hit.verdict, x.hit.bit]),
    },
  },
  null,
  2,
));
