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
