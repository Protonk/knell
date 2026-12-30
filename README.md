# Knell · NA64* in your pocket

[Visit Knell](https://protonk.github.io/knell/) ·
[Punch the star](https://protonk.github.io/knell/star/?v=4) ·
[Read the paper](https://protonk.github.io/knell/paper/) ·
[Try the optical bench](https://protonk.github.io/knell/paper/bench/) ·
[Open the fourth corner](https://protonk.github.io/knell/paper/square/)

Two stars give off the same light at every corresponding patch.
They have identical energy and grain counts. Give cell 2928 one erg.
In [one star](https://protonk.github.io/knell/star/?v=4&hold&aim=2928&reverse=2928)
one bar breaks. In [the other](https://protonk.github.io/knell/star/?v=4&hold&aim=2928&reverse=2928,2968)
79 break. The struck patch starts in exactly the same state. The
[difference](paper/FORMATION.md) lies one patch away.

Both links open with the same target held. Press **Punch** in each,
then **Release** to continue. Reload a link to repeat that setup.
The front page opens [star A](https://protonk.github.io/knell/star/?v=4).

Press **Command** to hold the spin or **Release** to resume it.
While disarmed, you can drag the held star to turn it freely. The
spinning star ignores touches until you arm. With reduced motion,
the star starts still.

Press **Arm** to aim whether the star is still or spinning. Touch or
click the star and a ring and dot mark the spot immediately. Slide
or touch again to move the mark. While armed, dragging only aims.
The mark follows the crust, even out of sight.

Only **Punch** adds one erg. A smaller amber ring marks the strike.
If the star is held, you see the first four exchanges and the view
stays put. Reset with the arrow at the upper right.

With the star focused, Space holds or releases the spin. The arrow
keys turn a held, disarmed star. Press A to arm, Enter to aim at the
centre while armed, P to punch and R to reset.

## Can a repair open the next layer?

On the [two-layer specimen](https://protonk.github.io/knell/paper/square/),
step through **B · Encounter**. At move 5 a repair restores support and
releases 96 quanta. At move 6 they open the deep jaw. Switch to the
untouched control or try a path that avoids loss.

Then **Reveal** A and **Compare two remnants**. Let the loose grain
escape on one path and seat it on the other. Both end with exactly
the same total light. Only one can lose support under a fresh punch
in isolation. The [experiment](paper/SQUARE.md) traces the two
histories and checks what a record of individual flashes would show.
The [original plan](paper/FOUR-CORNERS.md) gives the wager.

```sh
deno run tools/square.mjs
deno run tools/remnants.mjs
deno run tools/divert.mjs
deno run tools/threshold.mjs
```

**Run the sphere** on that page to divert the shock from 2928 into
the specimen. The front page keeps the original connection to 2968.

## Reproduce a strike

For the published experiment, download the [source archive](https://protonk.github.io/knell/knell.zip)
or check out the [published revision](https://protonk.github.io/knell/revision.txt).
From the source root use a POSIX shell, Elan with the
[project toolchain](lean-toolchain) installed, and Deno 2 or Node 22+.
The check calls Lean from a trusted local script and needs no packages.

```sh
./check
```

The [plate test](tools/formation.mjs) checks capture and the first
decision at every cell. The [inlet test](tools/local-feed.mjs)
compares all sixteen subsets of the four addresses that failed in
star B. Those addresses were chosen after observing B.

```sh
deno run tools/formation.mjs
deno run tools/twins.mjs
deno run tools/local-feed.mjs
deno run tools/browser.mjs --site 2928 --reverse 2928
deno run tools/browser.mjs --site 2928 --reverse 2928,2968
```

With Node replace `deno run` by `node`. The last two commands reverse
the listed inlets before launch. They strike at the opening after
128 exchanges and follow the struck and untouched runs for another
192. The first four exchanges after each strike make one exposure.
One erg equals 256 quanta.

| Preparation at cell 2928 | Losses after 4 | After 32 | After 192 |
| --- | ---: | ---: | ---: |
| [A](https://protonk.github.io/knell/star/?v=4&hold&aim=2928) | 0 | 0 | 0 |
| [B](https://protonk.github.io/knell/star/?v=4&model=B&hold&aim=2928) | 4 | 4 | 4 |
| A with inlet 2928 reversed | 1 | 1 | 1 |
| A with inlets 2928 and 2968 reversed | 4 | 79 | 79 |

For the first two rows replace `--reverse` and its list with
`--model A` or `--model B`. A and B reverse the orientation of
every loading inlet relative to one another. The [Lean proof](Knell/Formation.lean)
establishes the common strain energy for the two specified sets of
rest positions.

The [browser test](tools/web.js) runs in the console on the front
page, full view or belt lab and resets the run. To inspect your own
strike in the full view, evaluate
`JSON.stringify(document.querySelector("canvas").read().record)`.
Pass that JSON as a single argument after `--record` to
`deno run tools/browser.mjs`. The [replay](tools/browser.mjs) checks
the point and receipt, repeats the exchanges in reverse traversal
order and compares all stocks and each outgoing band at every cell.

## Follow the light

1. The [material](site/star/current.mjs) moves grains through the ocean,
   crystal and gas. The optical bench uses the [original preloaded star](https://protonk.github.io/knell/star/?v=4&model=legacy)
   with its [twelve-erg bolts](paper/CURRENT.md). Use `--model legacy`
   for that control.
2. The [witness](paper/WITNESS.md) follows a blue packet through a vent.
   [Block it](tools/witness.mjs), turn the guide or make the gas
   transparent while keeping the same starting inventory.
3. [Lean](Knell/Current.lean) proves that scattering accounts for the
   whole packet. The [comparison](tools/balance.mjs) checks the live
   operation through 4,096 quanta.
4. The [camera](paper/LIGHT.md) receives the [last four departures](site/star/exposure.mjs)
   at each cell. The [address check](tools/browser-pair.mjs) strikes
   two latitudes with the same longitude.

## The original control

In the [48-tooth belt lab](https://protonk.github.io/knell/star/?lab)
try [the bridge](https://protonk.github.io/knell/star/?site=0)
and [closure](https://protonk.github.io/knell/star/?site=0&path=close)
from the same contact. Run `deno run tools/turn.mjs --site 0`.
The [turn study](paper/TURN.md) and [alternative search](tools/search.mjs)
explain the two legal responses. The [face derivation](paper/FLOW.md)
connects the [balance proof](Knell/Face.lean) to that instrument.
[Earlier experiments](paper/ROOTS.md) supply the small controls.

Knell is an arithmetic experiment. The name adds one to
[NA63](https://en.wikipedia.org/wiki/NA63_experiment), which supplied
the question about alignment at fixed energy.
[CERN's NA64](https://home.cern/science/experiments/na64/) has its
own programme.
