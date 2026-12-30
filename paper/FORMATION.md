# How the crystal takes a strain

Slide one course of teeth past another until their offset is zero.
Where would each catch sit if it could relax on its own? Measuring
the energy of the whole course can miss the answer, even if we
repeat the measurement at **every** allowed offset.

This is a finite arithmetic experiment. The [preloaded control](CURRENT.md)
uses the current, exterior and camera of
[Knell at f05fb6f](https://github.com/Protonk/knell/tree/f05fb6f870d3d81ff171825a7bee5eb576987f70).
We keep that preparation available as
[`legacy`](https://protonk.github.io/knell/star/?v=4&model=legacy).
Here we change the way the load gets there.

## Three catches

Run `deno run tools/formation.mjs` at the root. With Node 22 or later,
use `node tools/formation.mjs`. The [plate test](../tools/formation.mjs)
calls the [material operations](../site/star/formation.mjs) directly.

One course can slide by whole teeth. The offset *x* can be −1, 0 or +1.
Three apertures lie along a bar, ordered left, middle and right. A
grain can lodge in an empty aperture, joining two teeth at the current
offset *s*. That is the catch's rest position. Lodging costs no strain
energy. At any later offset the engaged catch holds

> *q* (*x* − *s*)², with *q* = 256 quanta = one erg.

A local driver starts with five ergs. Each move computes the sum over
all engaged catches at the new position. The driver pays the increase
or takes back the decrease. If it cannot pay, the move fails. A grain
carries its own erg throughout, even while bound.

For a positive crossing, follow the two preparations through one
loading stroke. The first three rows each end with one more grain
engaged. The final row puts the courses back in register. The energy
columns are in ergs and apply to either preparation.

| Catch | A offset | B offset | Strain | Driver |
| --- | ---: | ---: | ---: | ---: |
| Left | −1 | 0 | 0 | 5 |
| Middle | 0 | −1 | 1 | 4 |
| Right | +1 | +1 | 5 | 0 |
| Return | 0 | 0 | 2 | 3 |

In B the bar passes through zero on its way from −1 to +1. At the
third seat the first two catches are stretched by two teeth and one,
costing four ergs and one. That accounts for the whole five. On
returning to zero, three ergs go back to the driver.

With all three engaged, A has seats (−1, 0, +1) and B has (0, −1, +1).
At each offset the energy of the bar is

> *E*(*x*) = 256 [(*x* + 1)² + *x*² + (*x* − 1)²]
>
> = 256 (3*x*² + 2) quanta.

Only the first two terms exchange places. [Lean](../Knell/Formation.lean)
proves the identities for every integer *x*. Run `lean Knell/Formation.lean`.
The apparatus permits just three of those positions. The proof covers
the sums for the two specified triples. It leaves open how the catches
engage, which movements are affordable, and what the next impact does.

## Which catch takes the hit?

The impulse enters at the **left**. Measure the stretch there by
*d* = |*x* − *s*₀|. Let *P* be the number of grains waiting in the
crust and *J* the local heat plus arriving elastic packets in quanta.
A fully engaged bar lets go if

> *J* > 0 and *P* + ⌊*J* / 256⌋ + *d* > 4.

The choice of entrance and the threshold are material assumptions.
At *x* = 0, with *P* = 3 and *J* = 256, the left catch has stretch
one in A and zero in B for the positive crossing. Five releases
the bar. Four holds it. Without an impulse both hold. One fewer
waiting grain lets both hold at one erg, and one more makes both
release.

The [plate test](../tools/formation.mjs) checks both directions of
feed and both signs of crossing. It also tries all 27 triples drawn
from the three possible offsets in order. Two exceed the budget.
With the first two catches at −1, taking the third to +1 would cost
eight ergs. Reversing all signs gives the other refusal. These triples
exercise the movement and capture operations separately. The loading
guide itself gives access to a smaller set.

## How the grains get there

The [shell](../site/star/shell.mjs) has 9,600 columns in six charts.
Each starts with six eastbound grains and two northbound ones in
the ocean, 1,048,576 quanta of excitation, five ergs in the driver
and **empty** catches and hopper. Each grain carries one erg.
The vents, vanes and three layers follow the [current rules](CURRENT.md)
except for the following changes.

1. Read the arriving gas and ocean in the receiving chart. For each
   take east minus west and north minus south, giving pairs (*u*, *v*)
   and (*a*, *b*) respectively. The signed crossing is *u b* − *v a*.
   Zero leaves the hopper alone.
2. Given a nonzero crossing at an unused guide, divert one returning
   gas grain to the hopper. Take the direction of the larger net gas
   component in absolute value. An exact tie takes the east–west axis.
   All other returns keep their headings. The gas scatters light using
   its arriving population. The return counter includes the diverted
   grain.
3. The third grain trips the loading stroke. Its crossing supplies
   the sign. Positive gives the table above. Negative gives A the
   seats (0, +1, −1) and B (+1, 0, −1). Reversing the inlet exchanges
   the first two engagements. A and B differ by that one orientation
   throughout the preparation. Each operation of the stroke depends
   on the preceding catch or move. The stroke completes locally in one
   encounter.
4. The third engagement consumes the guide. The three seats and the
   bar retain their geometry. The [failure rule](../site/star/formation.mjs)
   reads the stretch of the left catch, the pressure and the impulse.
   It has no input for the preparation name, elapsed time or sequence
   of arrivals. A guide still waiting for a grain keeps its orientation.
   Loading can continue elsewhere after the punch.
5. The [column](../site/star/current.mjs) tests for release using
   the bar and arrivals present at entry. A stroke finishing in
   this encounter can first face an impulse in the next. A failure
   lets go of all three catches, sending the grains to the neighbouring
   ocean along the original positive axis. The spent guide stays spent.
   The easy axis turns and each vent widens from one to six, subject
   to any plug. The two ergs of strain pay 256 quanta to red and 64 to
   each of four neighbours. The entire incident impulse also goes to red.

The sliding guide and driver are ideal devices. We impose the order
of capture, equal weights, reversible recovery of work, and no charge
for friction, steering, trapping or moving an unloaded bar. The
crossing permits capture and selects the stroke. The driver supplies
the work. The apparatus accounts for grain number and energy. It has
fixed supports and no global momentum balance. All encounters require
a complete set of arrivals, including empty offers. This grouping of
arrivals is an assumption.

### Check cell 2928 from launch

The three diversions here occur at the following exchanges. The pair
in each layer is the signed current entering that collision.

| Exchange | Gas | Ocean | Crossing |
| ---: | --- | --- | ---: |
| 5 | (1, 0) | (2, 1) | +1 |
| 6 | (0, 1) | (1, 1) | −1 |
| 7 | (−1, 0) | (1, 1) | −1 |

The last crossing selects the negative case. By exchange 128 there
are three grains in this column's crust. The left catch of A is
relaxed and B's is stretched by one tooth. Both bars hold 512
quanta. No reference to the earlier positive crossing is needed.

## The inventory

The initial energy is 9,600 × (1,048,576 + 5 × 256 + 8 × 256)
= 10,098,278,400 quanta. The first view comes after 128 exchanges.
In either star, 9,387 bars are engaged and 213 are waiting. Of those
engaged, 644 loaded on positive crossings and 8,743 on negative ones.

| At the opening | Grains | Quanta |
| --- | ---: | ---: |
| In motion | 48,377 | 12,384,512 |
| In hoppers | 262 | 67,072 |
| In catches | 28,161 | 7,209,216 |
| Drivers | | 7,481,856 |
| Strain | | 4,806,144 |
| Excitation | | 10,061,426,304 |
| In flight | | 125,994 |
| Escaped | | 4,777,302 |
| Total | 76,800 | 10,098,278,400 |

The `stored` field combines hoppers, bound grains, drivers, strain
and excitation. `moving` covers free grains. `radiation` includes
elastic packets in transit. Add these three amounts to heat and
escaped energy to recover the total. The only further input is one
strike of 256 quanta. The reported release is a transfer within
this account. It counts a bar once when all three catches let go.
Using the decline in global strain as the release would miss bars
loading elsewhere.

The [camera](LIGHT.md) takes four departures per cell, one sum in
each of three bands. The test of ordinary light compares all
28,800 integers. At the opening the totals are 0 red, 3,256 green
and 139,135 blue. A view discards the seats. The arrivals before
failure determine the same diversions and light in both runs,
because the two loading strokes take the same grains and pay the
same costs. The guide orientation can affect the next response
through the seats it makes.

## What the controls rule out

On an 8 × 4 periodic slab the [test](../tools/formation.mjs) starts
each column with 0, 4, 5, 6 or 8 ocean grains. For each nonempty run
two point north, the others east. By exchange 36 the hopper at zero
has received 0, 1, 2, 3 or 3 grains respectively. Partial loads never
strain a catch. With eight grains at launch, the crust at zero has
three waiting grains both after four exchanges and after eighteen.
Strike it at four and both preparations hold. Strike it at eighteen
and B lets go. Thirty-two further exchanges leave the failed bar
empty. The once-only mechanism supplies no second payment.

The same test tries the **first decision** at each of the 9,600
addresses of the opening sphere. It measures the effect of one erg
on that bar in isolation. It sends no shocks between trials.

| First decision | Addresses |
| --- | ---: |
| Both hold, fully engaged | 6,850 |
| A alone releases | 107 |
| B alone releases | 1,340 |
| Both release | 1,090 |
| Still waiting | 213 |

These counts say nothing about the reach of a later shock. For the
[paired continuation](../tools/twins.mjs), compare each punch with its
own untouched copy at equal exchange counts. Test for a quake by a new
failure with paid release. With no further heat or elastic impulse a
quake is arrested. A mechanically quiet run has spent the impulse,
lost no bar and matches the untouched grain counts by lane, falling
headings, vanes, hoppers, loading guides, work and catches. Reflected
light can still distinguish its excitation stores. With no paid loss
report a surviving impulse as unresolved, or a lasting mechanical
difference at that reading as altered.

### Follow the release

Open [A](https://protonk.github.io/knell/star/?v=4&hold&aim=2928)
and [B](https://protonk.github.io/knell/star/?v=4&model=B&hold&aim=2928).
Both links hold the opening and mark the centre of cell 2928. Press
**Punch** once in each. Each view stays still through four exchanges.
Press **Release** to continue. Reset clears the mark and returns to
the usual motion setting. Reload the link for the prepared aim.

In A the impact feeds red and the bar holds. In B the successive losses
are 2928, then 2968, then 2967 and 3008 together. The fourth exchange
absorbs the remaining shocks. The loss of four bars returns twelve
grains to the current and releases eight ergs. The differences below
compare B with its untouched continuation. The light column counts
addresses where any band differs in the latest four departures.
Escape counts **all** quanta that have left since launch.

| Since impact | Broken | Light cells | Difference in escape |
| ---: | ---: | ---: | ---: |
| 4 | 4 | 9 | +422 |
| 32 | 4 | 435 | +1,731 |
| 192 | 4 | 7,702 | −9,832 |

At the last reading the struck run holds 5,412 more quanta in stores,
3,840 more in moving grains and 836 more in flight. Adding the change
in escape gives exactly 256. Unseating the catches has rerouted the
current and changed subsequent captures. Counting every altered cell
as a fracture would report thousands of breaks that never happened.
The exposure sums also discard the order of the four departures and
the routes of packets that met in the gas.

## Change one neighbour

Which of the four failures in B let the disturbance continue?
Take their addresses, 2928, 2968, 2967 and 3008. On an otherwise
uniform A, reverse the loading inlets at a subset of these addresses
**before any grain moves**. Use the resulting flow for the whole
preparation. The [local test](../tools/local-feed.mjs) checks every
one of the sixteen subsets in both directions of traversal. It
compares the four opening departures, the accounts, the seats, the
untouched continuations and the changes after one erg at 2928.

| Reversed inlets | Lost at 4 | At 16 | At 192 | Light cells at 192 |
| --- | ---: | ---: | ---: | ---: |
| None | 0 | 0 | 0 | 0 |
| 2968 | 0 | 0 | 0 | 0 |
| [2928](https://protonk.github.io/knell/star/?v=4&hold&aim=2928&reverse=2928) | 1 | 1 | 1 | 7,706 |
| [2928 and 2968](https://protonk.github.io/knell/star/?v=4&hold&aim=2928&reverse=2928,2968) | 4 | 46 | 79 | 7,744 |

At the opening of the last two runs the loading guides at both
addresses have been spent. The only difference in the mechanical
state is at 2968. Its first two rest positions are (0, +1) in one
run and (+1, 0) in the other. The third is −1 in each. The struck
bar at 2928 lets go in both. Its neighbour receives 64 quanta with
four grains waiting. The whole-erg term vanishes. In the first run
the left catch holds. In the second its extra tooth of stretch
lets the bar go.

The next loss is 3008. Six grains wait there. At 3048 the next
shock meets four grains and a left seat at −1. That bar fails,
opening the way beyond the original four addresses. The last loss
is 3137 on the 25th exchange. At exchange 26, 3136 holds with two
grains and one tooth of stretch. The other intact recipient, 3177,
holds with four grains and a relaxed catch. The 79 bars released
40,448 quanta, or 158 ergs. The input was one erg.

Run these from the checkout to obtain the complete list and replay
the two highlighted cases. The [browser comparison](../tools/browser.mjs)
checks material state and exposure with the scan reversed. It also
accepts the browser receipt as described in the [README](../README.md).

```sh
deno run tools/local-feed.mjs
deno run tools/browser.mjs --site 2928 --reverse 2928
deno run tools/browser.mjs --site 2928 --reverse 2928,2968
```

The four candidate addresses were chosen **after** observing B's
fracture. Enumerating their subsets cannot establish a maximum on
the sphere or a rate for other preparations. The [paired test](../tools/twins.mjs)
also renames material states, exchanges waiting guides, and exchanges
the formed seats in separate copies. At its eight-exchange reading
the outcome at 2928 follows the formed seats. These substitutions are
diagnostics. Both worked examples above form their own seats from
an empty start.

The [integer bounds](CURRENT.md) apply to closed reciprocal graphs
with the stated limits on mass, feeding and excitation. Each column
now shares at most five ergs between its driver and its strain, and
can pay a release only once. As before, cumulative traffic counters
can exhaust exact reporting range under indefinite reuse. The
comparisons here end at stated exchange counts. No calculation gives
a stellar time, gravity, a rate of rotation of matter or a measured
strength of a neutron star crust.
