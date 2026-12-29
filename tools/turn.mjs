import assert from "node:assert/strict";
import { prepare, punch, legal, apply, replay, inspect, n } from "../site/star/engine.mjs";

function certificate(edges) {
  let winding = 0, current = edges[0][0];
  for (const [from,to] of edges) {
    assert.equal(from,current);
    if ((from + 1) % n === to) winding++;
    else if ((to + 1) % n === from) winding--;
    else throw Error("non-neighbour");
    current = to;
  }
  return current === edges[0][0] && winding === n;
}

function circuit(start, choice = "forward") {
  let s = start;
  const edges = [], trace = [];
  const energy = inspect(s).total;
  while (edges.length < n || s.phase !== start.phase) {
    assert(trace.length < 160);
    const action = replay(s, choice);
    const next = apply(s, action);
    if (action === "slip") edges.push([s.angle,next.angle]);
    if (action === "send") assert.equal(next.pulse, s.pulse);
    trace.push(action);
    assert.equal(inspect(next).total, energy);
    s = next;
  }
  assert(certificate(edges));
  assert.equal(s.pulse, start.pulse);
  return { end: s, trace };
}

const args = typeof Deno === "undefined" ? process.argv.slice(2) : Deno.args;
const site = args.includes("--site") ? Number(args[args.indexOf("--site")+1]) : 0;
const initial = prepare();
assert.deepEqual(circuit(initial).end,initial);
const retrace = Array.from({ length: n }, (_, i) => i%2 ? [1,0] : [0,1]);
assert.equal(certificate(retrace),false);
for (const choice of ["forward","close"]) {
  const {end,trace} = circuit(punch(initial,site),choice);
  console.log({site,choice,contact:end.contact,bond:end.bond,beam:end.beam,
    outcome:inspect(end),path:trace.filter(a => !["send","receive","slip"].includes(a))});
}
for (let i=0;i<n;i++) {
  const start = punch(initial,i);
  for (const choice of ["forward","close"]) {
    const outcome = inspect(circuit(start,choice).end);
    assert.equal(outcome.quake, i===0 && choice==="forward");
    assert.equal(outcome.quiet,!outcome.quake);
  }
}
assert.deepEqual(legal(apply(punch(prepare({aligned:false}),0),"prime")),["close"]);
assert.deepEqual(legal(apply(punch(prepare({shutter:false}),0),"prime")),["bridge"]);
assert.deepEqual(legal({...initial,beam:[1,1,0]}),[]);
console.log("Control intact at",inspect(initial).total,"erg. Checked both replays on all patches.");
// Move the prepared split and the incident packet together.
for (let scar = 0; scar < n; scar++) {
  const shifted = { ...prepare({scar}), pulse:scar };
  assert(inspect(circuit(punch(shifted,scar)).end).quake);
}
assert(inspect(circuit(punch(prepare({scar:1}),1)).end).quiet === false);
let occasion = initial;
do {
  for (const choice of ["forward","close"]) {
    const {end} = circuit(punch(occasion,0),choice);
    assert.equal(inspect(end).quake,choice==="forward");
  }
  occasion = apply(occasion,replay(occasion));
} while (occasion.phase !== initial.phase || occasion.angle !== initial.angle);
// Exchange prepared stock from two disjoint local feeders. Costs are
// included before launch. Each reservoir and each receiver participates once.
function load(order) {
  const s = prepare();
  const ports = { anchor: [1,0], light: [3,0] };
  s.heat[s.anchor] = 0;
  s.beam.fill(0);
  for (const id of order) {
    const [units,used] = ports[id];
    assert(!used);
    if (id === "anchor") s.heat[s.anchor] += units;
    else s.beam = [1,1,1];
    ports[id] = [0,1];
  }
  return {s,ports};
}
const a = load(["anchor","light"]), b = load(["light","anchor"]);
assert.deepEqual(a,b);
assert.deepEqual(a.s,initial);
for (const {s} of [a,b]) {
  for (const choice of ["forward","close"]) {
    assert.equal(inspect(circuit(punch(s,site),choice).end).quake,
      site===0 && choice==="forward");
  }
}

import { shell, view } from "../site/star/engine.mjs";
function degrees(triangles) {
  const stars = Array.from({length:n+2},()=>new Set());
  const edges = new Set();
  for (const t of triangles) {
    for (let i=0;i<3;i++) {
      const a=t[i], b=t[(i+1)%3];
      stars[a].add(b);
      assert(!edges.has(a+":"+b));
      edges.add(a+":"+b);
    }
  }
  for (const edge of edges) assert(edges.has(edge.split(":").reverse().join(":")));
  const d = stars.map(s=>s.size);
  assert.equal(d.reduce((acc,v)=>acc+6-v,0),12);
  return d;
}
const normal = degrees(shell(0,false)), flipped = degrees(shell(0,true));
assert.deepEqual(flipped.map((d,i)=>d-normal[i]).filter(x=>x),[-1,1,1,-1]);
const trial = punch(initial,0);
const drawing = shell(0,false);
const drawn = drawing.map(t=>t.map(i=>view(trial).cells[i]?.heat ?? 0));
assert.equal(drawn.length,96);
assert.deepEqual(circuit(trial),circuit(punch(initial,0)));
assert.equal(view(trial).cells[0].flaw,1);

let pos=0, tang=1, displacement=0;
const visited = new Set();
do {
  const label = [pos,tang].join(",");
  assert(!visited.has(label));
  visited.add(label);
  pos=(pos+tang+6)%6;
  displacement+=tang;
  if (pos===2) tang=-tang;
  assert(Math.abs(displacement)<6);
} while (pos!==0 || tang!==1);
assert.equal(displacement,0);
let marker=initial;
do {
  marker=apply(marker,replay(marker));
} while (marker.phase!=="receive" || marker.angle!==marker.pulse);
assert.equal(marker.angle,n/2);
console.log("First reunion at socket",marker.angle,"then +1 winding at 0. Both mesh sums 12.");
const relief = degrees => degrees.slice(0,n).map(d => 4-d);
assert.deepEqual(relief(normal), Array(n).fill(0));
assert.deepEqual(relief(flipped).filter(x=>x),[1,-1,-1]);
