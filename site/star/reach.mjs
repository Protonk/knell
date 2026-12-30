// States are finite records, dense arrays and exact scalar values. A repeat
// must include pending transfers, even when the visible parts have settled.
function key(state) {
  return JSON.stringify(state, (_, x) => {
    if (
      x === null || Array.isArray(x) || typeof x === "boolean" ||
      typeof x === "string" || Number.isSafeInteger(x)
    ) return x;
    if (
      typeof x !== "object" || Object.getPrototypeOf(x) !== Object.prototype
    ) {
      throw TypeError("Expected plain records and exact integers");
    }
    return Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]]));
  });
}

// Follow one example only *after* deciding over the entire graph. The prefix
// to an irrecoverable state is supplied by the discovery tree. Thereafter
// every exit stays lost. To illustrate survival, stay outside the forced set.
function example(nodes, parents, forced, target) {
  const loss = target !== -1;
  const path = [];
  if (loss) {
    while (target !== 0) {
      const { from, edge } = parents[target];
      path.push(edge);
      target = from;
    }
    path.reverse();
  }
  const seen = new Map(), steps = [];
  let i = 0, action = null;
  for (;;) {
    const { state, supported, restorable, edges } = nodes[i];
    steps.push({ state, action, supported, restorable });
    if (seen.has(i)) return { loss, loop: seen.get(i), steps };
    if (!edges.length) return { loss, loop: null, steps };
    seen.set(i, steps.length - 1);
    const edge = path[steps.length - 1] ??
      edges.find((e) => loss || !forced[e.to]);
    i = edge.to;
    action = edge.action;
  }
}

// Every maximal path counts, including a cycle that can defer an exit
// indefinitely. Neither a scheduler nor a fairness assumption breaks ties.
export function explore(initial, { moves, supported, limit = 10000 }) {
  if (!Number.isSafeInteger(limit) || limit < 1) {
    throw RangeError("Bad state limit");
  }
  const ids = new Map(), nodes = [], parents = [], back = [];
  function index(state) {
    const k = key(state);
    if (ids.has(k)) return ids.get(k);
    const id = nodes.length;
    ids.set(k, id);
    nodes.push({ state, supported: supported(state), edges: [] });
    back.push([]);
    return id;
  }
  index(initial);
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    for (const { state, ...event } of moves(n.state)) {
      const to = index(state);
      if (to >= limit) {
        return { verdict: "open", bit: null, paths: [], nodes: [] };
      }
      const edge = { ...event, to };
      parents[to] ??= { from: i, edge };
      n.edges.push(edge);
      back[to].push(i);
    }
  }

  // Least set containing supported states and all their predecessors.
  const work = [];
  nodes.forEach((n, i) => {
    n.restorable = n.supported;
    if (n.supported) work.push(i);
  });
  for (const i of work) {
    for (const j of back[i]) {
      if (nodes[j].restorable) continue;
      nodes[j].restorable = true;
      work.push(j);
    }
  }

  // Start with states from which no support is reachable. A nonterminal
  // predecessor is forced only when every one of its exits is forced.
  const forced = nodes.map((n) => !n.restorable);
  const left = nodes.map((n) => n.edges.length);
  const losses = [];
  forced.forEach((f, i) => {
    if (f) losses.push(i);
  });
  for (const i of losses) {
    for (const j of back[i]) {
      if (forced[j] || --left[j] !== 0) continue;
      forced[j] = true;
      losses.push(j);
    }
  }
  const paths = [];
  if (!forced[0]) paths.push(example(nodes, parents, forced, -1));
  if (losses.length) paths.push(example(nodes, parents, forced, losses[0]));
  const verdict = forced[0] ? "forced" : losses.length ? "possible" : "never";
  return {
    nodes,
    paths,
    verdict,
    bit: verdict === "possible" ? null : Number(forced[0]),
  };
}

// Count paid openings, including a second opening after repair. The
// observation window truncates this count alone. A terminal state waits.
export function openingCounts(graph, horizon) {
  if (!Number.isSafeInteger(horizon) || horizon < 0) {
    throw RangeError("Bad horizon");
  }
  if (graph.verdict === "open") return [];
  let frontier = new Map([[0, new Set([0])]]);
  for (let i = 0; i < horizon; i++) {
    const next = new Map();
    for (const [at, counts] of frontier) {
      const { edges } = graph.nodes[at];
      for (const { to, opened } of edges.length ? edges : [{ to: at }]) {
        if (!next.has(to)) next.set(to, new Set());
        for (const k of counts) next.get(to).add(k + Number(Boolean(opened)));
      }
    }
    frontier = next;
  }
  return [...new Set([...frontier.values()].flatMap((s) => [...s]))].sort((
    a,
    b,
  ) => a - b);
}

// Only edges to the current stack close a circuit. Two paths ending at the
// same sink do not. Return the repeat together with the path leading to it.
export function circuit({ nodes }) {
  if (!nodes.length) return null;
  const depth = new Map(), done = new Set(), stack = [];
  function enter(i, action) {
    depth.set(i, stack.length);
    stack.push({ i, action, next: 0 });
  }
  enter(0, null);
  while (stack.length) {
    const at = stack.at(-1);
    const edge = nodes[at.i].edges[at.next++];
    if (!edge) {
      stack.pop();
      done.add(at.i);
      depth.delete(at.i);
    } else if (depth.has(edge.to)) {
      const loop = depth.get(edge.to);
      enter(edge.to, edge.action);
      const steps = stack.map(({ i, action }) => {
        const { state, supported, restorable } = nodes[i];
        return { state, action, supported, restorable };
      });
      return { loss: !steps.at(-1).restorable, loop, steps };
    } else if (!done.has(edge.to)) enter(edge.to, edge.action);
  }
  return null;
}
