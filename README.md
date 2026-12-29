# Knell · NA64* in your pocket

[Visit Knell](https://protonk.github.io/knell/) ·
[Strike the star](https://protonk.github.io/knell/star/) ·
[Read the paper](https://protonk.github.io/knell/paper/) ·
[Source on main](https://github.com/Protonk/knell)

Can one erg open a way that was closed when it arrived?
Press **Arm**, then tap or click a spot on the star. Tap again to
move the mark. **Freeze** lets you drag the star to see the far side.
**Release** resumes the spin from that view. Your mark travels with
the crust, even out of sight. Only **Punch** spends the erg.
Reset with the arrow at the upper right to try another spot.
With reduced motion enabled, the view starts frozen.

With the star focused, Space freezes or releases the view. Turn the
frozen star with the arrow keys. Press A to arm, Enter to mark the
centre, P to punch and R to reset.

Open the [lab](https://protonk.github.io/knell/star/?lab) to inspect
the first return and compare it with the untouched turn. At the bright
split you can try [the bridge](https://protonk.github.io/knell/star/?site=0)
and [closure](https://protonk.github.io/knell/star/?site=0&path=close)
from the same contact.

## Repeat the first turn

From a clean checkout on main, use a POSIX shell, Elan with the
[project toolchain](lean-toolchain) installed, and Deno 2 or Node 22+.
The check calls Lean from a trusted local script and needs no packages.

```sh
./check
```

For a single replay with its control, use `deno run tools/turn.mjs --site 0`
or `node tools/turn.mjs --site 0`. The [camera](paper/LIGHT.md) keeps
the point you marked in crust coordinates. The machine uses its sector
(0 to 47) and the contact at the moment of the punch. Site 0 faces
the opening camera. The exterior packet and the marked tooth first
meet again at socket 24. The tooth completes its first positive winding
at 0 after visiting all intervening sockets. Read the directed edges,
since a reversed excursion can also end at 0.

At 0 the brace can fall from 12 to 7. Look for the five missing units
in red. Try closure on the same primed contact and the brace stays at
12. At 1 the added unit stays where it landed. The preparation holds
16 ergs and either strike brings the account to 17.

## Follow the release

1. The [engine](site/star/engine.mjs) carries the packet into a heated
   neighbour. The [turn study](paper/TURN.md) explains the competing
   permissions, the physical diagonal and the grip threshold.
2. The [live face](site/star/face.mjs) transfers five units from 12
   against 1. The [flow study](paper/FLOW.md) follows the source law.
   [Lean](Knell/Face.lean) proves the integer balance. The
   [comparison](tools/face.mjs) checks all ordered pairs through 64.
3. The [contact checks](tools/turn.mjs) measure return and compare the
   [browser receipts](site/star/circuit.mjs) across all patches. The
   [alternative search](tools/search.mjs) removes the shutter and guide
   separately and together. With both absent, the primed catch stalls.
4. The [earlier experiments](paper/ROOTS.md) explain why restoring
   a position can lose a permission or a direction. Reproduce them with
   [these controls](tools/antecedents.mjs).

This is an integer experiment with prepared directed contacts and a
stored load. The star can release its own reserve. The title borrows
a number from [NA64](https://home.cern/science/experiments/na64/).
[NA63](https://en.wikipedia.org/wiki/NA63_experiment) supplied the
question about alignment at fixed incident cost.
