import { horizon, square } from "../../star/square.mjs";
import {
  binding,
  erg,
  history,
  inventory,
  moves,
} from "../../star/specimen.mjs";

const $ = (id) => document.getElementById(id);
const text = (id, value) => $(id).textContent = value;
const sum = (ns) => ns.reduce((a, b) => a + b, 0);
const list = (ns) => ns.length ? ns.join(", ") : "open";
const verdict = {
  never: "Never",
  forced: "Certain",
  possible: "Either",
  open: "Open",
};
const corner = (t) => t.model + "-" + t.approach;
const title = (t) =>
  t.model + (t.approach === "alone" ? " · Alone" : " · Encounter");
const covered = "A-contact";
const question = square();
const trials = new Map(question.trials.map((t) => [corner(t), t]));
const first = "B-contact";
let shown = false;
let trial, runKey, path, setup, frame;
Object.defineProperty(document.querySelector("main"), "read", {
  value: () => structuredClone(question),
});

function drawSquare() {
  for (const [name, t] of trials) {
    const cover = name === covered && !shown;
    const label = cover ? "Reveal" : verdict[t.hit.verdict];
    const button = $(name);
    button.textContent = label;
    button.setAttribute("aria-label", title(t) + ", " + label);
    button.setAttribute("aria-pressed", String(t === trial));
    button.classList.toggle("covered", cover);
  }
  const { prediction, observed } = question;
  const guess = prediction === null
    ? "Mixed outcomes prevent a yes-or-no prediction."
    : `An even number of certain losses would predict “${
      prediction ? "Certain" : "Never"
    }”.`;
  if (!shown) {
    text("prediction", guess + " What will happen in A?");
  } else {
    const actual = verdict[trials.get(covered).hit.verdict];
    text(
      "prediction",
      `A with the visitor gives “${actual}”. ` +
        (prediction === null || observed === null
          ? "A binary prediction would discard an alternative."
          : prediction === observed
          ? "The parity prediction holds here."
          : "The parity prediction fails here."),
    );
  }
  $("cover").hidden = !shown;
  $("difference").hidden = !shown;
  drawFork(shown && question.fork);
  if (!shown) {
    $("recoded").replaceChildren();
    text("interaction", "");
    text("miss", "");
    return;
  }
  const yesNo = (bit) => bit === null ? "Open" : bit ? "Yes" : "No";
  const recode = (label, test) =>
    row(label, yesNo(test.prediction), yesNo(test.observed));
  $("recoded").replaceChildren(
    recode("Can it happen?", question.can),
    recode("Must it happen?", question.must),
  );
  text(
    "interaction",
    `Subtract control openings from punched openings. Compare encounter minus alone for each row. Subtract A’s difference from B’s. The possible results in openings are ${
      list(question.residual)
    }.`,
  );
  const missed = (model) =>
    verdict[question.misses.find((t) => t.model === model).hit.verdict];
  text(
    "miss",
    `Let the visitor pass without touching. With a punch the verdict is “${
      missed("A")
    }” for A and “${missed("B")}” for B.`,
  );
}

function drawFork(fork) {
  $("compare").hidden = $("fork").hidden = !fork;
  if (!fork) {
    $("remnants").replaceChildren();
    text("split", "");
    text("totals", "");
    return;
  }
  const { prefix, sky, away, rows } = fork;
  const t = trials.get(corner(fork));
  text(
    "split",
    `In ${t.model} with a visitor, two paths share the first ${prefix} moves. A grain repairs the middle jaw. Follow the last loose grain as it escapes or takes the second seat.`,
  );
  const table = rows.map(({ teeth, verdict: result, pathIndex }) => {
    const tr = row("", ...teeth, verdict[result]);
    const button = document.createElement("button");
    const next = t.hit.paths[pathIndex].steps[prefix + 1].action;
    button.textContent = next.startsWith("escape") ? "Escape" : "Seat";
    button.setAttribute(
      "aria-label",
      button.textContent + " from move " + prefix,
    );
    button.onclick = () => {
      select(t, "hit", pathIndex, prefix);
      $("next").focus({ preventScroll: true });
      $("specimen").scrollIntoView({ block: "start" });
    };
    tr.cells[0].append(button);
    return tr;
  });
  $("remnants").replaceChildren(...table);
  const lengths = rows.map(({ pathIndex }) =>
    t.hit.paths[pathIndex].steps.length - 1
  );
  text(
    "totals",
    `The paths reach rest in ${
      lengths.join(" and ")
    } moves. Each has shed ${away} ${
      away === 1 ? "grain" : "grains"
    } and emitted ${sky[0]} red, ${sky[1]} green and ${
      sky[2]
    } blue quanta in total.`,
  );
}

