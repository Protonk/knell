import assert from "node:assert/strict";
import { circuit, explore } from "../site/star/reach.mjs";

// List every simple path prefix from 0, finishing on the first repeat
// or a sink. Decide recovery by a fresh forward search from each state.
let checked = 0;
for (let n = 1; n <= 3; n++) {
  const states = Array.from({ length: n }, (_, i) => i);
  for (let mask = 0; mask < 2 ** (n * n); mask++) {
    const exits = states.map((i) =>
      states.filter((j) => mask & (1 << (i * n + j)))
    );
    const moves = (i) => exits[i].map((j) => ({ state: j, action: String(j) }));
    const paths = [];
    const walk = (path) => {
      const i = path.at(-1);
      if (path.indexOf(i) < path.length - 1 || !exits[i].length) {
        paths.push(path);
      } else for (const j of exits[i]) walk([...path, j]);
    };
    walk([0]);
    const cyclic = paths.some((p) => new Set(p).size < p.length);
    for (let support = 0; support < 2 ** n; support++) {
      const supported = (i) => !!(support & (1 << i));
      const recover = (i, seen = []) => {
        if (seen.includes(i)) return false;
        return supported(i) || exits[i].some((j) => recover(j, [...seen, i]));
      };
      const outcomes = new Set(paths.map((path) => !recover(path.at(-1))));
      const g = explore(0, { moves, supported });
      assert.equal(
        g.verdict,
        outcomes.size === 2
          ? "possible"
          : outcomes.has(true)
          ? "forced"
          : "never",
      );
      assert.equal(
        g.bit,
        outcomes.size === 2 ? null : Number(outcomes.has(true)),
      );
      assert.equal(g.nodes.length, new Set(paths.flat()).size);
      for (const node of g.nodes) {
        assert.equal(node.restorable, recover(node.state));
      }
      assert.deepEqual(new Set(g.paths.map((p) => p.loss)), outcomes);
      const loop = circuit(g);
      assert.equal(!!loop, cyclic);
      for (const p of [...g.paths, ...(loop ? [loop] : [])]) {
        const path = p.steps.map((s) => s.state);
        assert(paths.some((xs) => xs.join() === path.join()));
        const i = path.indexOf(path.at(-1));
        assert.equal(p.loop, i === path.length - 1 ? null : i);
        assert.equal(p.loss, !recover(path.at(-1)));
      }
      checked++;
    }
  }
}
assert.equal(checked, 4164);
console.log(
  checked,
  "directed graphs with support assignments, one to three states, start at 0",
);
