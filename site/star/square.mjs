import { circuit, explore, openingCounts } from "./reach.mjs";
import { moves, prepare, punch, supported } from "./specimen.mjs";

export const horizon = 8;

// Keep even the escaped grains. Only outgoing light is removed from the
// final mechanical comparison. Records here share a common constructor.
function mechanics({ sky: _sky, ...state }) {
  return JSON.stringify(state);
}

// One resting state may be reached both by breaking a jaw and without
// breaking it. Keep these two histories distinct even after they meet.
function endings({ nodes }, controls) {
  const results = new Set(), visited = new Set([0]);
  for (const code of visited) {
    const { state, edges } = nodes[Math.floor(code / 2)];
    const broke = code % 2;
    for (const { to, opened } of edges) {
      visited.add(2 * to + Number(broke || opened));
    }
    if (!edges.length) {
      const same = controls.has(mechanics(state));
      results.add(
        broke
          ? (same ? "repaired" : "changed after opening")
          : (same ? "quiet" : "changed without opening"),
      );
    }
  }
  return [...results].sort();
}

function graph(model, approach, hit) {
  const s = prepare({ model, approach });
  return explore(hit ? punch(s) : s, { moves, supported });
}

function report(g, controls) {
  const { verdict, bit, nodes } = g;
  const paths = g.paths.slice();
  const cycle = circuit(g);
  if (cycle && !paths.some((p) => p.loop !== null)) paths.push(cycle);
  return {
    verdict,
    bit,
    nodes: nodes.length,
    edges: nodes.reduce((n, s) => n + s.edges.length, 0),
    counts: openingCounts(g, horizon),
    paths,
    resting: nodes.filter((n) => !n.edges.length).length,
    endings: nodes.length ? endings(g, controls) : [],
    cyclic: !!cycle,
  };
}

// All independent choices of trajectories in the two experiments.
function difference(xs, ys) {
  return [...new Set(xs.flatMap((x) => ys.map((y) => x - y)))].sort((a, b) =>
    a - b
  );
}

function trial(model, approach) {
  const g = graph(model, approach, false);
  const controls = new Set(
    g.nodes.filter((n) => !n.edges.length).map((n) => mechanics(n.state)),
  );
  const control = report(g, controls);
  const hit = report(graph(model, approach, true), controls);
  return {
    model,
    approach,
    hit,
    control,
    excess: difference(hit.counts, control.counts),
  };
}

export function run(model, approach, hit) {
  const pair = trial(model, approach);
  return hit ? pair.hit : pair.control;
}

export function predict(a0, b0, b1) {
  return [a0, b0, b1].every((x) => x === 0 || x === 1) ? a0 ^ b0 ^ b1 : null;
}

export function square() {
  const a0 = trial("A", "alone"),
    b0 = trial("B", "alone"),
    b1 = trial("B", "contact");
  const prediction = predict(a0.hit.bit, b0.hit.bit, b1.hit.bit);
  const a1 = trial("A", "contact");
  const trials = [a0, a1, b0, b1];
  // Separate, retrospective binary questions. Neither supplies a missing
  // bit for the original test.
  function recode(test) {
    const bits = trials.map(({ hit }) =>
      hit.verdict === "open" ? null : Number(test(hit.verdict))
    );
    return {
      bits,
      prediction: predict(bits[0], bits[2], bits[3]),
      observed: bits[1],
    };
  }
  return {
    trials,
    prediction,
    observed: a1.hit.bit,
    residual: difference(
      difference(b1.excess, b0.excess),
      difference(a1.excess, a0.excess),
    ),
    can: recode((v) => v !== "never"),
    must: recode((v) => v === "forced"),
    misses: ["A", "B"].map((model) => trial(model, "miss")),
  };
}
