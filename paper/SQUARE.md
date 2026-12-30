# The fourth corner

[Run the experiment](https://protonk.github.io/knell/paper/square/) ·
[Read the plan as filed](https://github.com/Protonk/knell/blob/a896e44a60b695a99448b1417f95e7182a9ddaa2/paper/FOUR-CORNERS.md)

Start in **B · Encounter**. Step forward five times. The middle jaw
has just caught a grain. Both jaws carry the load again. Read the
number beside the deep jaw before taking another step.

## What did the repair cost?

The punch put 256 quanta at the cap. In this example a visitor
arrives before the cap moves. It brings 128 quanta of impulse and
one loose grain. The cap sends half of 384 down and half out as
light. It takes exactly 192 to free the two middle grains.

| Move | Middle seated | Deep seated | Waiting at depth | Can support return? |
| --- | ---: | ---: | ---: | --- |
| 3. Transmit at the cap | 2 | 1 | 0 | Yes |
| 4. Open the middle jaw | 0 | 1 | 0 | Yes |
| 5. Seat one loose grain | 1 | 1 | 96 | Yes |
| 6. Open the deep jaw | 1 | 0 | 0 | Yes |
| 7. Let the deep grain escape | 1 | 0 | 0 | **No** |

A loose grain carries 96 quanta. Seating it releases those 96
to the other jaw. The repair at move 5 pays for the break at
move 6. The two grains still loose in the middle at move 7 can
reach only the middle jaw or the exit. There is work left to do
after the support is gone for good.

Now choose **Avoids loss**. The punch passes through first.
The deep jaw receives 64 and spends it. The visitor arrives and
the deep jaw receives another 32. Both amounts are below 96.

Try a third order in [the test](../tools/threshold.mjs). Let the 64
wait for the 32. The deep jaw can open while the middle stays intact.
A missing deep grain by itself cannot establish that a repair took place.

## Make the specimens

Slide three grains down one throat. With the throat open, fill the
deep jaw first. Once it locks, admissions go to the middle. Each
jaw has two seats. The fixed cap and the two jaws are in series.
Apply one unit of load. Each jaw needs at least one seated grain.

| Preparation | Before locking | After locking | Middle, deep |
| --- | --- | --- | --- |
| A | Deep, deep, middle | Nothing | 1, 2 |
| B | Deep | Middle, middle | 2, 1 |

Press **Loading** to start with the supply still outside. Each
admission releases 96 green quanta. At the punch, both integrated
exposures are (0, 288, 0) in red, green and blue. All fields except
the two occupancies agree within a column. The cap is identical.
The specimen carries no A or B label.

The [material](../site/star/specimen.mjs) uses these rules.

* A positive impulse reaching an occupied jaw pays 96 per seated
  grain to open the whole jaw if it can. Any excess leaves as red.
  Otherwise the middle passes half down, rounded down, and emits
  the balance. The deep jaw and empty jaws emit all unspent impulse.
* A freed grain can escape with its 96 or seat again where it came
  loose if there is room. Escapes are final. A pulse can wait while
  another arrives. Every enabled choice has a successor.
* The visitor starts two moves away. On contact its grain enters
  the middle return track and its impulse reaches the cap. Offset
  the track by one and the grain escapes carrying 96 while 128
  leaves as blue. In the solitary column there is no visitor.
* The load is a capacity test. It does no work. The fixed guides,
  the lock, the half transmission and the complete transfer at
  closure are assumptions. The latter permits lossless circuits.

Count bound grains at zero binding energy. Add 96 for each unbound
grain including those in stock, in transit or gone. Add all impulse,
including the visitor's, and all light already emitted. The sum
is constant except for the punch. These totals include the surroundings.

| Boundary | Grains | Untouched | Punched |
| --- | ---: | ---: | ---: |
| Alone | 3 | 288 | 544 |
| Encounter or miss | 4 | 512 | 768 |

## Open the table

A paid opening counts as a local failure. To test for permanent
loss, mark every state carrying the load and work backwards until
no more states can reach the marks. All remaining states are lost.
A state with a repair available still has a mark.

The [search](../site/star/reach.mjs) starts a second pass from
the losses. Add a predecessor if it has exits and every exit
has been added. Membership means loss is inevitable. A resting
place or a circuit outside this set permits avoidance. No rule
says a choice must eventually be taken just because it recurs.

| Row | Boundary | Run | States | Moves | Resting states | Circuit | Permanent loss | Paid openings |
| --- | --- | --- | ---: | ---: | ---: | --- | --- | --- |
| A | Alone | Untouched | 1 | 0 | 1 | No | Never | 0 |
| A | Alone | Punch | 6 | 5 | 2 | No | Either | 1 |
| A | Encounter | Untouched | 18 | 25 | 2 | No | Never | 0 |
| A | Encounter | Punch | 185 | 386 | 7 | Yes | Either | 0, 1, 2 |
| B | Alone | Untouched | 1 | 0 | 1 | No | Never | 0 |
| B | Alone | Punch | 4 | 3 | 1 | No | Never | 0 |
| B | Encounter | Untouched | 10 | 12 | 1 | No | Never | 0 |
| B | Encounter | Punch | 72 | 140 | 4 | Yes | Either | 0, 1, 2, 3 |

**Either** means there is a path to loss and a path that avoids it.
All searches closed. In B contact is necessary for loss among these
trials. The visitor alone cannot do it. A missed encounter gives the
solitary verdicts in both rows with and without the punch. The
[audit](../tools/square-audit.mjs) pairs the internal moves in each
row up to contact, including the prefixes where the punch has
already run its course.

Can a visitor arrive **after** the last local move and still help?
Try **A · Alone** and take the loss path to its end. The middle
grain has escaped. Now reveal **A · Encounter**, choose **Late
arrival** and stop at move 3. Every field except the incoming
packet matches that solitary ending. The visitor can still fill
the empty seat. Its grain can also escape. The word *permanent*
depends on what can still get in.

For a quiet return require rest, no opening and a match to a
resting untouched continuation, retaining escaped grains and
dropping only the light. B alone returns quietly. A alone always
opens once. Even the path that restores the original arrangement
has undergone a failure. Both punched encounters permit a quiet
path, a repair to a control arrangement and a changed ending after a
break. No changed resting state without an opening was found.
Circuits continue to move.

Only the last column stops after eight moves or earlier rest.
An opening counts once even when two grains leave, and a later
opening counts again. The window includes approach moves. Each
untouched count is zero. The encounter changes the punched count
by −1, 0 or 1 in A and by 0, 1, 2 or 3 in B. Taking all independent
differences B minus A gives **−1 through 4**, including zero.
These are possibilities. There is no probability measure over paths.

### What was under the cover?

The [plan](FOUR-CORNERS.md) proposed that one sign from each row
and one from each column might suffice. A disagreement scores one.
[Lean](../Knell/Square.lean) proves the fourth entry must then be
the exclusive OR of the other three, and proves the converse.
The plan's example used hypothetical bits. Here A alone and B
with contact are both mixed. The original test gives **no prediction**
for A with contact. Opening it gives another mixed result.

Two questions chosen **after** the search illustrate the danger of
supplying the missing bits ourselves.

| Score a one if loss… | A alone | B alone | B encounter | Predicted A encounter | Measured |
| --- | ---: | ---: | ---: | ---: | ---: |
| Can happen | 1 | 0 | 1 | 0 | **1** |
| Must happen | 0 | 0 | 0 | 0 | 0 |

The first table rules out independent signs for that question.
The second passes even if every sign is the same. Neither result
locates a physical vacancy.

## Make two pasts with the same punch

Reveal **A · Encounter**. Choose **Compare two remnants**.
The [calculation](../site/star/square.mjs) groups supported resting
states by every field except the jaw occupancies. There is one
pair. Trace each member back to move 5. A grain has just taken
the first middle seat. One grain is still loose.

* **Escape.** Let it go. The deep jaw spends the 96 it received.
* **Seat.** Catch it. The two closures put 192 at depth. Both deep
  grains come free. Catch one and let the other escape.

| At rest | Red flashes on this path | Green | Escaped grains | Middle, deep |
| --- | --- | ---: | ---: | --- |
| Escape | 192 + 96 + 96 | 288 | 1 | 1, 2 |
| Seat | 192 + 96 + 48 + 48 | 288 | 1 | 2, 1 |

Both have emitted **384 red**, carry the load and have no visitor
or pending impulse. The 672 quanta of light and 96 on the escaped
grain account for all 768. The same starting specimen has made both
of our original load arrangements.

Keep an untouched copy of each remnant. Give a fresh copy of each
another erg, bringing each account to 1,024. Leave both alone.
The first has six reachable states including a permanent loss.
The second has four and no loss. Both controls sit still.

Would a better observation of the first punch suffice? Run two
copies from the same start. Allow either to make a dark move alone.
Require them to emit the same next flash together, ignoring the
waits. The [paired search](../tools/remnants.mjs) visits 3,767
pairs of states, including returns around circuits. The two
remnants never occur together. **Recording each flash in sequence distinguishes
these pasts. Adding the flashes erases the distinction.**
This follow-up was chosen after opening the table.

## Send a pulse from the sphere

Press **Run the sphere**. Turn the loading inlets at 2928 and 2968
in [the original star](FORMATION.md). Strike 2928 once after 128
exchanges. On a separate copy, reroute the shock that would have
entered 2968 from 2928 into the specimen instead. Leave every
other connection in place.

| Sphere | Bars broken after 4 exchanges | After 192 | Transferred |
| --- | ---: | ---: | ---: |
| Untouched | 0 | 0 | 0 |
| Original connection | 4 | 79 | 0 |
| Diverted | 1 | 1 | 64 |
| Diverted, neither inlet turned | 0 | 0 | 0 |

The [line](../site/star/divert.mjs) takes 64 quanta out of the
receiver's inbox. It cannot return anything upstream. The source
can discharge only once. With no heat or shock pending by 192,
no further breaks can start in these runs. An unfinished wave
would leave this check open.

The line allows delivery before or after any legal visitor prefix.
The specimen receives **no separate punch**. With the visitor,
A admits loss and B excludes it. With no visitor or a miss,
both exclude it. The specimen's grains stay separate from the
sphere's fluid. The front page retains the original connection.

### Change one quantum

Hold the visitor's grain fixed. [Try every impact](../tools/threshold.mjs)
from 0 through 512 quanta. The first value admitting permanent loss
in each trial is below. Every larger tested value also admits it.
All positive cases still have a path that avoids loss.

| Other impulse | A | B |
| --- | ---: | ---: |
| None | 192 | 384 |
| 64 from the line | **128** | 320 |
| 256 from a punch | 0 | **128** |

Our visitor sits on two thresholds. At 127 the line cannot do it
in A and the direct punch cannot do it in B. From 192 on the
visitor alone is a confounder in A.

Before the first opening, each quantum at the middle took at
least two at the cap. Each at depth took at least four, except
that the visitor can seat once in A and contribute 96 directly
to depth. B has no free middle seat. Below 192 incoming quanta
in A, neither 96 at the middle nor 192 at depth is attainable.
Below 384 in B, neither 192 at the middle nor 96 at depth is
attainable. At equality let both impulses arrive before the cap
moves. Open the middle and let every loose grain escape.
[Lean](../Knell/Threshold.lean) checks the bounds on these projected
impulses and the arithmetic of the joint arrival. The finite search
checks the actual moves.

## What could we infer about a star?

Imagine learning only a remnant's present inventory and integrated
light. Which observations could exclude a late addition of material?
In this specimen the flash sequence can separate two particular
histories. A measurement at rest can miss even whether an isolated
disturbance admits failure.

The [stellar examples in the plan](FOUR-CORNERS.md#prepare-two-pasts)
motivate varying how much arrived late and whether an encounter
follows. The visitor here is one grain and a pulse. The support test
spans two jaws. The calculation supplies no gravitational equilibrium,
spin evolution, merger dynamics, collapse criterion or stellar
timescale. It cannot tell us whether a neutron star requires a merger
to become a black hole.

## Repeat

The numerical results use [this revision of the material and tests](https://github.com/Protonk/knell/tree/cd45d9080cb8dd60528baa6aa783019b569a2a8f).
Use the [published revision](https://protonk.github.io/knell/revision.txt)
or its [archive](https://protonk.github.io/knell/knell.zip). From
the source root run the following with Deno 2 and the project Lean
toolchain. With Node 22 or newer replace `deno run` with `node`.

```sh
deno run tools/specimen.mjs
deno run tools/reach.mjs
deno run tools/square.mjs
deno run tools/square-audit.mjs
deno run tools/remnants.mjs
deno run tools/divert.mjs
deno run tools/threshold.mjs
lean Knell/Square.lean
lean Knell/Threshold.lean
```

The [graph test](../tools/reach.mjs) enumerates every directed graph
on one through three labelled states with every assignment of
support, starting at state zero. A search exceeding 10,000 states on
the bench returns open with no verdict bit.

In the figure console, call `JSON.stringify(document.querySelector("main").read())`.
Pass the entire string as one argument to `deno run tools/square.mjs --record`.
For the sphere run, use `#transfer` in place of `main` after it
finishes and use `tools/divert.mjs`. Both commands compare the
complete report, including the visually covered cell in the square.
