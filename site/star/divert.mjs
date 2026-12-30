// Replace one receiving edge by an absorbing wire. The transmitter
// has a single sacrificial charge. The line has no upstream response.
import { copy, erg, inspect, prepare, punch, step } from "./current.mjs";
import { sphere } from "./shell.mjs";
import { circuitSize, opening } from "./exposure.mjs";
import { inventory, moves, prepare as plate, supported } from "./specimen.mjs";
import { explore } from "./reach.mjs";

const source = 2928, receiver = 2968;
function check(ok) {
  if (!ok) throw Error("Wire audit failed");
}
function host(start, strike, wire, reverse) {
  const s = copy(start), g = s.graph;
  const port = 4 * receiver +
    Array.from(g.next.subarray(4 * receiver, 4 * receiver + 4)).indexOf(source);
  check(g.next[port] === source && port >= 4 * receiver);
  if (strike) punch(s, source);
  let issued = 0, delivery = null;
  const counts = [];
  for (let i = 1; i <= circuitSize; i++) {
    step(s, reverse);
    if (s.shock[port]) {
      check(!issued && s.broken[source]);
      issued = s.shock[port];
      delivery = i;
      check(s.discharge[source] === 8 * issued);
      if (wire) s.shock[port] = 0;
    }
    if ([1, 2, 4, 8, 16, 32, circuitSize].includes(i)) {
      const ledger = inspect(s);
      check(
        ledger.total + (wire ? issued : 0) === ledger.incoming &&
          ledger.mass === s.mass,
      );
      counts.push(ledger.broken);
    }
  }
  check(!s.shock.some(Boolean) && !s.heat.some(Boolean));
  const book = inspect(s), transfer = wire ? issued : 0;
  check(book.total + transfer === book.incoming && book.mass === s.mass);
  check(book.incoming === start.incoming + Number(strike) * erg);
  return {
    state: s,
    result: {
      port,
      issued,
      delivery,
      transfer,
      counts,
      book,
      sourceLost: !!s.broken[source],
      receiverLost: !!s.broken[receiver],
    },
  };
}

export function receiverRun(model, approach, wire, kinetic) {
  if (!Number.isInteger(wire) || wire < 0 || wire > erg) {
    throw RangeError("Wire energy outside 0 through 256");
  }
  const start = plate({ model, approach });
  if (kinetic !== undefined) {
    if (!Number.isInteger(kinetic) || kinetic < 0 || kinetic > 512) {
      throw RangeError("Packet energy outside 0 through 512");
    }
    if (approach !== "contact") {
      throw RangeError("Packet energy requires contact");
    }
    start.packet.energy = kinetic;
  }
  const before = inventory(start);
  const initial = { ...start, wire };
  function choices(s) {
    const edges = moves(s);
    if (s.wire) {
      const t = structuredClone(s);
      t.pulse[0] += t.wire;
      t.wire = 0;
      edges.push({
        action: "deliver",
        state: t,
        opened: false,
        paid: 0,
        released: 0,
      });
    }
    return edges;
  }
  // Because the wire cannot affect its source, pre-place its eventual
  // consignment in transit. Every finite visitor prefix can precede the
  // first host exchange. The acyclic packet cannot run forever by itself.
  const graph = explore(initial, { moves: choices, supported });
  check(graph.nodes.length);
  let openings = 0, edges = 0;
  for (const node of graph.nodes) {
    const b = inventory(node.state);
    check(
      b.energy + node.state.wire === before.energy + wire &&
        b.grains === before.grains,
    );
    for (const edge of node.edges) {
      if (edge.action === "deliver") {
        check(
          node.state.wire === wire && graph.nodes[edge.to].state.wire === 0,
        );
      }
      edges++;
      if (edge.opened) openings++;
    }
  }
  return {
    model,
    approach,
    wire,
    initial: before.energy,
    energy: before.energy + wire,
    grains: before.grains,
    nodes: graph.nodes.length,
    edges,
    openings,
    verdict: graph.verdict,
  };
}

// The four host comparisons all start from unstruck matter.
export function divert() {
  const graph = sphere(40);
  const tests = [
    { reverseInlets: [source, receiver], strike: false, wire: true },
    { reverseInlets: [source, receiver], strike: true, wire: false },
    { reverseInlets: [source, receiver], strike: true, wire: true },
    { reverseInlets: [], strike: true, wire: true },
  ];
  const hosts = tests.map(({ reverseInlets, strike, wire }) => {
    const s = prepare(graph, { model: "A", reverseInlets }), r = copy(s);
    for (let i = 0; i < opening; i++) {
      step(s);
      step(r, true);
    }
    const forward = host(s, strike, wire, false),
      backward = host(r, strike, wire, true);
    for (const key of Object.keys(forward.state)) {
      const a = forward.state[key], b = backward.state[key];
      check(ArrayBuffer.isView(a) ? a.every((v, i) => v === b[i]) : a === b);
    }
    return { reverseInlets, strike, wire, ...forward.result };
  });
  const trials = [];
  for (const { transfer } of [hosts[0], hosts[2]]) {
    for (const model of ["A", "B"]) {
      for (const approach of ["alone", "contact", "miss"]) {
        trials.push(receiverRun(model, approach, transfer));
      }
    }
  }
  return { source, receiver, opening, circuitSize, hosts, trials };
}
