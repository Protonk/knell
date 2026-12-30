import { home, sector } from "./orbit.mjs";
import { n, prepare, view } from "./engine.mjs";
import { circuit, compare, receipt } from "./circuit.mjs";
import * as flow from "./exposure.mjs?v=4";
import { centre, sphere } from "./shell.mjs";
import { createGlass } from "./glass.mjs";

const find = (selector) => document.querySelector(selector);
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
const sum = (array) => array.reduce((a, b) => a + b, 0);
const names = { control: "Control", close: "Closure", forward: "Forward" };
const query = new URLSearchParams(location.search);
const lab = query.has("lab") || query.has("site");
const requested = query.get("model");
const model = requested === "B" || requested === "legacy" ? requested : "A";
const graph = lab ? null : sphere();
function address(value) {
  return /^(0|[1-9]\d*)$/.test(value) && Number(value) < graph.M;
}
function inlets() {
  const values = query.getAll("reverse");
  if (!values.length || lab) return [];
  if (values.length !== 1 || (requested !== null && requested !== "A")) {
    return null;
  }
  if (query.getAll("model").length > 1) return null;
  const sites = values[0].split(",");
  if (new Set(sites).size !== sites.length || !sites.every(address)) {
    return null;
  }
  return sites.map(Number);
}
const reverseInlets = inlets();
const opening = lab
  ? circuit(prepare())
  : flow.begin(graph, { model, reverseInlets: reverseInlets ?? [] });
let trial, selected, running, frames, position, previous;
let paused;

function record() {
  const { forward, control, close } = trial;
  const { angle, phase, socket, pulse } = forward.contact;
  find("#address").textContent = "One erg to patch " + forward.site +
    " at socket " + socket + ". Tooth 0 at " + angle + ", pulse at " + pulse +
    " (" + phase + ").";
  const tbody = find("tbody");
  tbody.replaceChildren();
  for (const [key, r] of Object.entries(trial)) {
    if (!r) continue;
    const row = tbody.insertRow();
    const title = document.createElement("th");
    title.scope = "row";
    title.textContent = names[key];
    row.append(title);
    for (const value of [r.bond, sum(r.heat), sum(r.beam), r.total]) {
      row.insertCell().textContent = value;
    }
  }
  find("#difference").textContent = close
    ? "The pulse can bridge or close the passage. The bridge takes " +
      (control.bond - forward.bond) +
      " ergs from the bond into red light (" + forward.outcome +
      "). Closure leaves the bond intact (" + close.outcome + ")."
    : "The extra erg stays as heat on the struck patch. The control comes back " +
      control.outcome +
      " and the struck belt comes back " + forward.outcome + ".";
  const r = trial[selected];
  find("#history").textContent = names[selected] + " replay · " +
    (r.path.length ? r.path.join(" → ") : "no gate change") +
    ". Light bands " + r.beam.join(", ") + ".";
  find("#permalink").href = "?site=" + forward.site + "&at=" + angle +
    "&path=" + selected +
    (target ? "&point=" + target.point.join(",") : "");
  find("pre").textContent = JSON.stringify({ intervention, ...trial }, null, 2);
}

// Only the belt experiment has an exactly repeating successor.
function play(run, from = 0) {
  running = run;
  frames = run.contacts.map(view);
  position = from;
  previous = null;
  paint();
}

const marker = find("#mark");
function paint() {
  if (!glass) return;
  function draw(frame) {
    glass.draw(frame, camera);
    const projected = target && selected !== "control" &&
      glass.project(target.point);
    marker.hidden = !projected?.visible;
    if (marker.hidden) return;
    marker.classList.toggle("struck", Boolean(intervention));
    marker.style.left = projected.x + "px";
    marker.style.top = projected.y + "px";
  }
  if (!lab) {
    const { state, light } = running.live;
    const angle = position * 2 * Math.PI / flow.circuitSize;
    return draw({ graph: state.graph, light, angle });
  }
  const index = Math.floor(position);
  const here = frames[index];
  const next = frames[index + 1];
  if (!next) return draw(here);
  // A tween belongs to its departure contact. Interpolate completed travel
  // across the wrap in the signed direction of each course.
  const fraction = position - index;
  const one = 2 * Math.PI / n;
  const angle = here.angle + fraction * Math.atan2(
        Math.sin(next.angle - here.angle),
        Math.cos(next.angle - here.angle),
      );
  const delta = (next.pulse - here.pulse) * one;
  const pulse = here.pulse +
    fraction * Math.atan2(Math.sin(delta), Math.cos(delta)) / one;
  draw({ ...here, angle, pulse });
}

