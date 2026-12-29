// Deterministic camera test. No display, clock or engine state.
import assert from "node:assert/strict";
import { axes, drag, home, pick, project } from "../site/star/orbit.mjs";

const flat = [0, 0, 0, 1], n = 48, turn = 2 * Math.PI;
const close = (x, y) => assert(Math.abs(x - y) < 1e-9, x + " vs " + y);

let samples = 0, worst = 0;
function checkPoint(camera, angle, u, v) {
  const hit = pick(u, v, camera, angle, n);
  assert(hit && hit.site >= 0 && hit.site < n);
  close(Math.hypot(...hit.point), 1);
  const got = project(hit.point, camera, angle);
  assert(got.visible);
  const error = Math.hypot(got.u - u, got.v - v);
  // A full one-pixel budget even on a disk of radius 2,048 CSS pixels.
  worst = Math.max(worst, error * 2048);
  assert(worst < 1);
  samples++;
}

const mark = pick(0, 0, flat, 0, n);
assert.equal(mark.site, 0);
assert(project(mark.point, flat, 0).visible);
assert(!project(mark.point, flat, Math.PI).visible);
assert(project(mark.point, flat, turn).visible);
assert.equal(pick(1.000001, 0, flat, 0, n), null);
for (let i = 0; i < n; i++) {
  const angle = turn * i / n;
  assert.equal(pick(0, 0, flat, -angle, n).site, i);
  assert.equal(pick(0, 0, flat, -angle - Math.PI / n, n).site, (i + 1) % n);
  for (const pole of [-1, 1]) {
    assert.equal(pick(0, pole, flat, angle, n).site, 0);
    const tilted = drag(flat, [0, pole], [0, 0]);
    assert.equal(pick(0, 0, tilted, angle, n).site, 0);
    close(pick(0, 0, tilted, angle, n).point[1], pole);
  }
  for (const camera of [home(), flat, drag(home(), [1, 0], [0, 1])]) {
    for (let j = 0; j < 20; ++j) {
      const phi = turn * j / 20;
      for (const r of [0, .3, .79, .999999, 1]) {
        checkPoint(camera, angle, r * Math.cos(phi), r * Math.sin(phi));
      }
    }
  }
}

// A limb drag rolls the camera about the line of sight. Two quarter
// turns across the centre bring a back-facing point all the way home.
const rolled = drag(flat, [1, 0], [0, 1]);
close(project([1, 0, 0], rolled, 0).v, 1);
close(project([0, 1, 0], rolled, 0).u, -1);
assert(!project(mark.point, drag(flat, [-1, 0], [1, 0]), 0).visible);
let camera = drag(drag(flat, [0, 0], [1, 0]), [0, 0], [1, 0]);
assert(project([0, 0, -1], camera, 0).visible);
close(pick(0, 0, camera, 0, n).point[2], -1);
let from = [0, 0];
for (let i = 0; i < 10000; ++i) {
  const t = turn * i / 89;
  const to = [.85 * Math.sin(5*t), .5 * Math.cos(3*t)];
  const grabbed = pick(...from, camera, t, n);
  camera = drag(camera, from, to);
  close(Math.hypot(...camera), 1);
  const projected = project(grabbed.point, camera, t);
  close(projected.u, to[0]);
  close(projected.v, to[1]);
  checkPoint(camera, t, ...to);
  from = to;
}
// Retain the original roll and pitch at reset.
const [c, s, f, g] = [Math.cos(.285), Math.sin(.285), Math.cos(.235), Math.sin(.235)];
axes(home()).forEach((x,i) => close(x, [c,-s*f,s*g,s,c*f,-c*g,0,g,f][i]));
console.log(samples, "picks, worst CSS pixel error", worst, "at radius 2048");
