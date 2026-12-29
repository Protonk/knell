import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { scatter } from "../site/star/current.mjs";

const rows = execFileSync("lean", ["--run", "Knell/Current.lean"], {
  encoding: "utf8",
}).trim().split("\n");
assert.equal(rows.length, 4097);
for (let p = 0; p < rows.length; p++) {
  const { reflect, carry, escape } = scatter(p);
  assert.equal(rows[p], [p, reflect, carry, escape].join(" "));
}
console.log("Lean and live scattering agree on all 4097 packets through 4096.");
