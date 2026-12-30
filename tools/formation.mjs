import assert from "node:assert/strict";
import {
  blank,
  budget,
  energy,
  feed,
  lodge,
  move,
  q,
  unseat,
} from "../site/star/formation.mjs";

import { slab, sphere } from "../site/star/shell.mjs";
import {
  copy,
  inspect,
  prepare,
  punch,
  step,
  trace,
} from "../site/star/current.mjs";
import {
  advance,
  begin,
  circuitSize,
  depth,
  reading,
  strike,
} from "../site/star/exposure.mjs";

for (const reverse of [false, true]) {
  for (const sign of [-1, 1]) {
    const p = blank(1, reverse);
    assert.equal(feed(p, 0, 0), false);
    assert.equal(feed(p, 0, sign), true);
    assert.equal(feed(p, 0, sign), false);
    const lead = (sign > 0) !== reverse;
    assert.deepEqual([...p.seat], lead ? [-sign, 0, sign] : [0, -sign, sign]);
    for (const x of [-1, 0, 1]) {
      move(p, 0, x);
      assert.equal(energy(p, 0), q * (3 * x * x + 2));
      assert.equal(p.work[0] + p.load[0], budget);
    }
    move(p, 0, 0);
    assert.equal(unseat(p, 0, 0, 100), 0);
    assert.equal(unseat(p, 0, q, 2), 0);
    const released = unseat(p, 0, q, 3);
    assert.equal(released, lead ? 2 * q : 0);
    assert.equal(unseat(p, 0, q, 3), 0);
    console.log({ reverse, sign, released });
  }
}
for (const a of [-1, 0, 1]) {
  for (const b of [-1, 0, 1]) {
    for (const c of [-1, 0, 1]) {
      const p = blank();
      for (const x of [a, b, c]) {
        const next = energy(p, 0, x);
        if (next > budget) {
          assert.throws(() => move(p, 0, x));
          break;
        }
        move(p, 0, x);
        lodge(p, 0);
        assert.equal(energy(p, 0), next);
        assert.equal(p.mobile[0] + p.bound[0], 3);
        assert.equal(p.work[0] + p.load[0], budget);
      }
    }
  }
}
for (const invalid of [-1, 4, 0.5, Infinity]) {
  assert.throws(() => blank(1, false, invalid));
}
const plate = blank();
feed(plate, 0, 1);
for (const invalid of [-1, 0.5, Infinity]) {
  assert.throws(() => unseat(plate, 0, invalid, 3));
  assert.throws(() => unseat(plate, 0, q, invalid));
}
const debit = unseat(plate, 0, q, 3);
assert.equal(plate.work[0] + plate.load[0] + debit, budget);
assert.equal(plate.mobile[0], 3);
assert.equal(plate.bound[0], 0);
assert.equal(feed(plate, 0, 1), false);
assert.equal(unseat(plate, 0, q, 20), 0);

// The bench and live courses share the same docking stroke. Change only
// the free stream and count what actually arrives for capture.
function audit(s) {
  const book = inspect(s);
  assert.equal(book.total, book.incoming);
  assert.equal(book.mass, s.mass);
  assert.equal(book.mobile + book.hopper + book.bound, s.mass);
  assert.equal(book.driver + book.elastic + book.released, budget * s.graph.M);
  assert.equal(book.released, 2 * q * book.broken);
  return book;
}
const bench = slab(8, 4);
for (const wind of [0, 4, 5, 6, 8]) {
  const s = prepare(bench, { wind });
  const mirror = prepare(bench, { wind, model: "B" });
  for (let h = 1; h <= 36; h++) {
    step(s);
    step(mirror, true);
    assert.deepEqual(audit(s), audit(mirror));
    assert.deepEqual(s.light, mirror.light);
    if (h < 5) assert.equal(inspect(s).bound, 0);
  }
  const delivered = wind === 0 ? 0 : Math.min(wind - 3, 3);
  assert.equal(s.mobile[0] + s.bound[0], delivered);
  if (delivered === 3) {
    assert.deepEqual([...s.seat.slice(0, 3)], [0, 1, -1]);
    assert.deepEqual([...mirror.seat.slice(0, 3)], [1, 0, -1]);
  } else {
    assert.equal(s.load[0], 0);
    assert.equal(s.work[0], budget);
    punch(s, 0);
    step(s);
    assert.equal(audit(s).broken, 0);
  }
  console.log("Plate wind", wind, "delivered", delivered);
}

