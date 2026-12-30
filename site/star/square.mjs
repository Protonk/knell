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

// Reproduce a particular counterfactual for the reader, only after the
// search. Each step and its recovery label must exist in the computed graph.
function lateArrival(g) {
  const steps = [];
  let node = g.nodes[0];
  for (
    const action of [
      null,
      "cap",
      "open middle",
      "escape middle",
      "approach",
      "contact",
      "seat middle",
      "cap",
      "pass middle",
      "pass deep",
    ]
  ) {
    if (action) {
      const edge = node.edges.find((e) => e.action === action);
      if (!edge) return null;
      node = g.nodes[edge.to];
    }
    const { state, supported, restorable } = node;
    steps.push({ action, state, supported, restorable });
  }
  if (node.edges.length) return null;
  return { steps, label: "Late arrival", loop: null, loss: !node.restorable };
}

// Look for different load paths left by a single preparation at rest.
// Match the entire record except the two occupancies, including the sky
// and escaped grains. The discovery tree supplies short example histories.
function retest(g, paths) {
  const groups = new Map(), parent = [];
  for (const [i, node] of g.nodes.entries()) {
    for (const e of node.edges) parent[e.to] ??= { from: i, action: e.action };
    if (node.edges.length || !node.supported) continue;
    const { teeth: _teeth, ...rest } = node.state;
    const k = JSON.stringify(rest);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(i);
  }
  const pairs = [...groups.values()].filter((group) => group.length === 2);
  if (pairs.length !== 1) return null;
  const rows = pairs[0].map((i) => {
    const end = g.nodes[i].state;
    const steps = [];
    for (;;) {
      const { state, supported, restorable } = g.nodes[i];
      steps.push({
        state,
        supported,
        restorable,
        action: i ? parent[i].action : null,
      });
      if (!i) break;
      i = parent[i].from;
    }
    const [middle, deep] = end.teeth;
    const label = "Rest · " + middle + " middle, " + deep + " deep";
    const pathIndex = paths.length;
    paths.push({ steps: steps.reverse(), label, loss: false, loop: null });
    // Start a new paired experiment. Neither copy receives another visitor.
    const control = explore(end, { moves, supported });
    const hit = explore(punch(structuredClone(end)), { moves, supported });
    return {
      teeth: end.teeth,
      pathIndex,
      verdict: hit.verdict,
      nodes: hit.nodes.length,
      control: control.verdict,
      controlNodes: control.nodes.length,
    };
  });
  const [a, b] = rows.map((r) => paths[r.pathIndex].steps);
  let prefix = 0;
  while (a[prefix + 1] && a[prefix + 1].action === b[prefix + 1]?.action) {
    prefix++;
  }
  const { sky, away } = a.at(-1).state;
  return { prefix, sky, away, rows };
}

function trial(model, approach, withRetest = false) {
  const g = graph(model, approach, false);
  const controls = new Set(
    g.nodes.filter((n) => !n.edges.length).map((n) => mechanics(n.state)),
  );
  const control = report(g, controls);
  const struck = graph(model, approach, true);
  const hit = report(struck, controls);
  const match = withRetest && retest(struck, hit.paths);
  const late = withRetest && lateArrival(struck);
  if (late) hit.paths.push(late);
  return {
    ...(match ? { fork: { model, approach, ...match } } : {}),
    model,
    approach,
    hit,
    control,
    excess: difference(hit.counts, control.counts),
  };
}

export function run(model, approach, hit) {
  const pair = trial(model, approach, model === "A" && approach === "contact");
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
  const { fork = null, ...a1 } = trial("A", "contact", true);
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
    fork,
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