function advance(distance) {
  if (!lab) {
    const end = position + distance;
    flow.advance(running, Math.floor(end) - Math.floor(position));
    position = end % flow.circuitSize;
    paint();
    return;
  }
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

// The camera makes one turn per 192 encounters. Interpolation changes
// the angle only. Each departure is computed once, including on slow frames.
function show(now) {
  if (glass && !paused && !dialog.open && previous !== null) {
    const interval = lab ? 450 : 112.5;
    advance(Math.min(100, now - previous) / interval);
  }
  previous = now;
  requestAnimationFrame(show);
}

let runs;
function select(key, from = 0) {
  selected = key;
  const { socket } = trial.forward.contact;
  find("#event").textContent =
    (key === "control" ? "Untouched" : "+1 erg · Patch " + trial.forward.site) +
    " · Socket " + socket;
  find("#reading").textContent = names[key] + " · Inspect completed turn";
  find("#control").textContent = key === "control" ? "Punch" : "Control";
  find("#change").textContent = trial.close
    ? key === "close" ? "Bridge" : "Try closure"
    : "Strike scar";
  find("#instruments").hidden = false;
  record();
  play(runs[key], from);
}

function strikeBelt(start, site, key = "forward", from = 0) {
  runs = compare(start, site);
  intervention = {
    site,
    point: target?.point ?? null,
    contact: runs.forward.contacts[0].contact,
  };
  armed = false;
  controls();
  trial = {
    control: receipt(runs.control),
    forward: receipt(runs.forward),
    close: runs.close && receipt(runs.close),
  };
  select(runs[key] ? key : "forward", from);
}

const freeze = find("#freeze"), punch = find("#punch");
let camera, target, armed, intervention, gesture;
let fingers = 0;
const current = () => running.contacts[Math.floor(position)];

export function read() {
  return structuredClone({
    mode: lab ? "lab" : "flow",
    camera,
    target,
    armed,
    frozen: paused,
    record: intervention,
    state: lab ? current() : flow.reading(running),
    position,
    trial,
  });
}

Object.defineProperty(canvas, "read", { value: read });

function controls() {
  freeze.textContent = paused ? "Release" : "Command";
  punch.textContent = armed ? "Punch" : "Arm";
  punch.disabled = armed && !target;
  punch.hidden = Boolean(intervention);
  document.body.classList.toggle("frozen", paused);
  document.body.classList.toggle("armed", armed);
}

function reset() {
  gesture = null;
  fingers = 0;
  camera = home();
  armed = false;
  target =
    intervention =
    trial =
    runs =
    selected =
      null;
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  find("#instruments").hidden = true;
  controls();
  if (lab) return play(opening);
  running = structuredClone(opening);
  position = 0;
  previous = null;
  paint();
}

freeze.onclick = () => {
  cancel();
  paused = !paused;
  previous = null;
  controls();
};
punch.onclick = () => {
  if (intervention || !glass || gesture || fingers) return;
  if (!armed) {
    armed = true;
    controls();
    canvas.focus({ preventScroll: true });
  } else if (target && lab) {
    strikeBelt(current(), target.site, "forward", position % 1);
  } else if (target) {
    intervention = {
      point: target.point,
      ...flow.strike(running, target.site),
    };
    armed = false;
    previous = null;
    controls();
    paint();
  }
};
find("#fresh").onclick = reset;

function mark(x, y) {
  if (!armed || !glass) return;
  const picked = glass.pick(x, y);
  if (!picked) return;
  const first = !target;
  target = picked;
  if (first) controls();
  paint();
}

function rotate(x, y, u, v) {
  camera = glass.drag(camera, x, y, u, v);
  paint();
}

// WebKit can deliver both pointer and touch streams for one finger.
// Prefer native touch once it arrives. Only the owning stream can finish.
function beginGesture(point) {
  if (!armed && !paused) return;
  gesture = { x: point.clientX, y: point.clientY, prior: target };
  if (armed) mark(gesture.x, gesture.y);
}
function move(point) {
  const x = point.clientX, y = point.clientY;
  if (x === gesture.x && y === gesture.y) return;
  if (armed) mark(x, y);
  else if (paused && glass) rotate(gesture.x, gesture.y, x, y);
  gesture.x = x;
  gesture.y = y;
}
function cancel() {
  const prior = gesture?.prior;
  gesture = null;
  if (armed && prior !== undefined && target !== prior) {
    target = prior;
    controls();
    paint();
  }
}

window.addEventListener("pointerdown", (e) => {
  if (fingers && (e.pointerType === "touch" || e.pointerType === "pen")) {
    if (gesture && e.isPrimary && gesture.pointerId === undefined) {
      gesture.pointerId = e.pointerId;
    } else {
      cancel();
    }
    return;
  }
  if (gesture) {
    cancel();
    return;
  }
  if (
    fingers || !glass || e.target !== canvas || !e.isPrimary ||
    e.button !== 0
  ) return;
  if (!armed && !paused) return;
  if (e.isTrusted && e.pointerType !== "touch") {
    try {
      canvas.setPointerCapture?.(e.pointerId);
    } catch {
      // Window listeners still cover releases within this document.
    }
  }
  beginGesture(e);
  if (!gesture) return;
  gesture.pointerId = e.pointerId;
  gesture.mouse = e.pointerType === "mouse";
});

function owns(e) {
  return gesture && gesture.touchId === undefined &&
    gesture.pointerId === e.pointerId;
}
window.addEventListener("pointermove", (e) => {
  if (owns(e)) move(e);
});
window.addEventListener("pointerup", (e) => {
  if (!owns(e)) return;
  move(e);
  gesture = null;
});
function cancelPointer(e) {
  if (owns(e)) cancel();
}
window.addEventListener("pointercancel", (e) => {
  if (gesture?.pointerId === e.pointerId) cancel();
});
canvas.addEventListener("lostpointercapture", cancelPointer);

window.addEventListener("touchstart", (e) => {
  fingers = e.touches.length;
  if (fingers !== 1 || e.target !== canvas || !glass || gesture?.mouse) {
    cancel();
    return;
  }
  const finger = e.touches[0];
  // Keep the original rollback point when upgrading a pointer.
  if (!gesture) beginGesture(finger);
  if (gesture) gesture.touchId = finger.identifier;
}, { passive: true });

function changed(e) {
  if (gesture?.touchId === undefined) return;
  return Array.from(e.changedTouches).find((t) =>
    t.identifier === gesture.touchId
  );
}
window.addEventListener("touchmove", (e) => {
  const finger = changed(e);
  if (finger) move(finger);
}, { passive: true });
window.addEventListener("touchend", (e) => {
  fingers = e.touches.length;
  const finger = changed(e);
  if (!fingers && finger) {
    move(finger);
    gesture = null;
  } else cancel();
});
window.addEventListener("touchcancel", (e) => {
  fingers = e.touches.length;
  cancel();
});
window.addEventListener("blur", () => {
  cancel();
  fingers = 0;
});
canvas.oncontextmenu = (e) => e.preventDefault();

const arrows = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
globalThis.addEventListener("keydown", (e) => {
  if (dialog.open || !glass || e.altKey || e.ctrlKey || e.metaKey) return;
  const b = canvas.getBoundingClientRect();
  const x = b.left + b.width / 2, y = b.top + b.height / 2;
  if (!armed && paused && Object.hasOwn(arrows, e.key)) {
    const [dx, dy] = arrows[e.key];
    const step = Math.min(b.width, b.height) * .06;
    rotate(x, y, x + step * dx, y + step * dy);
  } else if (e.key === " " && !e.target.closest("button")) {
    if (!e.repeat) freeze.click();
  } else if (e.key === "Enter" && e.target === canvas) {
    if (!e.repeat) mark(x, y);
  } else if (!e.repeat && e.key.toLowerCase() === "r") reset();
  else if (!e.repeat && e.key.toLowerCase() === (armed ? "p" : "a")) {
    punch.click();
  } else return;
  e.preventDefault();
});
find("#inspect").onclick = () => dialog.showModal();
find("#again").onclick = () => {
  select(selected);
};
find("#change").onclick = () => {
  if (trial.close) select(selected === "close" ? "forward" : "close");
  else {
    target = null;
    strikeBelt(opening.contacts[0], 0);
  }
};
find("#control").onclick = () =>
  select(selected === "control" ? "forward" : "control");
reset();
// A worked example opens before the strike. Reset clears the suggested aim.
if (!lab && query.has("hold")) {
  paused = true;
  const aims = query.getAll("aim");
  if (reverseInlets && aims.length === 1 && address(aims[0])) {
    const site = Number(aims[0]);
    const point = centre(site, graph.side);
    if (glass?.project(point)?.visible) {
      target = { site, point };
      armed = true;
    }
  }
  controls();
  paint();
}
const valid = (key) =>
  /^\d+$/.test(query.get(key)) && Number(query.get(key)) < n;
if (valid("site")) {
  const start = opening.contacts[valid("at") ? Number(query.get("at")) : 0];
  const path = query.get("path");
  const point = query.get("point")?.split(",").map(Number);
  if (
    point?.length === 3 && point.every(Number.isFinite) &&
    Math.abs(Math.hypot(...point) - 1) < 1e-10 &&
    sector(point, n) === Number(query.get("site"))
  ) {
    target = { site: Number(query.get("site")), point };
  }
  strikeBelt(
    start,
    Number(query.get("site")),
    ["close", "control"].includes(path) ? path : "forward",
  );
}
function surface() {
  find("#fallback").hidden = Boolean(glass);
  document.body.classList.toggle("still", !glass);
}
canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  glass = null;
  cancel();
  marker.hidden = true;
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
