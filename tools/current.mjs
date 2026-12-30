import assert from "node:assert/strict";
import { slab, sphere } from "../site/star/shell.mjs";
import {
  copy,
  erg,
  inspect,
  prepare,
  punch,
  step,
  trace,
} from "../site/star/current.mjs";

function ledger(s) {
  const book = inspect(s);
  assert.equal(book.mass, s.mass);
  assert.equal(book.total, s.incoming);
  const add = (a, b) => a + b;
  assert.equal(s.emitted, book.received + book.escaped + s.beam.reduce(add, 0));
  assert.equal(book.excitation, s.reserve.reduce(add, 0));
  if (s.jig) {
    assert.equal(book.driver, s.work.reduce(add, 0));
    assert.equal(book.elastic, s.load.reduce(add, 0));
    assert.equal(book.hopper, s.mobile.reduce(add, 0));
    assert.equal(book.bound, s.bound.reduce(add, 0));
    assert.equal(
      book.stored,
      book.driver + book.elastic + book.excitation +
        (book.hopper + book.bound) * erg,
    );
  } else {
    assert.equal(
      book.stored,
      12 * erg * (s.graph.M - book.broken) + book.excitation,
    );
  }
  for (let i = 0; i < s.graph.M; i++) {
    const j = 4 * i;
    assert.equal(
      s.fall[j] + s.fall[j + 1] + s.fall[j + 2] + s.fall[j + 3],
      s.fluid[6 * (i + s.graph.M) + 5],
    );
  }
  return book;
}

function advance(s, hops) {
  for (let j = 0; j < hops; j++) step(s);
  return s;
}

// One packet of eight, heading east. Keep endpoints on the same torus.
function passage(options) {
  const s = prepare(slab(8, 4), { wind: 0, jet: 8, ...options });
  const departures = [];
  for (let i = 0; i < 14; i++) {
    step(s);
    ledger(s);
    departures.push(
      Array.from({ length: s.graph.M }, (_, j) => s.light[3 * j + 2]),
    );
  }
  return departures;
}
const normal = passage({}),
  plugged = passage({ blocked: 2 }),
  turned = passage({ axis: 1 }),
  clear = passage({ air: false });
assert.equal(normal[4][2], 2);
assert.equal(normal[5][10], 12);
assert.equal(plugged[4][2], 0);
assert.equal(plugged[5][10], 0);
assert.equal(plugged[6][11], 12);
assert.equal(clear[4][2], 16);
assert.equal(clear[5][10], 0);
assert(turned.flat().every((x) => x === 0));
console.log(
  "Slab, blue h5@2 h6@10 h7@11",
  [normal, plugged, turned, clear].map((t) => [t[4][2], t[5][10], t[6][11]]),
);

const g = sphere(8);
const forward = prepare(g), backward = copy(forward);
for (let i = 0; i < 48; i++) {
  if (i === 16) {
    punch(forward, 0);
    punch(backward, 0);
  }
  step(forward);
  step(backward, true);
  ledger(forward);
  assert.deepEqual(forward, backward);
}
assert.throws(() => punch(forward, 1), RangeError);
for (const bad of [{ wind: 1 }, { feed: -1 }, { jet: 65 }, { axis: 2 }]) {
  assert.throws(() => prepare(g, bad), RangeError);
}
// Equality holds. Shift three grains, then four, into the vertical throat.
for (const [wind, loss] of [[3, 0], [4, 1]]) {
  const state = prepare(slab(4, 4), { model: "legacy", wind: 0, jet: wind });
  state.fluid[0] = 0;
  state.fluid[6 * state.graph.M + 4] = wind;
  punch(state, 0);
  step(state);
  assert.equal(ledger(state).broken, loss);
}

const shell = sphere(40),
  opening = advance(prepare(shell, { model: "legacy" }), 128);
const control = copy(opening),
  quiet = punch(copy(opening), 820),
  active = punch(copy(opening), 4020);
const counts = [];
for (let h = 1; h <= 48; h++) {
  for (const s of [control, quiet, active]) step(s);
  if ([1, 2, 4, 8, 16, 24, 48].includes(h)) counts.push(ledger(active).broken);
  if (h === 2) assert(quiet.light[3 * 820] > 0);
}
assert.equal(ledger(control).broken, 0);
assert.equal(ledger(quiet).broken, 0);
assert.deepEqual(counts, [1, 3, 9, 30, 70, 169, 597]);
assert.equal(active.incoming, control.incoming + erg);
assert.equal(quiet.incoming, control.incoming + erg);
assert.deepEqual(quiet.fluid, control.fluid);
assert.notDeepEqual(active.fluid, control.fluid);
assert.equal(trace(active, 4020).load, 0);
console.log("Site 4020 broken counts at depths 1,2,4,8,16,24,48", counts);
console.log("Control and site 820 intact. Inventory", ledger(active));

// No incident energy and no carrier means darkness, even with a full reserve.
const blank = advance(prepare(slab(5, 4), { model: "legacy", wind: 0 }), 16);
assert.equal(ledger(blank).emitted, 0);
assert.equal(blank.light.some(Boolean), false);
for (
  const options of [{ feed: 0 }, { feed: 1 }, {
    feed: 2 ** 24,
    wind: 64,
    jet: 64,
  }]
) {
  const s = prepare(slab(5, 4), { model: "legacy", ...options });
  for (let h = 0; h < 64; h++) {
    if (h === 6) punch(s, 0);
    const before = s.load.reduce((x, y) => x + y);
    const old = inspect(s).broken;
    step(s);
    const after = s.load.reduce((x, y) => x + y);
    assert.equal(before - after, 12 * erg * (ledger(s).broken - old));
  }
  if (!options.feed) {
    assert.equal(
      s.emitted - s.received + s.reserve.reduce((a, b) => a + b, 0),
      erg + 12 * erg * inspect(s).broken,
    );
  }
}