const globe = sphere(40);
const twins = ["A", "B"].map((model) => begin(globe, { model }));
const [a, b] = twins.map((run) => run.live.state);
assert.deepEqual(audit(a), audit(b));
assert.deepEqual(twins[0].live.light, twins[1].live.light);
const census = { waiting: 0, left: 0, middle: 0 };
for (let j = 0; j < globe.M; j++) {
  if (a.jig[j]) census.waiting++;
  else if (a.seat[3 * j]) census.left++;
  else census.middle++;
}
console.log("Opening A", census, audit(a));
assert.deepEqual(census, { waiting: 213, left: 644, middle: 8743 });
// Only the struck course sees this first decision. Each call changes
// that course alone. No departures are delivered between these trials.
const plates = [copy(a), copy(b)];
const categories = ["neither", "A only", "B only", "both", "waiting"];
const counts = Object.fromEntries(categories.map((label) => [label, 0]));
const first = {};
for (let i = 0; i < globe.M; i++) {
  const pressure = trace(a, i).crust;
  assert.equal(pressure, trace(b, i).crust);
  assert.equal(a.bound[i], b.bound[i]);
  const [left, right] = plates.map((p) => unseat(p, i, q, pressure));
  const code = Number(!!left) + 2 * Number(!!right);
  if (!a.bound[i]) assert.equal(code, 0);
  const label = categories[a.bound[i] ? code : 4];
  counts[label]++;
  first[label] ??= i;
}
console.log(
  "First local decisions only, opening at 128",
  counts,
  "first addresses",
  first,
);
assert.deepEqual(counts, {
  neither: 6850,
  "A only": 107,
  "B only": 1340,
  both: 1090,
  waiting: 213,
});
for (const i of new Set([980, 2928, ...Object.values(first)])) {
  const answers = twins.map((run, index) => {
    const test = {
      ...run,
      live: {
        ...run.live,
        state: copy(run.live.state),
        history: run.live.history.map((x) => x.slice()),
        light: run.live.light.slice(),
      },
    };
    const outcome = strike(test, i).after.fracture;
    assert.equal(audit(test.live.state).incoming, inspect(a).incoming + q);
    audit(test.control.state);
    assert.equal(test.live.state.broken[i], plates[index].broken[i]);
    advance(test, circuitSize - depth);
    const end = reading(test);
    audit(test.live.state);
    audit(test.control.state);
    return [outcome.failures, end.fracture.failures, end.changed];
  });
  console.log(
    "Opening",
    i,
    "occupation",
    trace(a, i).crust,
    "A and B [losses at 4, losses at 192, changed light cells at 192]",
    answers,
  );
  if (i === 980 || i === 2928 || i === first["A only"]) {
    const expected = i === 980 ? [0, 0] : i === 2928 ? [0, 4] : [1, 0];
    for (const h of [0, 1]) {
      assert.deepEqual(answers.map((row) => row[h]), expected);
    }
  }
}

// Compare the same one-erg incident grain before capture and after the
// third delivery. At both occasions pressure is exactly three.
for (const model of ["A", "B"]) {
  const s = prepare(bench, { model, wind: 8 });
  for (let h = 0; h <= 18; h++) {
    if (h === 4 || h === 18) {
      assert.equal(trace(s, 0).crust, 3);
      const incident = punch(copy(s), 0);
      step(incident);
      const release = Number(h === 18 && model === "B");
      assert.equal(incident.broken[0], release);
      assert.equal(incident.discharge[0], release * 2 * q);
      assert.equal(
        audit(incident).bound,
        s.bound.reduce((a, b) => a + b, 0) - 3 * release,
      );
      if (release) {
        for (let j = 0; j < 32; j++) step(incident);
        assert.equal(incident.jig[0], 0);
        assert.equal(incident.bound[0], 0);
        assert.equal(incident.discharge[0], 2 * q);
        audit(incident);
      }
    }
    step(s);
  }
}