function row(name, ...values) {
  const tr = document.createElement("tr");
  const th = document.createElement("th");
  th.scope = "row";
  th.textContent = name;
  tr.append(th);
  for (const value of values) tr.insertCell().textContent = value;
  return tr;
}

function ledger(s, book, label) {
  const { stock, teeth, loose, packet, pulse, sky, away } = s;
  text("ledger-title", title(trial) + " · " + label);
  $("stores").replaceChildren(
    row("Loading supply", stock, stock * binding),
    row("In the jaws", sum(teeth), 0),
    row("Loose", sum(loose), sum(loose) * binding),
    row(
      "Visitor",
      packet?.grains ?? 0,
      packet ? packet.grains * binding + packet.energy : 0,
    ),
    row("Impulse", "—", sum(pulse)),
    row("Escaped grains", away, away * binding),
    row("Escaped light", "—", sum(sky)),
    row("Total", book.grains, book.energy),
  );
  text(
    "escaped",
    `Escaped light in quanta is ${sky[0]} red, ${sky[1]} green and ${
      sky[2]
    } blue. A free grain carries ${binding} quanta. Closing a seat releases that amount.`,
  );
}

// The circles count seated grains. Each socket shows one place for
// a grain, while the pulse arrows point to the three receiving parts.
function diagram(step, label) {
  const { state: s, supported, restorable } = step;
  const book = inventory(s);
  const { teeth, pulse, packet, loose } = s;
  const state = !s.load
    ? "loading"
    : supported
    ? "held"
    : restorable
    ? "gap"
    : "lost";
  const status = {
    loading: "No load yet",
    held: "Supported",
    gap: "Repair possible",
    lost: "Lost for good",
  }[state];
  text("support", status);
  $("support").dataset.state = state;
  text("inventory", `${book.grains} grains · ${book.energy} quanta`);
  text(
    "diagram-text",
    `${label}. ${status}. The cap carries ${pulse[0]} quanta. ` +
      ["Middle", "Deep"].map((name, k) =>
        `${name} jaw has ${teeth[k]} seated and ${loose[k]} loose, with ${
          pulse[k + 1]
        } quanta of impulse.`
      ).join(" ") +
      (packet
        ? ` The visitor is ${packet.distance} approach steps away and carries a grain and ${packet.energy} quanta of impulse.`
        : ""),
  );
  const ink = "#254964";
  const grain = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#efb16d" stroke="#793b1c" stroke-width="1.3"/>
    <circle cx="${x - r * .2}" cy="${y - r * .2}" r="${
      r * .55
    }" fill="#ffd899"/>`;
  const rail = (y, h) =>
    `<g stroke="${ink}">
    <rect x="104" y="${y}" width="144" height="${h}" fill="url(#hatch)"/>
    <rect x="101" y="${y + h - 3}" width="150" height="3" fill="${ink}"/></g>`;
  function jaw(k, y) {
    const n = teeth[k];
    let shape = "";
    for (let j = 0; j < 2; j++) {
      const x = 145 + 62 * j;
      shape += `<g transform="translate(${x} ${y})">
        <path d="M-20 -25V-15H-13M20 -25V-15H13 M-20 24V15H-13 M20 24V15H13" stroke="${ink}" stroke-width="2" fill="none"/>
        ${
        j < n
          ? `<path d="M-10 -25V-12L-15 -6V6L-10 12V24H10V12L15 6V-6L10 -12V-25Z" fill="${ink}"/>
          <circle r="12.2" stroke="#bad1db" fill="none"/>${grain(0, 0, 9.2)}`
          : `<circle r="12" fill="white" stroke="#7b919f" stroke-width="1.3" stroke-dasharray="3 3"/>`
      }
        </g>`;
    }
    return shape + `<text x="266" y="${y - 2}">${n} seated</text>
      <text x="266" y="${y + 15}" class="note">${loose[k]} loose</text>`;
  }
  function location(name, k, y) {
    const q = pulse[k];
    return `<text x="13" y="${y - 2}">${name}</text>
      <text x="13" y="${y + 14}" class="note ${q ? "warm" : ""}">${q} q</text>
      ${
      q
        ? `<path d="M70 ${y}h28" stroke="#ac481a" stroke-width="2" marker-end="url(#point)"/>`
        : `<path d="M70 ${y}h26" stroke="#9fb2bf"/>`
    }`;
  }
  const visitor = packet
    ? `<text x="340" y="17" text-anchor="end" class="note">Visitor · ${packet.energy} q</text>
      <path d="M334 31H257L234 46" fill="none" stroke="#ac481a" stroke-dasharray="4 3" marker-end="url(#point)"/>
      ${grain(237 + packet.distance * 43, 31, 7)}`
    : "";
  $("cut").innerHTML = `<text x="13" y="23" class="note">Impulse (q)</text>
    <text x="176" y="18" text-anchor="middle">${
    s.load ? "Load " + s.load : "Unloaded"
  }</text>
    ${
    s.load
      ? `<path d="M176 24V46" stroke="${ink}" stroke-width="2"/>
      <path d="M171 39L176 48L181 39" fill="${ink}"/>`
      : ""
  }
    ${visitor}
    ${jaw(0, 96)}${jaw(1, 156)}
    ${rail(49, 22)}${rail(120, 11)}${rail(180, 15)}
    <path d="M94 196H258" stroke="${ink}"/>
    <text x="266" y="57">${s.locked ? "Locked" : "Unlocked"}</text>
    <text x="266" y="73" class="note">${s.stock} in store</text>
    ${location("Cap", 0, 59)}${location("Middle", 1, 96)}${
    location("Deep", 2, 156)
  }
    <text x="176" y="214" text-anchor="middle" class="note">One erg = ${erg} quanta</text>`;
  ledger(s, book, label);
}

