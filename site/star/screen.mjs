import { home, sector } from "./orbit.mjs";
import { n, prepare, view } from "./engine.mjs";
import { circuit, compare, receipt } from "./circuit.mjs";
import * as flow from "./exposure.mjs";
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
const opening = lab ? circuit(prepare()) : flow.begin();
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

function paint() {
  if (!glass) return;
  if (!lab) {
    const { state, light } = running.live;
    const angle = position * 2 * Math.PI / flow.circuitSize;
    glass.draw(
      { graph: state.graph, light, angle },
      camera,
      target,
      !!intervention,
    );
    return;
  }
  const index = Math.floor(position);
  const here = frames[index];
  const next = frames[index + 1];
  const draw = (frame) =>
    glass.draw(
      frame,
      camera,
      selected === "control" ? null : target,
      Boolean(intervention && selected !== "control"),
    );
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
  freeze.textContent = paused ? "Release" : "Freeze";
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
  gesture = null;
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
  target = picked;
  controls();
  paint();
}

function rotate(x, y, u, v) {
  camera = glass.drag(camera, x, y, u, v);
  paint();
}

// WebKit can deliver both pointer and touch streams for one finger.
// Prefer native touch once it arrives. Only the owning stream can finish.
function beginGesture(point, time, tolerance) {
  gesture = {
    x: point.clientX,
    y: point.clientY,
    time,
    tolerance,
    moved: false,
  };
}

function move(point) {
  const g = gesture;
  const x = point.clientX, y = point.clientY;
  if (!g.moved && Math.hypot(x - g.x, y - g.y) < g.tolerance) return;
  g.moved = true;
  if (paused && glass) rotate(g.x, g.y, x, y);
  g.x = x;
  g.y = y;
}

function finish(point, time) {
  move(point);
  const g = gesture;
  gesture = null;
  if (!g.moved && time - g.time < 550) mark(point.clientX, point.clientY);
}

window.addEventListener("pointerdown", (e) => {
  if (fingers && (e.pointerType === "touch" || e.pointerType === "pen")) {
    if (gesture && e.isPrimary && gesture.pointerId === undefined) {
      gesture.pointerId = e.pointerId;
    } else {
      gesture = null;
    }
    return;
  }
  const conflict = gesture && gesture.pointerId !== e.pointerId;
  gesture = null;
  if (
    conflict || fingers || !glass || e.target !== canvas || !e.isPrimary ||
    e.button !== 0
  ) return;
  if (e.isTrusted && e.pointerType !== "touch") {
    try {
      canvas.setPointerCapture?.(e.pointerId);
    } catch {
      // Window listeners still cover releases within this document.
    }
  }
  beginGesture(e, e.timeStamp, e.pointerType === "touch" ? 10 : 5);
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
  if (owns(e)) finish(e, e.timeStamp);
});
function cancelPointer(e) {
  if (owns(e)) gesture = null;
}
window.addEventListener("pointercancel", (e) => {
  if (gesture?.pointerId === e.pointerId) gesture = null;
});
canvas.addEventListener("lostpointercapture", cancelPointer);

window.addEventListener("touchstart", (e) => {
  const prior = gesture;
  fingers = e.touches.length;
  gesture = null;
  if (fingers !== 1 || e.target !== canvas || !glass) return;
  const finger = e.touches[0];
  if (prior?.mouse) return;
  // Capture can end before touchend. Retain the ID for explicit cancellation.
  beginGesture(finger, e.timeStamp, 10);
  gesture.touchId = finger.identifier;
  gesture.pointerId = prior?.pointerId;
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
  if (!fingers && finger) finish(finger, e.timeStamp);
  gesture = null;
});
window.addEventListener("touchcancel", (e) => {
  fingers = e.touches.length;
  gesture = null;
});
window.addEventListener("blur", () => {
  gesture = null;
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
  if (paused && Object.hasOwn(arrows, e.key)) {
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
  gesture = null;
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
