# What reaches the camera?

The [optical bench](https://protonk.github.io/knell/paper/bench/)
keeps the [original preloaded star](https://protonk.github.io/knell/star/?v=4&model=legacy).
The [two new preparations](FORMATION.md) use the same camera.
The centre cell, 980, sends out 43 blue quanta in four encounters.
**Seal vent** there and the count rises to 61. Supply from the sides
can reach the gas above a sealed vent. Closing this one from launch
changes the four-encounter total in at least one band at 4,804 of
the 9,600 cells.

| Cell 980 | 125 | 126 | 127 | 128 | Blue sum |
| --- | ---: | ---: | ---: | ---: | ---: |
| Open | 30 | 9 | 2 | 2 | 43 |
| Sealed | 11 | 48 | 2 | 0 | 61 |

At cell 1 the blue sum falls from two to zero when we seal vent 1.
The [witness](WITNESS.md) follows the debit and escape there. At a
merger the records keep counts by band. Several histories can give the
same counts. A bright point alone cannot locate its source.

## How to check the picture

1. In **Open** tap a different patch. Its reading counts quanta in the
   column under the dot. **Seal vent** repeats the same preparation
   through encounter 128 with that column's outward grain passage closed.
   Compare with **Open** again. The number of cells that changed includes
   the far side. Arrow keys over the focused globe move the mark.
   Enter returns it to the centre.
2. Choose **Zero**. Replace all the incoming camera samples by zero.
   The ring goes away. The [bench](../site/paper/bench/bench.mjs)
   reads the WebGL drawing buffer with `readPixels`. A lit pixel has
   at least one positive RGB byte. Expect zero lit.
3. Choose **Uniform**. Put 12 in each band at every address. The whole
   disk should light up with one colour. The counter also reports how
   many RGB triples match the first disk pixel byte for byte.
4. Resize or turn the phone and repeat. Only pixel centres strictly
   inside the disk count. The denominator can change. At 716 × 716
   drawing pixels in WebKit we saw 0 of 251,264 lit with Zero and
   251,264 identical lit triples with Uniform. Neither test changes
   the material. A failed read gives no result.

For a separate check, run this in the console of the
[full view](https://protonk.github.io/knell/star/?v=4&model=legacy). It takes an
independent copy of the latest single departure, clears all its
bands and sends it to the same camera with no mark. The returned
count covers the entire frame, including the surrounding black.

```js
(async () => {
  const { begin } = await import("./exposure.mjs?v=4");
  const { createGlass } = await import("./glass.mjs");
  const { state } = begin(undefined, { model: "legacy" }).live;
  const c = document.createElement("canvas");
  c.style.cssText = "position:fixed;width:640px;height:360px;opacity:0";
  document.body.append(c);
  try {
    const camera = createGlass(c);
    const light = state.light.slice().fill(0);
    camera.draw({ graph: state.graph, light, angle: 0 });
    const gl = c.getContext("webgl2");
    const b = new Uint8Array(4*c.width*c.height);
    gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, b);
    if (gl.isContextLost() || gl.getError() || !b.length) throw Error("Read failed");
    let lit = 0;
    for (let i = 0; i < b.length; i += 4) if (b[i] || b[i+1] || b[i+2]) lit++;
    return { lit, pixels: b.length/4 };
  } finally {
    c.remove();
  }
})()
```

At 1,280 × 720 the cleared array gave zero lit pixels. We captured
the [opening image](../site/knell.png) from the WebKit canvas at
that size, with a 640 × 360 viewport and two drawing pixels per
CSS pixel on each axis. The [A](https://protonk.github.io/knell/star/?v=4&hold)
and [B](https://protonk.github.io/knell/star/?v=4&model=B&hold)
captures gave identical PNGs. No pixel outside the disk was lit.

| Preparation | Red | Green | Blue | Lit of 254,116 |
| --- | ---: | ---: | ---: | ---: |
| A or B | 0 | 3,256 | 139,135 | 237,072 |
| Preloaded | 0 | 3,077 | 221,758 | 250,609 |

The band counts cover the four departures around the entire sphere.
The pixel counts cover the visible disk. The [formation test](../tools/formation.mjs)
compares all three counts at each cell before display.

## From columns to colour

The [current](CURRENT.md) vents grains from the crystal into the gas.
Heat and elastic release supply red. Axial overflow supplies blue and
transverse passage supplies green. At a column of gas, light can
return to the material, move on to another column or escape. Only
that last share enters the [exposure](../site/star/exposure.mjs).
The camera reads a copy of the outward tally. It takes no second
debit. Each address keeps the sum of its four most recent departing
triples, through the latest completed encounter. The opening follows
128 exchanges in the dark.

The [shell](../site/star/shell.mjs) uses six 40 × 40 charts. Number
cells east first from the southwest corner of each face. Face order
and local axes follow this table.

| Outward | East | North |
| --- | --- | --- |
| +Z | +X | +Y |
| +X | −Z | +Y |
| −Z | −X | +Y |
| −X | +Z | +Y |
| +Y | +X | −Z |
| −Y | +X | +Z |

Project the squares radially onto the unit sphere. For a point, take
the face of greatest absolute component, breaking ties in Z, X, Y
order. Divide the two signed local coordinates by that magnitude.
Each now lies in [−1, 1]. Split each interval into 40 equal bins,
giving internal boundaries to the higher bin. For face number *f*
and bin indices *x*, *y*, the address is 1600*f* + 40*y* + *x*.

Every cell has four lateral neighbours. Carry a heading through an
edge by continuing opposite its return port in the next chart. The
local east direction can change abruptly. Eight points join three
cells each. All other junctions join four. Guides and flow can show
the resulting lattice structure. Cells have different solid angles
and the display treats a count per column as its sample value.

[Glass](../site/star/glass.mjs) converts the sums to single precision
for display. It reads the four surrounding samples, interpolating
linearly first east then north in chart coordinates. A sample beyond
a side uses the actual adjacent cell. At a corner the missing diagonal
sample uses the mean of the three incident cells. Exactly on a shared
edge both charts average the same opposing pairs. At the vertex all
three give the same mean. The weights sum to one and stay nonnegative.

For an interpolated triple (*r*, *g*, *b*) form three responses.

| Display channel | Response *x* |
| --- | --- |
| Red | 1.6*r* + 0.02*g* + 0.125*b* |
| Green | 0.28*r* + 1.6*g* + 0.6*b* |
| Blue | 0.05*r* + 0.38*g* + 1.6*b* |

Output *x* / (24 + *x*) in each channel. This fixed false colour
and compression make small departures visible beside bright ones.
The camera assigns no extra light by position, orientation, distance
from the limb or state of the bolt. A dark exposure stays dark.
Adding up display bytes cannot recover the escaping energy.

## How the mark moves

The [camera](../site/star/orbit.mjs) sends parallel rays through a
disk of radius 0.395 times the shorter drawing dimension. For a point
(*u*, *v*) in disk radii, take the near intersection at depth
√(1 − *u*² − *v*²). Undo the viewing rotation and the displayed
spin to recover a point in the crust. A tangent counts. A point
outside has no address. The unit quaternion stores the viewing
rotation separately from the material state.

Command holds the spin and Release resumes it. While disarmed, drag
the held star to turn the view freely. The spinning star ignores
touches until you arm.

Press Arm and touch the star, still or spinning. A ring and dot
appear over the chosen point at once. Slide or touch again to aim
elsewhere. While armed, dragging only aims. The
[projector](../site/star/screen.mjs) keeps the mark with the material,
hiding it behind the limb. Only the cell index enters the physical
experiment.

Punch adds one erg at the current contact, which may be later than
selection. The ring shrinks and turns amber. Both runs
advance four encounters for the first comparison, with the viewing
angle held. During play, 192 encounters correspond to one displayed
turn. Interpolation changes only the viewing angle. Broken bolts and
spent impulses are checked from the two runs independently of the
image.

## The original belt control

The [lab](https://protonk.github.io/knell/star/?lab) still runs the
[48-tooth engine](../site/star/engine.mjs). It directly displays
its stocks by sector. A single packet carries all three bands at the
socket facing one tooth. Add each tooth's heat to its red reading
and a quarter of the brace stock to blue on the split.
Apply *x* / (1 + *x*) to each resulting channel. This diagnostic can
show heat and load even in the absence of light.

| First reception after one slip from zero | Tooth zero | Packet | Red, green, blue |
| --- | ---: | ---: | --- |
| Untouched | 1 | 47 | 1, 1, 1 |
| [Bridge](https://protonk.github.io/knell/star/?site=0) | 1 | 47 | 6, 1, 1 |
| [Closure](https://protonk.github.io/knell/star/?site=0&path=close) | 1 | 47 | 0, 1, 1 |

The [face rule](FLOW.md) takes five from the brace in the middle row.
Closure deposits the original red as heat. Both place the packet
opposite tooth 46. During a displayed slip the readings belong to
the departure contact. For a picked point round longitude to the
nearest sector, halfway to the next, and use sector zero at either
pole. Latitude has no effect in this lab. A replay keeps the full
point when supplied. The [turn study](TURN.md) follows both paths.

## Red Sky and checks

We used [Red Sky](https://github.com/Protonk/redsky/tree/13713a47876b8eeec84f505fe189aba436d3afec)
at 13713a47876b8eeec84f505fe189aba436d3afec. Its `site/light-field.js`
keeps energy by cell, heading and band and `site/refraction.js` splits
directional bins. Here the gas sets the direction after bands merge.
Its `site/following.js` and `site/bearing.js` use exposure differences
and gradients to guide attention. In Knell the visitor picks a point.
The camera history only integrates the escaping counts. As in Red
Sky's `experiments/boundaries.mjs`, the direction of dependencies
matters. Both Knell machines run without a renderer.

Run `deno run tools/shell.mjs` for reciprocal ports, junction counts,
projected cell centres and camera samples, including edge and corner
values. Run `deno run tools/orbit.mjs` for pole and sector ties, limb
picks and 10,000 drags. Run `deno run tools/witness.mjs` to check
the transfers without a camera. With Node, replace `deno run` by
`node`. Evaluate [tools/web.js](../tools/web.js) in the full view
to test the controls and obtain a strike record for headless replay.
