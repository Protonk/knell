// A fixed cap and two sliding jaws form a serial support.
export const erg = 256;
export const binding = 96;
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const sides = ["middle", "deep"];

export function inventory(s) {
  const free = s.stock + sum(s.loose) + s.away + (s.packet?.grains ?? 0);
  const bound = sum(s.teeth);
  const outside = sum(s.sky) + binding * s.away;
  const energy = outside + binding * (free - s.away) + (s.packet?.energy ?? 0) +
    sum(s.pulse);
  return { grains: free + bound, energy, free, bound, outside };
}

export function supported(s) {
  return Math.min(...s.teeth) >= s.load;
}

function change(s, action, update, paid = 0, released = 0) {
  const state = structuredClone(s);
  update(state);
  return { action, state, paid, released, opened: paid > 0 };
}

// The open throat leads down to the lower stop. A full lower jaw,
// or a latched throat, catches the next admission on the shoulder.
export function loading(s) {
  const out = [];
  if (s.stock) {
    const i = !s.locked && s.teeth[1] < 2 ? 1 : 0;
    if (s.teeth[i] < 2) {
      out.push(change(
        s,
        "admit " + sides[i],
        (t) => {
          t.stock--;
          t.teeth[i]++;
          t.sky[1] += binding;
        },
        0,
        binding,
      ));
    }
  }
  if (!s.locked && s.teeth[1]) {
    out.push(change(s, "lock", (t) => {
      t.locked = true;
    }));
  }
  return out;
}

export function history({ model = "A", approach = "alone" } = {}) {
  if (
    !["A", "B"].includes(model) ||
    !["alone", "contact", "miss"].includes(approach)
  ) throw RangeError("Unknown preparation");
  const s = {
    stock: 3,
    teeth: [0, 0],
    locked: false,
    load: 0,
    pulse: [0, 0, 0],
    loose: [0, 0],
    sky: [0, 0, 0],
    away: 0,
    packet: approach === "alone" ? null : {
      distance: 2,
      offset: Number(approach === "miss"),
      energy: 128,
      grains: 1,
    },
  };
  const path = [{ action: "unloaded", state: s }];
  while (path.at(-1).state.stock || !path.at(-1).state.locked) {
    const now = path.at(-1).state;
    const choices = loading(now);
    const lock = model === "B" && !now.locked && now.teeth[1] === 1;
    path.push(choices.find((x) => x.action === "lock" && lock) ?? choices[0]);
  }
  path.push(change(path.at(-1).state, "apply load", (t) => {
    t.load = 1;
  }));
  return path;
}
export function prepare(options = {}) {
  return history(options).at(-1).state;
}
export function punch(s) {
  s.pulse[0] += erg;
  return s;
}
export function moves(s) {
  const out = [];
  if (s.pulse[0]) {
    out.push(change(s, "cap", (t) => {
      const passed = Math.floor(t.pulse[0] / 2);
      t.sky[0] += t.pulse[0] - passed;
      t.pulse[1] += passed;
      t.pulse[0] = 0;
    }));
  }
  for (const [i, name] of sides.entries()) {
    const impulse = s.pulse[i + 1], n = s.teeth[i], cost = n * binding;
    if (impulse) {
      if (n && impulse >= cost) {
        out.push(change(s, "open " + name, (t) => {
          t.loose[i] += n;
          t.teeth[i] = 0;
          t.pulse[i + 1] = 0;
          t.sky[0] += impulse - cost;
        }, cost));
      } else {
        out.push(change(s, "pass " + name, (t) => {
          const passed = n && i === 0 ? Math.floor(impulse / 2) : 0;
          t.pulse[i + 1] = 0;
          t.sky[0] += impulse - passed;
          if (passed) t.pulse[i + 2] += passed;
        }));
      }
    }
    if (s.loose[i]) {
      if (n < 2) {
        out.push(change(
          s,
          "seat " + name,
          (t) => {
            t.loose[i]--;
            t.teeth[i]++;
            t.pulse[2 - i] += binding;
          },
          0,
          binding,
        ));
      }
      out.push(change(s, "escape " + name, (t) => {
        t.loose[i]--;
        t.away++;
      }));
    }
  }
  if (s.packet) {
    const { distance, offset, energy, grains } = s.packet;
    if (distance > 1) {
      out.push(change(s, "approach", (t) => {
        t.packet.distance--;
      }));
    } else if (offset) {
      out.push(change(s, "miss", (t) => {
        t.away += grains;
        t.sky[2] += energy;
        t.packet = null;
      }));
    } else {
      const contact = change(s, "contact", (t) => {
        t.loose[0] += grains;
        t.pulse[0] += energy;
        t.packet = null;
      });
      out.push(contact);
    }
  }
  return out;
}