const names = {
  unloaded: "All seats are empty",
  lock: "The loading throat locks",
  "apply load": "Apply the load",
  approach: "The visitor draws closer",
  contact: "The visitor delivers a grain and an impulse",
  miss: "The visitor passes by",
  cap: "The cap passes half the impulse down",
};
function actionLabel(action) {
  if (names[action]) return names[action];
  const [move, level] = action.split(" ");
  return ({
    admit: `Load the ${level} jaw`,
    open: `The ${level} jaw opens`,
    escape: `A grain escapes from the ${level} jaw`,
    seat: `A grain seats in the ${level} jaw`,
    pass: `The impulse leaves the ${level} jaw`,
  })[move] ?? action;
}

function show(n) {
  const initial = setup.length - Number(runKey === "control");
  const relative = n - initial;
  const loading = relative < 0;
  const step = loading ? setup[n] : path.steps[relative];
  const last = initial + path.steps.length - 1;
  frame = n;
  $("step").max = last;
  $("step").value = n;
  $("previous").disabled = n === 0;
  $("next").disabled = n === last;
  const label = loading
    ? `Loading ${n}`
    : relative
    ? `Move ${relative}`
    : runKey === "hit"
    ? "Punch"
    : "Control";
  const name = relative === 0
    ? runKey === "hit"
      ? `The cap receives ${erg} quanta`
      : "Leave the cap untouched"
    : actionLabel(step.action);
  let message = label + " · " + name + ".";
  const event = relative > 0
    ? moves(path.steps[relative - 1].state).find((e) =>
      e.action === step.action
    )
    : step;
  if (event?.paid) message += ` Opening costs ${event.paid} quanta.`;
  if (event?.released) message += ` Binding releases ${event.released} quanta.`;
  text("action", message);
  $("step").setAttribute("aria-valuetext", message);
  let next;
  if (loading) {
    next = "Before the trial. Follow the grains through the loading throat.";
  } else if (n === last) {
    next = path.loop === null
      ? "This path stops here. No move remains."
      : `This state repeats move ${path.loop}. The circuit can continue.`;
  } else {
    const following = path.steps[relative + 1].action;
    const other = moves(step.state).find((e) => e.action !== following);
    next = "Next · " + actionLabel(following) + ".";
    if (other) {
      next += " Another legal move · " + actionLabel(other.action) + ".";
    }
  }
  text("choices", next);
  diagram(step, label);
}

