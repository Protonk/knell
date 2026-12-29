import { n, prepare, view } from "./engine.mjs";
import { circuit, compare, receipt } from "./circuit.mjs";
import { createGlass } from "./glass.mjs";

const find = selector => document.querySelector(selector);
const canvas = find("canvas");
function mount() {
  try {
    return createGlass(canvas);
  } catch (error) {
    console.error(error);
    return null;
  }
}
let glass = mount();
const dialog = find("dialog");
const sum = array => array.reduce((a, b) => a + b, 0);
const names = { control: "Control", close: "Closure", forward: "Forward" };
const opening = circuit(prepare());
let trial, selected, running, frames, position, previous;
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;

function record() {
  const { forward, control, close } = trial;
  const { angle, phase, socket, pulse } = forward.contact;
  find("#address").textContent = "One erg to patch " + forward.site +
    " at socket " + socket + ". Tooth 0 at " + angle + ", pulse at " + pulse + " (" + phase + ").";
  const tbody = find("tbody");
  tbody.replaceChildren();
  for (const [key, r] of Object.entries(trial)) {
    if (!r) continue;
    const row = tbody.insertRow();
    const title = document.createElement("th");
    title.scope = "row";
    title.textContent = names[key];
    row.append(title);
    for (const value of [r.bond, sum(r.heat), sum(r.beam), r.total]) row.insertCell().textContent = value;
  }
  find("#difference").textContent = close ?
    "The pulse can bridge or close the passage. The bridge takes " + (control.bond - forward.bond) +
      " ergs from the bond into red light (" + forward.outcome +
      "). Closure leaves the bond intact (" + close.outcome + ")." :
    "The extra erg stays as heat on the struck patch. The control comes back " + control.outcome +
      " and the struck belt comes back " + forward.outcome + ".";
  const r = trial[selected];
  find("#history").textContent = names[selected] + " replay · " +
    (r.path.length ? r.path.join(" → ") : "no gate change") +
    ". Light bands " + r.beam.join(", ") + ".";
  find("#permalink").href = "?site=" + forward.site + "&at=" + angle + "&path=" + selected;
  find("pre").textContent = JSON.stringify(trial, null, 2);
}

// An entire turn and its successor are computed without a display. In this
// preparation the successor repeats exactly. Never loop a changing state.
function play(run, from = 0) {
  running = run;
  frames = run.contacts.map(view);
  position = from;
  previous = null;
  paint();
}

function paint() {
  if (!glass) return;
  const index = Math.floor(position);
  const here = frames[index];
  const next = frames[index + 1];
  if (!next) return glass.draw(here);
  // A tween belongs to its departure contact. Interpolate completed travel
  // across the wrap in the signed direction of each course.
  const fraction = position - index;
  const one = 2 * Math.PI / n;
  const angle = here.angle + fraction * Math.atan2(
    Math.sin(next.angle - here.angle), Math.cos(next.angle - here.angle));
  const delta = (next.pulse - here.pulse) * one;
  const pulse = here.pulse + fraction * Math.atan2(Math.sin(delta), Math.cos(delta)) / one;
  glass.draw({ ...here, angle, pulse });
}

function advance(distance) {
  position += distance;
  if (position >= frames.length - 1) {
    if (!running.returned) {
      position = frames.length - 1;
      paused = true;
    } else {
      position -= frames.length - 1;
      if (JSON.stringify(running.contacts[0]) !== JSON.stringify(running.end)) {
        return play(circuit(running.end), position);
      }
    }
  }
  paint();
}

// The projector's rate sets only how fast to read a completed trace.
function show(now) {
  if (glass && !paused && !dialog.open && previous !== null) {
    advance(Math.min(100, now - previous) / 450);
  }
  previous = now;
  requestAnimationFrame(show);
}

let runs;
function select(key, from = 0) {
  selected = key;
  const { socket } = trial.forward.contact;
  find("#event").textContent = (key === "control" ? "Untouched" :
    "+1 erg · Patch " + trial.forward.site) + " · Socket " + socket;
  find("#reading").textContent = names[key] + " · Inspect completed turn";
  find("#control").textContent = key === "control" ? "Punch" : "Control";
  find("#change").textContent = trial.close ? key === "close" ? "Bridge" : "Try closure" : "Strike scar";
  find("#instruments").hidden = false;
  record();
  play(runs[key], from);
}

function strike(start, site, key = "forward", from = 0) {
  runs = compare(start, site);
  trial = {
    control: receipt(runs.control),
    forward: receipt(runs.forward),
    close: runs.close && receipt(runs.close),
  };
  select(runs[key] ? key : "forward", from);
}

function hit(x, y) {
  if (!glass) return;
  if (trial) {
    paused = !paused;
    return;
  }
  const site = glass.pick(x, y);
  if (site === null) return;
  const index = Math.floor(position);
  strike(running.contacts[index], site, "forward", position - index);
}
// The down event fixes both the visible meridian and the receiving
// contact. Holding and then releasing cannot deliver a second erg.
canvas.addEventListener("pointerdown", event => {
  if (event.isPrimary && event.button === 0) hit(event.clientX, event.clientY);
});
canvas.addEventListener("click", event => {
  if (event.isTrusted && event.detail && "PointerEvent" in window) return;
  const b = canvas.getBoundingClientRect();
  if (!event.detail && event.clientX === 0 && event.clientY === 0) {
    hit(b.left + b.width / 2, b.top + b.height / 2);
  } else {
    hit(event.clientX, event.clientY);
  }
});
canvas.addEventListener("keydown", event => {
  if (event.repeat) return;
  if (event.key === "Enter") canvas.click();
  else if (event.key === " ") paused = !paused;
  else if (event.key === "ArrowRight") {
    paused = true;
    advance(1);
  } else return;
  event.preventDefault();
});
find("#inspect").onclick = () => dialog.showModal();
find("#again").onclick = () => {
  paused = false;
  select(selected);
};
find("#change").onclick = () => {
  if (trial.close) select(selected === "close" ? "forward" : "close");
  else strike(opening.contacts[0], 0);
};
find("#control").onclick = () => select(selected === "control" ? "forward" : "control");
find("#fresh").onclick = () => {
  trial = null;
  runs = null;
  find("#instruments").hidden = true;
  play(opening);
};
const query = new URLSearchParams(location.search);
const valid = key => /^\d+$/.test(query.get(key)) && Number(query.get(key)) < n;
if (valid("site")) {
  const start = opening.contacts[valid("at") ? Number(query.get("at")) : 0];
  const path = query.get("path");
  strike(start, Number(query.get("site")), ["close", "control"].includes(path) ? path : "forward");
} else {
  play(opening);
}
function surface() {
  find("#fallback").hidden = Boolean(glass);
  document.body.classList.toggle("still", !glass);
}
canvas.addEventListener("webglcontextlost", event => {
  event.preventDefault();
  glass = null;
  surface();
});
canvas.addEventListener("webglcontextrestored", () => {
  glass = mount();
  surface();
  paint();
});
surface();
new ResizeObserver(paint).observe(canvas);
requestAnimationFrame(show);
