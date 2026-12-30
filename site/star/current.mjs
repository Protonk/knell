import { blank, budget, feed as seatGrains, unseat } from "./formation.mjs?v=4";
// Material headings east, north, west and south, then rising and falling.
// Three consecutive strata hold waiting arrivals. Each grain carries one erg.
export const erg = 256;
export function prepare(
  graph,
  {
    model = "A",
    reverseInlets = [],
    axis = 0,
    air = true,
    blocked = -1,
    wind = 8,
    jet = 0,
    feed = 1048576,
  } = {},
) {
  if (
    !Number.isInteger(wind) || (wind !== 0 && wind < 2) || wind > 64 ||
    !Number.isInteger(jet) || jet < 0 || jet > 64 || !Number.isInteger(feed) ||
    feed < 0 || feed > 2 ** 24 || ![0, 1].includes(axis)
  ) throw RangeError("Invalid preparation");
  if (
    !Number.isInteger(graph.M) || graph.M < 1 || graph.M > 65536 ||
    !Number.isInteger(blocked) || blocked < -1 || blocked >= graph.M ||
    typeof air !== "boolean"
  ) throw RangeError("Outside checked limits");
  if (!["A", "B", "legacy"].includes(model)) {
    throw RangeError("Unknown material");
  }
  if (
    !Array.isArray(reverseInlets) || reverseInlets.length > graph.M ||
    (model === "legacy" && reverseInlets.length)
  ) throw RangeError("Invalid inlet list");
  const M = graph.M, F = (k) => new Uint32Array(M * k);
  const s = {
    graph,
    model,
    axis,
    air,
    blocked,
    site: null,
    vane: new Uint8Array(M),
    fall: F(4),
    dest: F(4),
    fluid: F(18),
    scratch: F(18),
    ...(model === "legacy"
      ? { load: F(1).fill(3072), broken: new Uint8Array(M) }
      : blank(M, model === "B", 0)),
    discharge: F(1),
    heat: F(1),
    reserve: new Float64Array(M).fill(feed),
    beam: new Float64Array(3 * M),
    buffer: new Float64Array(3 * M),
    light: new Float64Array(3 * M),
    shock: F(4),
    backwash: F(4),
    escaped: 0,
    returned: 0,
    emitted: 0,
    received: 0,
  };
  // Only the unused feeder changes. The recipe stays outside the material.
  if (reverseInlets.length) {
    for (const i of reverseInlets) {
      if (
        !Number.isInteger(i) || i < 0 || i >= M ||
        s.jig[i] !== (model === "A" ? 1 : 2)
      ) {
        throw RangeError("Unique inlet addresses required");
      }
      s.jig[i] = 3 - s.jig[i];
    }
  }
  for (let i = 0; wind && i < M; i++) {
    s.fluid[6 * i] = wind - 2;
    s.fluid[6 * i + 1] = 2;
  }
  s.fluid[0] += jet;
  s.mass = M * wind + jet;
  s.incoming = s.mass * erg + M * (feed + (s.jig ? budget : 3072));
  return s;
}
export function copy(s) {
  const t = { ...s };
  for (const key of Object.keys(s)) {
    if (ArrayBuffer.isView(s[key])) t[key] = s[key].slice();
  }
  return t;
}
export function punch(s, i) {
  if (s.site !== null || !Number.isInteger(i) || i < 0 || i >= s.graph.M) {
    throw RangeError("One legal site required");
  }
  s.site = i;
  s.heat[i] += erg;
  s.incoming += erg;
  return s;
}
const sum = (a) => a.reduce((x, y) => x + y, 0);
export function inspect(s) {
  const mobile = sum(s.fluid),
    hopper = s.jig ? sum(s.mobile) : 0,
    bound = s.jig ? sum(s.bound) : 0,
    mass = mobile + hopper + bound,
    moving = mobile * erg,
    driver = s.jig ? sum(s.work) : 0,
    elastic = sum(s.load),
    excitation = sum(s.reserve),
    stored = elastic + excitation + driver + (bound + hopper) * erg,
    heat = sum(s.heat),
    radiation = sum(s.beam) + sum(s.shock);
  return {
    mass,
    mobile,
    hopper,
    bound,
    driver,
    elastic,
    excitation,
    hopperEnergy: hopper * erg,
    boundEnergy: bound * erg,
    released: sum(s.discharge),
    total: moving + stored + heat + radiation + s.escaped,
    incoming: s.incoming,
    escaped: s.escaped,
    returned: s.returned,
    emitted: s.emitted,
    received: s.received,
    broken: sum(s.broken),
    stored,
    heat,
    moving,
    radiation,
  };
}
export function trace(s, i) {
  const M = s.graph.M, count = (k) => sum(s.fluid.subarray(6 * k, 6 * k + 6));
  return {
    site: i,
    broken: s.broken[i],
    load: s.load[i],
    ...(s.jig
      ? {
        seat: [...s.seat.subarray(3 * i, 3 * i + 3)],
        bound: s.bound[i],
        mobile: s.mobile[i],
        work: s.work[i],
      }
      : {}),
    heat: s.heat[i],
    light: [...s.light.subarray(3 * i, 3 * i + 3)],
    ocean: count(i),
    crust: count(i + M),
    gas: count(i + 2 * M),
  };
}
// Graph.back names the receiving edge. Enter it, then face its opposite.
function stream(s, base, i, d, a) {
  const port = 4 * i + d;
  s.scratch[base + 6 * s.graph.next[port] + ((s.graph.back[port] + 2) & 3)] +=
    a;
}
// Each colour bin is split once. The odd quanta leave through the open boundary.
export function scatter(p) {
  const reflect = Math.floor(p / 8), carry = Math.floor(3 * p / 4);
  return { reflect, carry, escape: p - reflect - carry };
}

