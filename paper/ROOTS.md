# What came back?

Run `deno run tools/antecedents.mjs` for the [three small controls](../tools/antecedents.mjs).
Paths below refer to the linked revisions.

## A permission can be spent

[Ordinary](https://github.com/Protonk/ordinary/tree/82a0c070221782a2dc5b4409fedfbca18d2258de)
82a0c070221782a2dc5b4409fedfbca18d2258de, studies/fossil.md §I.
Number the three rows of four from zero. A large orthogonal neighbour
permits a flip. Rows wrap. Measure twelve times the released energy
by 12H+3D+N(12−N), counting equal orthogonal and down-right pairs
once each as H and D, with N large. Start with bits 1,3,4,6 set.

| Mask before | Flip | Large neighbour used | Mask after |
| --- | --- | --- | --- |
| 90 | 8 | 4 | 346 |
| 346 | 11 | 8 | 2394 |
| 2394 | 8 | 4 | 2138 |

Shrinking 8 at 346 costs 12. Growing 11 changes the loss of an unequal
bond into the loss of an equal one, shifting this price by −24. The
population term for shrinking goes from 32−35 to 35−36, contributing
+2 to the change. Thus the new price is −10. Remove wrap and 8 loses
its power to license 11. After departure 11 has no large neighbour.
A breadth-first search over legal flips returns by 7,11,7 via 2266
and 218. Three flips suffice also via 8,11,8. At least three are
needed since 11 needs a neighbour and that new bit must be erased.
This minimum concerns accepted flips only.

parley/examples/fossil.lisp asks which visit survives cuts with optical,
gate and bond data. site/library/latch.lisp asks for a latch at reunion.
Here the current mask licenses further flips. It cannot distinguish
staying at 90 from going out and returning. Keep the visitor bit separately
to ask that history question. We drop thermal weights and illumination.

## A reflection can stop a join

[Swirl](https://github.com/Protonk/swirl/tree/aab62f196be4e58316e2a9b581eed201a264a4e2)
aab62f196be4e58316e2a9b581eed201a264a4e2, welcome/opening.md and
notes/together/{README,pair}.md. Replace the smaller positive stock by
the sum. The larger survives as the next smaller, so calls obey the
Fibonacci recurrence after the first two. The seed fixes their values.
(2,7) gives 9 then 16. Both (3,5) and (5,3) say 8 then 13. Their first
successors (8,5) and (5,8) add to (13,13) and stop. Advance only the
first once more and (13,21) says 34. Advancing both reinstates the tie.
This is the same cancellation seen with (147,76) and (76,147) in
Together. Reflect the second before adding and the original first join
becomes (16,10), saying 26. A history of sums loses relative orientation.
Keep the directed sides when permission depends on them.

## A station can return without its mark

[Widdershins](https://github.com/Protonk/widdershins/tree/82939e6ed4f86fb5c4df3985f94eec694b41100f)
82939e6ed4f86fb5c4df3985f94eec694b41100f. In notes/clocks-and-references.md
both 0,1,0 and 0,2,0 issue the same tick. Retain a crossing if it matters.
I ran `python3 -B experiments/carried_mark.py`. For A=0,B=1,C=i the
three direct similarities in experiments/triangle_continuation.py send
AB to BC, BC to CA, CA to AB. Carry both endpoints. A returns to A,
B to B. Compose the last comparison with a half turn about A. A still
returns, B lands at −1 and the next BC comparison sends it to B instead
of C. Our check expands these maps on dyadic inputs. A reusable local
direction needs a second comparison. Even passing both endpoint tests
alone cannot certify winding, since a retraced path also restores both.
