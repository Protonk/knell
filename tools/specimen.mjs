import assert from "node:assert/strict";
import {
  binding,
  erg,
  history,
  inventory,
  loading,
  moves,
  prepare,
  punch,
  supported,
} from "../site/star/specimen.mjs";

function take(s, action) {
  const choice = moves(s).find((e) => e.action === action);
  assert(choice, action);
  return choice.state;
}
function run(s, actions) {
  return actions.reduce(take, s);
}

for (const model of ["A", "B"]) {
  for (const approach of ["alone", "contact", "miss"]) {
    const path = history({ model, approach });
    const raw = prepare({ model, approach }), hit = punch(structuredClone(raw));
    assert.deepEqual(path.at(-1).state, raw);
    assert.deepEqual(raw.teeth, model === "A" ? [1, 2] : [2, 1]);
    assert.deepEqual(raw.sky, [0, 3 * binding, 0]);
    const visitor = Number(approach !== "alone");
    for (const [i, entry] of path.entries()) {
      const book = inventory(entry.state);
      assert.equal(book.energy, 3 * binding + visitor * (binding + 128));
      assert.equal(book.grains, 3 + visitor);
      assert.deepEqual(entry.state.packet, raw.packet);
      if (i === 0) continue;
      const previous = path[i - 1].state;
      if (i === path.length - 1) {
        assert.deepEqual(entry.state, { ...previous, load: 1 });
      } else {
        assert.deepEqual(
          loading(previous).find((e) => e.action === entry.action),
          entry,
        );
      }
    }
    assert(supported(raw));
    assert.equal(inventory(hit).energy, inventory(raw).energy + erg);
    assert.equal(inventory(hit).grains, inventory(raw).grains);
    for (const start of [raw, hit]) {
      const q = [start], seen = new Set();
      for (const state of q) {
        const key = JSON.stringify(state);
        if (seen.has(key)) continue;
        seen.add(key);
        const edges = moves(state);
        assert.equal(JSON.stringify(state), key);
        for (const edge of edges) {
          const { state: next, paid, released, opened } = edge;
          assert.equal(opened, paid > 0);
          assert.equal(inventory(next).energy, inventory(start).energy);
          assert.equal(inventory(next).grains, inventory(start).grains);
          assert.equal(
            binding * (inventory(state).bound - inventory(next).bound),
            paid - released,
          );
          assert.notEqual(JSON.stringify(next), key);
          for (
            const x of [
              ...next.pulse,
              ...next.sky,
              ...next.loose,
              ...next.teeth,
            ]
          ) assert(Number.isSafeInteger(x) && x >= 0);
          q.push(next);
        }
      }
      console.log(model, approach, Boolean(start.pulse[0]), seen.size);
    }
  }
}

const a = punch(prepare({ approach: "contact" }));
assert.deepEqual(run(a, ["approach", "cap"]), run(a, ["cap", "approach"]));
const free = run(a, ["cap", "open middle"]);
assert(!supported(free));
assert(supported(take(free, "seat middle")));
assert(!supported(take(free, "escape middle")));
assert(
  !supported(
    take(
      run(free, ["seat middle", "approach", "contact", "seat middle"]),
      "open deep",
    ),
  ),
);
const b = punch(prepare({ model: "B", approach: "contact" }));
const split = run(b, [
  "approach",
  "contact",
  "cap",
  "open middle",
  "seat middle",
]);
assert.equal(split.pulse[2], binding);
assert.equal(take(split, "open deep").loose[1], 1);
assert.equal(take(split, "seat middle").teeth[0], 2);
assert.equal(
  run(punch(prepare({ approach: "miss" })), ["approach", "miss"]).away,
  1,
);
