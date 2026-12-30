# Cover the fourth corner

Give two stars the same blow. Leave the first alone and it eventually
loses its support. The second keeps its support until a companion arrives.
Now send the same companion to the first star, early enough to intervene.
Does it save the star?

| How the star acquired its load | Left alone | Later encounter |
| --- | ---: | ---: |
| Most of it at birth | 1 | **?** |
| Much of it later | 0 | 1 |

Here 1 means irrecoverable loss of support and 0 means the loss is
unreachable. These three entries are a problem for the reader. All four
measurements are still to be made.

## A prediction to risk

Give each row a sign. Give each column a sign. Enter 1 where they
disagree. Follow the four edges of the table back to the starting point.
Every sign occurs twice in the four comparisons. There must be an even
number of disagreements. So the covered entry is **0**.

Try another rule. Either an internal failure or a sufficiently large
outside disturbance will do. This time the covered entry is **1**.
The three visible entries alone cannot decide between the rules.

There are sixteen binary tables. Try the sixteen assignments of signs.
Flipping all four signs preserves the whole table. The eight tables with
even parity are exactly the ones you can write this way. To construct an
assignment, fix the first row sign to zero, read the two column signs
from that row and use the bottom left entry to set the second row sign.
Only the last comparison remains to be checked.

The inspiration is the cut between the two rings in
[*One Bit Is All You Need*, §§10 and 15](https://github.com/Protonk/underhand/blob/c69eaa2eb7c180082600a93f8e328518caab34f1/paper/one-bit-is-all-you-need-and-you-aint-got-it.md#15-the-two-cuts).
One extra return of either vacancy changes whether the joined ring can
move. An extra return of both leaves the verdict alone. In Knell we
will write no signs into the material to obtain this result. If we
propose a physical comparison later, we owe the reader two identifiable
ends even when the star is alone. Absence of a visitor supplies no sign.

## Do it once with the equipment already here

Run `deno run tools/local-feed.mjs` from the
[formation experiment](https://github.com/Protonk/knell/tree/e8cb0209f7af30b57c9ebe7ba5164cccb0f26fc7).
Use the first four preparations. Reverse the loading inlet at the
struck address, its neighbour, both or neither **before** admitting the
first grain. At the opening all four give the same light. Put one erg
at 2928. Count broken bars after 192 exchanges.

| Inlet at 2928 | Leave 2968 alone | Reverse 2968 |
| --- | ---: | ---: |
| Leave alone | 0 | 0 |
| Reverse | 1 | 79 |

Ask whether *any* bar broke. We get two yeses. Ask whether the loss
travelled beyond the punch. We get one. The very same four runs pass
one parity test and fail the other. Count the effect of reversing the
neighbour in the second row and subtract its effect in the first.
We get (79 − 1) − (0 − 0) = 78 additional failures.

Both changes here precede the punch. These addresses were selected
after a fracture was seen. The [old mechanism](FORMATION.md) spends
each bar once. It cannot tell us whether a repair will hold.

## Prepare two pasts

In [two calculations for PSR J1614−2230](https://arxiv.org/abs/1103.4996),
Tauris and colleagues obtained a neutron star of about two solar masses
from birth masses of about 1.95 and 1.7 solar masses. The difference
matters to anyone trying to infer how much material was added later.

Make the smallest specimen in which a surface contact can disturb a
second layer. Supply the same stock of grains and work twice. In A
put most of the load in place before the structure locks. In B let a
smaller structure lock and admit the rest through its surroundings.
Show the intermediate states. Take away the instructions for making
the specimen.

At the punch compare the whole ordinary exposure, the struck patch,
the inventories of material and energy, and the applied load. Record
any differences behind the patch. A failed match is a result. If even
the complete states agree, the same rule and the same surroundings
must give the same set of possible futures.

## Open two futures at the punch

1. Copy each preparation. At one named surface contact deposit 256
   quanta, one erg. Keep an untouched copy for every trial.
2. Offer two continuations. In one the specimen receives no further
   help. In the other a separately prepared companion can make a local
   contact. Account for its material, work and any escape. Use the
   same approach in both rows. In each row verify agreement of the
   star across the two futures up to the first possible influence,
   separately with and without the punch. Record a missed meeting.
3. At a catch that closes, find where the decrease in stored energy
   went. At a catch that opens, pay the cost. Follow the freed grains.
   Try a second closure. Try reversing the order of independent moves
   and keep both successors when moves compete.
4. Cover one cell before running the experiment. Write the prediction
   from the other three when possible. Uncover it even if the wager
   fails. Publish all eight accounts.

A rotating remnant can depend on angular momentum for support and
[lose that support as it spins down](https://pmc.ncbi.nlm.nih.gov/articles/PMC5255524/).
A [merger admits several outcomes](https://ligo.org/science-summaries/gw170817postmerger/),
including a surviving neutron star. These motivate the two questions
we ask of a loaded specimen. No conversion from a broken contact to a
black hole, or from a count of moves to seconds, is available here.

## Decide what to count before looking at the light

Mark the faces across which the specimen must carry a specified load.
Give a test for a connected path that can carry it. A paid opening is
a local failure. A subsequent repair belongs in the account as well.
A quiet return spends the disturbance without a paid failure and
recovers the mechanical state of the untouched continuation. Keep
permanent changes without a quake separate.

On a finite specimen draw every reachable state, including pending
transfers and any unspent visitor. Starting from the states that carry
the load, work backwards along all legal moves. An unsupported state
left out of this set has lost support irrecoverably under those rules.
A moving state can be in that set of losses. A resting state can be
sound.

For each starting state ask whether reaching such a loss is impossible,
possible or inevitable. A safe resting place or a repeatable safe circuit
can defeat inevitability. A single circuit cannot establish safety on a
different branch. Preserve mixed verdicts. Report an unfinished search
as open. Call an encounter necessary within these trials only after
excluding loss along every allowed solitary continuation and showing
a path to loss with contact. Run that comparison on the controls too.

Also choose an integer count with a stated stopping rule. Subtract
each untouched count from its punched partner to get R. Report

    (R later, encounter − R later, alone)
      − (R early, encounter − R early, alone).

Zero would mean that the encounter changes this punch effect by the
same amount in both histories. Changing the count can change the answer.

## What goes aboard

First leave a small case another reader can work by hand, an exhaustive
check, and an example that defeats an attractive inference. Replay the
same preparation in a browser. Only carry a contact rule onto the sphere
after checking its assumptions there. Keep the original 2928 experiment
available. On a larger body a wave still travelling at the last reading
must remain an open case.
