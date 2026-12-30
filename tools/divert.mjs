import assert from "node:assert/strict";
import { divert, receiverRun } from "../site/star/divert.mjs";
import { erg } from "../site/star/current.mjs";
import { binding } from "../site/star/specimen.mjs";

for (const invalid of [-1, 0.5, NaN, Infinity, 257]) {
  assert.throws(() => receiverRun("A", "contact", invalid), RangeError);
}
for (const approach of ["alone", "miss"]) {
  assert.throws(() => receiverRun("A", approach, 0, 0), RangeError);
}
for (const invalid of [-1, 0.5, NaN, Infinity, 513]) {
  assert.throws(() => receiverRun("B", "contact", erg, invalid), RangeError);
}
const experiment = divert();
const { hosts, trials } = experiment;
const [control, ordinary, diverted, intact] = hosts;
assert.equal(experiment.circuitSize, 192);
assert.deepEqual(hosts.map((h) => h.book.broken), [0, 79, 1, 0]);
assert.deepEqual(hosts.map((h) => h.transfer), [0, 0, 64, 0]);
assert.deepEqual(hosts.map((h) => h.issued), [0, 64, 64, 0]);
assert.equal(ordinary.receiverLost, true);
assert.equal(diverted.receiverLost, false);
assert.equal(intact.sourceLost, false);
assert.equal(diverted.delivery, 1);
assert.equal(diverted.book.incoming, control.book.incoming + erg);
assert.equal(diverted.book.incoming, ordinary.book.incoming);
assert.equal((128 + diverted.transfer) / 2, binding);
assert.equal(trials.length, 12);
for (const trial of trials) {
  const host = trial.wire ? diverted : control;
  assert.equal(
    host.book.total + trial.energy,
    host.book.incoming + trial.initial,
  );
  assert.equal(trial.grains, trial.approach === "alone" ? 3 : 4);
  const fork = trial.wire && trial.model === "A" &&
    trial.approach === "contact";
  assert.equal(trial.verdict, fork ? "possible" : "never");
  assert.equal(trial.openings, fork ? 4 : 0);
}
const args = typeof Deno === "undefined" ? process.argv.slice(2) : Deno.args;
if (args.length === 1 && args[0] === "--json") {
  console.log(JSON.stringify(experiment));
} else if (args.length === 2 && args[0] === "--record") {
  assert.deepEqual(experiment, JSON.parse(args[1]));
} else if (args.length) throw Error("Use --json or --record '<JSON>'");
else {
  console.log("Host counts at depths 1,2,4,8,16,32,192");
  for (const h of hosts) {
    console.log(
      h.reverseInlets,
      h.strike,
      h.wire,
      h.counts,
      "sent",
      h.transfer,
      "balance",
      h.book.total + h.transfer,
    );
  }
  console.log(
    "Receiver, encounter, wire, inventory with line, nodes, edges, possible irreversible loss",
  );
  for (const r of trials) {
    console.log(
      r.model,
      r.approach,
      r.wire,
      r.energy,
      r.nodes,
      r.edges,
      r.verdict,
    );
  }
}
