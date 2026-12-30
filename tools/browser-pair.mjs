// Same longitude, two latitudes. The belt identifies them. The crystal
// distinguishes the addresses even when both strikes return quietly.
import assert from "node:assert/strict";
import { sector } from "../site/star/orbit.mjs";
import { cell } from "../site/star/shell.mjs";
import { erg } from "../site/star/current.mjs";
import {
  advance,
  begin,
  circuitSize,
  depth,
  reading,
  strike,
} from "../site/star/exposure.mjs";

for (const model of ["legacy", "A", "B"]) {
  const initial = begin(undefined, { model });
  const cases = model === "legacy"
    ? [[.6, 1420, 4, 2], [-.6, 220, 5, 4]]
    : [[.6, 1420, 1, 0], [-.6, 220, 2, 0]];
  for (const [y, expected, pressure, failures] of cases) {
    const point = [0, y, .8];
    const run = structuredClone(initial);
    assert.equal(sector(point, 48), 0);
    const site = cell(point, run.live.state.graph.side);
    assert.equal(site, expected);
    const { before, contact } = strike(run, site);
    assert.equal(contact.model, model);
    assert.equal(before.patch.crust, pressure);
    const { live, control, fracture, changed } = reading(
      advance(run, circuitSize - depth),
    );
    assert.equal(live.totals.total, control.totals.total + erg);
    assert.equal(control.totals.broken, 0);
    assert.equal(fracture.failures, failures);
    assert.equal(fracture.impulse, 0);
    if (!failures) {
      assert.equal(fracture.status, "quiet");
      assert.equal(changed, 0);
    }
    console.log(
      model,
      point,
      "cell",
      site,
      "crust",
      pressure,
      "broken",
      failures,
      "at",
      circuitSize,
    );
  }
}
