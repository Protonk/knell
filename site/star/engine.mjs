import { face } from "./face.mjs";

export const n = 48;
const wrap = i => (i + n) % n;

// Two polar fans. The northern pair at the scar admits the other diagonal.
export function shell(scar = 0, aligned = true) {
  const north = n, south = n + 1;
  const triangles = [];
  const before = wrap(scar - 1), after = wrap(scar + 1);
  for (let i = 0; i < n; i++) {
    const j = wrap(i + 1);
    triangles.push([south, j, i]);
    if (!aligned || (i !== before && i !== scar)) triangles.push([north, i, j]);
  }
  if (aligned) triangles.push([north, before, after], [before, scar, after]);
  return triangles;
}

export function prepare({ scar = 0, aligned = true, shutter = true } = {}) {
  const triangles = shell(scar, aligned);
  const bridge = triangles.some(t => t.includes(wrap(scar - 1)) && t.includes(wrap(scar + 1)));
  return {
    angle: 0, pulse: 0, phase: "receive",
    site: null, contact: null, gate: "sealed",
    heat: Array(n).fill(0).map((_, i) => Number(i === scar)),
    anchor: scar, aligned: bridge, shutter, bond: 12,
    tooth: 1, track: -1,
    beam: [1, 1, 1],
  };
}

export function punch(state, i) {
  if (state.site !== null || !Number.isInteger(i) || i < 0 || i >= n) {
    throw RangeError("Need an untouched patch address");
  }
  const { angle, pulse, phase } = state;
  const next = structuredClone(state);
  next.site = i;
  next.contact = { angle, pulse, phase, socket: wrap(i + angle) };
  next.heat[i]++;
  return next;
}

function facing(s) {
  return wrap(s.pulse - s.angle);
}

export function legal(s) {
  if (!s.beam[2] || !s.beam[1]) return [];
  if (s.phase === "slip") return ["slip"];
  if (s.phase === "send") return ["send"];
  if (s.gate === "open") return ["release"];
  if (s.gate === "primed") {
    const actions = [];
    if (s.aligned && s.heat[facing(s)]) actions.push("bridge");
    if (s.shutter && s.beam[0] > 0) actions.push("close");
    return actions;
  }
  if (facing(s) === s.anchor && s.heat[facing(s)] >= 2 && s.gate === "sealed") return ["prime"];
  return ["receive"];
}

export function apply(state, action) {
  if (!legal(state).includes(action)) throw RangeError("Unavailable " + action);
  const s = structuredClone(state);
  switch (action) {
    case "prime": {
      const donor = facing(s);
      s.pulse = wrap(s.pulse + s.track);
      const receiver = facing(s);
      const exchange = face(s.heat[donor], s.heat[receiver]);
      s.heat[donor] = exchange.left;
      s.heat[receiver] = exchange.right;
      s.gate = "primed";
      break;
    }
    case "bridge":
      s.gate = "open";
      break;
    case "close":
      s.beam[0]--;
      s.heat[facing(s)]++;
      s.gate = "locked";
      s.phase = "slip";
      break;
    case "release": {
      const exchange = face(s.bond, s.beam[0]);
      s.bond = exchange.left;
      s.beam[0] = exchange.right;
      s.gate = "spent";
      s.phase = "slip";
      break;
    }
    case "receive":
      s.pulse = wrap(s.pulse + s.track);
      s.phase = "slip";
      break;
    case "slip":
      s.angle = wrap(s.angle + s.tooth);
      s.phase = "send";
      break;
    case "send":
      s.phase = "receive";
      break;
  }
  return s;
}

export function replay(state, preference = "forward") {
  const choices = legal(state);
  return preference === "close" && choices.includes("close") ? "close" : choices[0];
}

export function inspect(s) {
  const total = s.bond + s.beam.reduce((a,b) => a+b)
    + s.heat.reduce((a,b) => a+b);
  return { quake: s.bond < 8, quiet: s.bond >= 8 && (s.site !== s.anchor || s.gate === "locked"), total };
}

export function view(s) {
  const cells = s.heat.map((heat, i) => ({
    flaw: i === s.anchor ? 1 : 0,
    heat,
    strain: i === s.anchor ? s.bond - 8 : 0,
    light: i === facing(s) ? [...s.beam] : [0, 0, 0],
  }));
  return { n, angle: s.angle * 2 * Math.PI / n, pulse: s.pulse, cells };
}
