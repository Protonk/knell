# Knell · NA64* in your pocket

[Visit Knell](https://protonk.github.io/knell/) ·
[Punch the star](https://protonk.github.io/knell/star/?v=3) ·
[Read the paper](https://protonk.github.io/knell/paper/) ·
[Try the optical bench](https://protonk.github.io/knell/paper/bench/)

Can a disturbance open a passage that was closed when it set out?
The blue light on this star comes from a current flowing through the
crust. Give one patch an erg and watch what escapes through the gas.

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

## Reproduce a strike

From a clean checkout on main, use a POSIX shell, Elan with the
[project toolchain](lean-toolchain) installed, and Deno 2 or Node 22+.
The check calls Lean from a trusted local script and needs no packages.

```sh
./check
```

Replay the upper-right example and its untouched continuation with
`deno run tools/browser.mjs --site 2928 --at 128 --after 192`. With
Node replace `deno run` by `node`. The star opens after 128 exchanges.
This replay strikes at that contact and measures both branches after
another 192. The report also keeps the first four exchanges as one
exposure. One erg equals 256 quanta.

| Opening cell | Broken links after 4 | After 32 | After 192 |
| --- | ---: | ---: | ---: |
| 980, centre | 4 | 4 | 4 |
| 945, just right of centre | 0 | 0 | 0 |
| 2928, upper right | 16 | 429 | 1,094 |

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
   crystal and gas. The [study](paper/CURRENT.md) derives the accounts
   and specifies the conditions for a bolt to fail.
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
