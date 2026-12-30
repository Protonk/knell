// The camera remembers light received on recent contacts. Neither its
// memory nor the contact count is an input to a material exchange.
import { copy, inspect, prepare, punch, step, trace } from "./current.mjs?v=4";
import { sphere } from "./shell.mjs";

export const depth = 4;
export const opening = 128;
export const circuitSize = 192;

function camera(state) {
  const blank = () => new Float64Array(state.light.length);
  return {
    state,
    light: blank(),
    history: Array.from({ length: depth }, blank),
    next: 0,
  };
}

function receive(view) {
  const { state, light, history, next } = view;
  step(state);
  const old = history[next];
  for (let i = 0; i < light.length; i++) {
    light[i] += state.light[i] - old[i];
  }
  old.set(state.light);
  view.next = (next + 1) % depth;
}

export function advance(run, contacts) {
  for (let i = 0; i < contacts; i++) {
    receive(run.live);
    if (run.control) receive(run.control);
    run.at++;
  }
  return run;
}

export function begin(graph = sphere(), options = {}) {
  const run = { at: 0, live: camera(prepare(graph, options)), control: null };
  if (options.reverseInlets?.length) {
    run.reverseInlets = options.reverseInlets.toSorted((a, b) => a - b);
  }
  return advance(run, opening);
}

function sample(view, site) {
  const { state, light } = view;
  const bands = [0, 0, 0];
  for (let i = 0; i < light.length; i++) bands[i % 3] += light[i];
  return {
    totals: inspect(state),
    bands,
    patch: site === null ? null : trace(state, site),
  };
}

// A fresh failure needs an arriving impulse. Once the last heat or
// shock is spent, the remaining radiation cannot trigger another loss.
function contrast(live, control) {
  let failures = 0, released = 0, red = 0;
  for (let i = 0; i < live.graph.M; i++) {
    if (
      live.broken[i] && !control.broken[i]
    ) {
      failures++;
      released += live.discharge[i];
    }
    red += live.beam[3 * i];
  }
  const sum = (a, b) => a + b;
  const impulse = live.shock.reduce(sum, 0) + live.heat.reduce(sum, 0);
  const equal = (a, b) => a.every((x, i) => x === b[i]);
  const sameFlow = equal(live.fluid, control.fluid) &&
    equal(live.fall, control.fall) && equal(live.vane, control.vane);
  const sameMaterial = [
    "jig",
    "x",
    "seat",
    "broken",
    "bound",
    "mobile",
    "work",
    "load",
  ].every(
    (key) => live[key] === control[key] || equal(live[key], control[key]),
  );
  const status = failures
    ? (impulse ? "quake, impulse in flight" : "quake, arrested")
    : !impulse && sameFlow && sameMaterial && !live.broken.some(Boolean)
    ? "quiet"
    : !impulse
    ? "altered"
    : "unresolved";
  return { failures, released, impulse, red, sameFlow, sameMaterial, status };
}

export function reading(run) {
  const { live, control, at } = run;
  const { graph, site } = live.state;
  const frame = {
    model: live.state.model,
    side: graph.side,
    at,
    exposure: depth,
    live: sample(live, site),
  };
  if (control) {
    frame.control = sample(control, site);
    frame.fracture = contrast(live.state, control.state);
    let changed = 0;
    for (let i = 0; i < live.light.length; i += 3) {
      if (
        live.light[i] !== control.light[i] ||
        live.light[i + 1] !== control.light[i + 1] ||
        live.light[i + 2] !== control.light[i + 2]
      ) changed++;
    }
    frame.changed = changed;
  }
  return frame;
}

// Use a complete new exposure for both continuations. The view stays
// at its chosen orientation even when the user strikes while frozen.
export function strike(run, site) {
  if (run.control) throw Error("Reset for another punch");
  const { state } = run.live;
  const contact = { model: state.model, side: state.graph.side, at: run.at };
  if (run.reverseInlets) contact.reverseInlets = [...run.reverseInlets];
  const before = sample(run.live, site);
  const untouched = copy(state);
  punch(state, site);
  run.control = camera(untouched);
  advance(run, depth);
  return { site, contact, before, after: reading(run) };
}
