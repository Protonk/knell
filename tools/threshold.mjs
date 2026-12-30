// Retrospective sensitivity test. Vary the visitor's kinetic energy at the
// boundary. Its grain still carries 96 quanta, even if the impact is zero.
import assert from "node:assert/strict";
import {
  binding,
  erg,
  inventory,
  moves,
  prepare,
  punch,
  supported,
} from "../site/star/specimen.mjs";
import { explore } from "../site/star/reach.mjs";
import { receiverRun } from "../site/star/divert.mjs";

for (const model of ["A", "B"]) {
  const threshold = model === "A" ? 2 * binding : 4 * binding;
  for (const impulse of [0, 64, erg]) {
    let first = null;
    for (let k = 0; k <= 2 * erg; k++) {
      const s = prepare({ model, approach: "contact" });
      s.packet.energy = k;
      s.pulse[0] = impulse;
      const g = explore(s, { moves, supported });
      if (impulse === 64) {
        // The real port can deliver after a visitor has made contact too.
        const delayed = receiverRun(model, "contact", impulse, k);
        assert.equal(delayed.verdict, g.verdict);
        assert.equal(delayed.energy, inventory(s).energy);
      }
      assert.equal(
        g.verdict,
        impulse + k >= threshold ? "possible" : "never",
        JSON.stringify({ model, impulse, k }),
      );
      if (first === null && g.verdict === "possible") first = k;
      for (const n of g.nodes) {
        const { energy, grains } = inventory(n.state);
        assert.equal(energy, 4 * binding + k + impulse);
        assert.equal(grains, 4);
      }
    }
    console.log(
      model,
      "at cap",
      impulse,
      "first contact energy admitting loss",
      first,
    );
  }
}

// An intervening observation can miss the alternative to a failed repair.
// Pass the two pulses separately through the middle. Let both wait at depth.
const s = punch(prepare({ model: "B", approach: "contact" }));
function follow(sequence) {
  return sequence.reduce((t, name) => {
    const e = moves(t).find((e) => e.action === name);
    assert(e, name);
    return e.state;
  }, s);
}
const before = follow([
  "cap",
  "pass middle",
  "approach",
  "contact",
  "cap",
  "pass middle",
]);
assert.equal(before.pulse[2], binding);
assert.deepEqual(before.teeth, [2, 1]);
const broken = moves(before).find((e) => e.action === "open deep");
assert.equal(broken.paid, binding);
const lost = moves(broken.state).find((e) => e.action === "escape deep");
assert.equal(explore(lost.state, { moves, supported }).verdict, "forced");
console.log("The deep jaw can open while the middle jaw stays intact.");