function column(s, i, M) {
  const f = s.fluid, o = s.scratch, k = 6 * i, B = 6 * M, c = k + B, h = c + B;
  // Each opposing pair turns across the other axis. Paired counts
  // may cancel each other, but the same number leaves as entered.
  const pairedX = Math.min(f[k], f[k + 2]);
  const pairedY = Math.min(f[k + 1], f[k + 3]);
  const exchange = pairedX - pairedY;
  for (let d = 0; d < 4; d++) {
    const a = f[k + d] + ((d & 1) ? exchange : -exchange);
    if (!a) continue;
    const lift = Number(a >= 2);
    o[c + 4] += lift;
    stream(s, 0, i, d, a - lift);
  }
  if (f[k + 5]) stream(s, 0, i, 0, f[k + 5]);
  // A latch needs both an impulse and sufficient fluid load to fail.
  // Impulse is spent here regardless of whether the latch survives.
  const pressure = f[c] + f[c + 1] + f[c + 2] + f[c + 3] + f[c + 4] + f[c + 5];
  let impulse = s.heat[i];
  s.heat[i] = 0;
  for (let d = 0; d < 4; d++) impulse += s.shock[4 * i + d];
  let glow = impulse;
  let released = 0;
  if (s.jig) {
    released = unseat(s, i, impulse, pressure);
    if (released) {
      stream(s, 0, i, s.axis, s.mobile[i]);
      s.mobile[i] = 0;
    }
  } else if (
    !s.broken[i] && impulse && pressure + Math.floor(impulse / erg) > 4
  ) {
    s.broken[i] = 1;
    released = s.load[i];
    s.load[i] = 0;
  }
  if (released) {
    s.discharge[i] += released;
    glow += released / 2;
    for (let d = 0; d < 4; d++) {
      const port = 4 * i + d;
      s.backwash[4 * s.graph.next[port] + s.graph.back[port]] = released / 8;
    }
  }
  // Yield swaps the easy direction and widens each throat in the same encounter.
  const axis = s.axis ^ s.broken[i];
  const cap = s.blocked === i ? 0 : s.broken[i] ? 6 : 1;
  let vent = 0, jet = 0;
  for (let d = 0; d < 4; d++) {
    const a = f[c + d];
    if (!a) continue;
    if ((d & 1) === axis) {
      const spill = Math.max(0, a - 1);
      stream(s, B, i, d, a - spill);
      const q = Math.min(spill, cap);
      jet += q;
      vent += q;
      o[k + 5] += spill - q;
    } else {
      const q = Math.min(a, cap);
      vent += q;
      stream(s, B, i, (d + 1) & 3, a - q);
    }
  }
  if (f[c + 4]) stream(s, B, i, axis, f[c + 4]);
  for (let d = 0; d < 4; d++) {
    if (s.fall[4 * i + d]) stream(s, 0, i, d, s.fall[4 * i + d]);
  }
  o[h + 4] += vent;
  // Debit high-speed overflow (blue) before transverse seepage (green).
  const debit = Math.min(s.reserve[i], vent * 16);
  s.reserve[i] -= debit;
  s.emitted += debit + glow;
  s.buffer[3 * i] += glow;
  const blue = Math.min(jet * 16, debit);
  s.buffer[3 * i + 2] += blue;
  s.buffer[3 * i + 1] += debit - blue;
  // Retain each falling consignment's own horizontal heading through the crust.
  const a = f[h] + f[h + 1] + f[h + 2] + f[h + 3], rise = f[h + 4];
  // One tooth of the feeder deflects one incident grain. The last
  // crossing drives the stroke. An arrival cannot satisfy an earlier impact.
  let inlet = -1;
  if (s.jig?.[i] && a) {
    const u = f[h] - f[h + 2], v = f[h + 1] - f[h + 3];
    const shear = u * (f[k + 1] - f[k + 3]) - v * (f[k] - f[k + 2]);
    if (shear) {
      inlet = Math.abs(u) >= Math.abs(v) ? (u > 0 ? 0 : 2) : (v > 0 ? 1 : 3);
      s.mobile[i]++;
      seatGrains(s, i, shear);
    }
  }
  o[c + 5] += a - Number(inlet >= 0);
  for (let d = 0; d < 4; d++) {
    s.dest[4 * i + d] = f[h + d] - Number(d === inlet);
  }
  s.returned += a;
  // Each upward grain turns a vane by one notch after the batch leaves.
  if (rise) {
    stream(s, 2 * B, i, s.vane[i], rise);
    s.vane[i] = (s.vane[i] + rise) & 3;
  }
  // The sky sees escape alone. Current emissions always enter the next inbox.
  for (let b = 0; b < 3; b++) {
    const at = 3 * i + b, p = s.beam[at];
    if (!p) continue;
    const opaque = s.air && a + rise > 0;
    const { reflect, carry, escape } = opaque
      ? scatter(p)
      : { reflect: 0, carry: 0, escape: p };
    s.light[at] = escape;
    s.escaped += escape;
    s.received += reflect;
    s.reserve[i] += reflect;
    if (carry) s.buffer[3 * s.graph.next[4 * i + (a ? 2 : 1)] + b] += carry;
  }
}

// Reverse is an independence test. All callers see only completed exchanges.
export function step(s, reverse = false) {
  const M = s.graph.M;
  s.scratch.fill(0);
  s.backwash.fill(0);
  s.buffer.fill(0);
  s.light.fill(0);
  for (let p = 0; p < M; p++) column(s, reverse ? M - 1 - p : p, M);
  [s.fall, s.dest] = [s.dest, s.fall];
  [s.fluid, s.scratch] = [s.scratch, s.fluid];
  [s.shock, s.backwash] = [s.backwash, s.shock];
  [s.beam, s.buffer] = [s.buffer, s.beam];
  return s;
}
