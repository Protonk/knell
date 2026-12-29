import { face } from "../site/star/face.mjs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const rows = execFileSync("lean", ["--run", "Knell/Face.lean"], {
  encoding: "utf8",
}).trim().split("\n");
let i = 0;
for (let a = 0; a <= 64; a++) {
  for (let b = 0; b <= a; b++) {
    const { left, right, q, remainder } = face(a, b);
    assert.equal(rows[i++], [a, b, left, right, q, remainder].join(" "));
  }
}
assert.equal(rows.length, i);
for (const pair of [[1, 2], [1, -1], [1.5, 0], [2 ** 53, 1]]) {
  assert.throws(() => face(...pair), RangeError);
}
console.log("Lean and live face agree on", i, "ordered pairs through 64");
