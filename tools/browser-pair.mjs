// Same longitude, two latitudes. The belt identifies them. The crystal
// must distinguish both the address and the result of the encounter.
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

const initial = begin();
for (
  const [y, expected, pressure, failures] of [[.6, 1420, 4, 2], [
    -.6,
    220,
    5,
    4,
  ]]
) {
  const point = [0, y, .8];
  const run = structuredClone(initial);
  assert.equal(sector(point, 48), 0);
  const site = cell(point, run.live.state.graph.side);
  assert.equal(site, expected);
  const { before } = strike(run, site);
  assert.equal(before.patch.crust, pressure);
  const { live, control, fracture } = reading(
    advance(run, circuitSize - depth),
  );
  assert.equal(live.totals.total, control.totals.total + erg);
  assert.equal(control.totals.broken, 0);
  assert.equal(fracture.failures, failures);
  assert.equal(fracture.impulse, 0);
  console.log(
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