function choosePath(move = 0) {
  path = trial[runKey].paths[Number($("route").value)];
  $("back").hidden = !(shown && question.fork && path.label);
  show(setup.length - Number(runKey === "control") + move);
}

function select(t, key = "hit", pathIndex, move = 0) {
  trial = t;
  runKey = key;
  drawSquare();
  text("trial", title(t));
  text("comparison", title(t) + " · All paths");
  $("accounts").replaceChildren(
    row("Punch", verdict[t.hit.verdict], list(t.hit.counts)),
    row("Control", verdict[t.control.verdict], list(t.control.counts)),
  );
  text(
    "excess",
    `Paid openings over ${horizon} moves, punch minus control, give ${
      list(t.excess)
    }.`,
  );
  const test = t[key];
  const hit = key === "hit";
  for (const id of ["hit", "control"]) {
    $(id).setAttribute("aria-pressed", String(id === key));
  }
  text("start", hit ? "Punch" : "Control");
  text(
    "search",
    `${
      hit ? "Punch" : "Control"
    } · ${test.nodes} states, ${test.edges} legal moves, ${test.resting} resting states.`,
  );
  const open = test.paths.length === 0;
  $("ledger").hidden = open;
  $("back").hidden = true;
  for (
    const el of document.querySelectorAll(
      "#specimen figure, .route, .transport, .stops",
    )
  ) el.hidden = open;
  text("choices", "");
  if (open) {
    text("action", "The search is unfinished. No example is available.");
    return;
  }
  setup = history({ model: t.model, approach: t.approach });
  const options = test.paths.map((p, i) => {
    const label = p.loss ? "Permanent loss" : "Avoids loss";
    return new Option(p.label ?? label + (p.loop === null ? "" : " · loop"), i);
  });
  $("route").replaceChildren(...options);
  $("route").selectedIndex = pathIndex ??
    Math.max(0, test.paths.findIndex((p) => p.loss));
  $("route").disabled = options.length === 1;
  choosePath(move);
}

$("route").onchange = () => choosePath();
$("step").oninput = (e) => show(Number(e.target.value));
$("load").onclick = () => show(0);
$("start").onclick = () => choosePath();
$("end").onclick = () => show(Number($("step").max));
$("next").onclick = () => show(frame + 1);
$("previous").onclick = () => show(frame - 1);
$("hit").onclick = () => select(trial);
$("control").onclick = () => select(trial, "control");
$("cover").onclick = () => {
  shown = false;
  select(trials.get(first));
  $(covered).focus();
};
for (const [name, t] of trials) {
  $(name).onclick = () => {
    if (name === covered) shown = true;
    select(t);
  };
}

for (const model of ["A", "B"]) {
  const before = history({ model }).find((step) => step.action === "lock");
  const count = sum(before.state.teeth);
  text(model + "-label", count + (count === 1 ? " grain" : " grains"));
}
text(
  "intro",
  "A and B differ in how many grains enter before the throat locks. Pick a square to trace a one-erg punch.",
);
text(
  "key",
  "Either means one path leads to permanent loss and another avoids it.",
);
text("horizon", horizon);
select(trials.get(first));
$("error").hidden = true;
document.querySelector("main").hidden = false;
