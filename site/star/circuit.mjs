// Measure one return of tooth zero. A replay names a legal continuation.
// The camera never advances the machine or adjudicates the fork.
import { apply, inspect, legal, n, punch, replay } from "./engine.mjs";

export function circuit(start, path = "forward") {
  if (start.phase !== "receive") throw Error("Begin at a receiving contact");
  let s = start;
  const contacts = [start], actions = [], forks = [];
  const energy = inspect(start).total;
  let slips = 0;
  while (slips < n || s.phase !== start.phase) {
    const choices = legal(s);
    if (!choices.length) break;
    const action = replay(s, path);
    if (choices.length > 1) forks.push({ contact: s.angle, choices, action });
    const next = apply(s, action);
    if (action === "slip") {
      if ((s.angle + 1) % n !== next.angle) throw Error("Lost neighbour");
      slips++;
    }
    if (inspect(next).total !== energy) throw Error("Unbalanced transfer");
    if (action === "send") contacts.push(next);
    actions.push(action);
    s = next;
  }
  const returned = slips === n && s.phase === start.phase &&
    s.angle === start.angle && s.pulse === start.pulse;
  return { contacts, actions, forks, returned, end: s };
}

export function compare(start, site) {
  const struck = punch(start, site);
  const control = circuit(start);
  const forward = circuit(struck);
  const close = forward.forks.length ? circuit(struck, "close") : null;
  return { control, forward, close };
}

export function receipt(run) {
  const { returned, end, forks, actions } = run;
  const { quiet, quake, total } = inspect(end);
  const { site, contact, beam, bond, heat, gate } = end;
  const outcome = returned ? quake ? "quake" : quiet ? "quiet" : "unresolved" : "no return";
  return {
    site, contact, returned, outcome, total, bond, beam, heat, gate, forks,
    path: actions.filter(a => !["receive", "slip", "send"].includes(a)),
  };
}
