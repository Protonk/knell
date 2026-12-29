# A piece of crust and a travelling light

Follow the orange split to the right in the [live view](https://protonk.github.io/knell/star/).
A blue crest crosses it heading left. At the far side, which one will
you recognise first? Try the [bridge](https://protonk.github.io/knell/star/?site=0)
and then [closure](https://protonk.github.io/knell/star/?site=0&path=close).
The same incoming light can leave with six red units or none.

## Three records

The [engine](../site/star/engine.mjs) carries tooth zero to the next
positive socket on a slip. The orange fissure stays on that tooth. Its
brightness depends on the preload relative to eight. The local heat
appears as a smaller amber spot south of the belt.

The disturbance advances to the preceding socket on reception or
priming. Its three light stocks travel together along this negative
guide. This is a closed one-dimensional transport law with one occupied
socket. At a hop the donor empties and the empty receiver gets its whole
contents in each band. There is no loss to the camera. The travelling
disturbance and the light have the same route here. Their records
differ because the red inventory can change while the route stays fixed.

| Receiving contact after the first slip from zero | Tooth zero | Packet | Red, green, blue |
| --- | ---: | ---: | --- |
| Untouched | 1 | 47 | 1, 1, 1 |
| Bridge | 1 | 47 | 6, 1, 1 |
| Closure | 1 | 47 | 0, 1, 1 |

In the middle row the [face rule](FLOW.md) takes five from the brace
and credits red once. Closure deposits the original red unit as heat
instead. The two warm points after a bridge are on teeth 0 and 47.
At this reception the packet faces tooth 46. In the [turn](TURN.md)
they next meet at the opposite socket before both return to zero.

## What the camera receives

The engine's view puts the light on the material cell facing the packet.
[Glass](../site/star/glass.mjs) sums those samples by band and projects
them around the supplied packet longitude. This works only because
one socket carries all three bands. Two packets would need two addresses.
A Gaussian profile gives green and blue a sharp crest. The broader
red skirt uses the square of red stock to set display contrast. Bright
pixels are a false-colour reading. Summing them would give a wrong bill.

The glass draws the round control. It intersects parallel rays with the
front hemisphere, then undoes the camera roll and pitch. Subtract the
presented belt angle from longitude, divide by the angular pitch and
round to the nearest sector modulo 48. Halfway belongs to the next
sector. The same projection picks the contact from the displayed image,
including a tangent ray. A point outside the limb has no address.

The [circuit](../site/star/circuit.mjs) computes complete continuations
without a canvas. The [projector](../site/star/screen.mjs) interpolates
the two signed travels between successive receiving contacts. An
intermediate image belongs to its departure contact. A finger landing
there selects the material patch under the displayed ray and deposits
one erg at that recorded departure. Releasing later changes nothing.
The exact replay starts at the recorded contact. The interpolation
fraction belongs only to the presentation. The viewing rate cannot
resolve a competition.

Bent sheets of sines and cosines give the surface its ridges. Three
families of planes cut the sheets. The hot limb, fixed illumination,
fine cuts and apparent width of the split are drawing choices. None
adds a neighbour or supplies a light stock. The visitor can read the
first completed circuit while its display is still in progress.

## Red Sky

We used [Red Sky](https://github.com/Protonk/redsky/tree/13713a47876b8eeec84f505fe189aba436d3afec)
at 13713a47876b8eeec84f505fe189aba436d3afec. The following paths refer to that revision.

* `site/light-field.js` stores integrated energy by cell, heading and
  band. Axial transport divides it among two neighbours and a retained
  fraction. Knell grants a whole transfer along one permitted link per
  encounter and drops the transverse and retained fractions.
* `site/refraction.js` divides an incoming angular interval between
  reflected and transmitted bins. Knell has one directed guide, no
  refracting boundary and no claim to reproduce that split.
* `site/following.js` uses changes across exposures to guide attention.
  `site/bearing.js` gathers local gradient products to orient a stroke.
  Here the visitor does the following. The crystal's directions come
  from material coordinates. No exposure memory directs a stroke.
* `experiments/boundaries.mjs` checks which modules may read others.
  Here the machine imports the face rule alone. The projector reads
  the machine and the glass. The engine has no drawing dependency.

## Check the passage

Run `node tools/turn.mjs --site 0` from the checkout. It compares
the camera's circuit receipts with independent action traces, including
a preparation that fails to return. To operate the visible controls,
evaluate [tools/web.js](../tools/web.js) in the browser console on a
fresh front page or the full view. It resets the view, presses and
holds at the centre, tries the other replay and the control, then
checks the moving address and the exact record after replay.
