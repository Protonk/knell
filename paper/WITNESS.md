# Following a blue departure

These readings use the [original preloaded star](https://protonk.github.io/knell/star/?v=4&model=legacy).
Run `deno run tools/witness.mjs` from the checkout for the flat control,
sphere sample, sealed vent and matched strikes. Try the same vent on
the [optical bench](https://protonk.github.io/knell/paper/bench/).
The [formation study](FORMATION.md) follows the new preparations.

On `slab(8, 4)` with `wind: 0, jet: 8`, two blue quanta leave cell 2 at
step 5. Sealing vent 2 removes that departure. Two blue quanta then leave
cell 3 at step 6. Turning the material axis to 1 removes all blue output
during the 12-step check. With `air: false`, all 16 blue quanta escape
at cell 2 at step 5. Reversing the cell traversal gives the same final
fluid state. All tested steps conserve total inventory.

On the sphere with 40 cells along each face edge, the opening exposure
at cell 980 collects 30, 9, 2 and 2 blue quanta at contacts 125 through
128. That makes 43. Sealing vent 980 from launch with the same initial
stores gives 11, 48, 2 and 0. Above the sealed vent all 61 come from
neighbouring columns. At cell 1 the corresponding sum falls from two
to zero when its vent is sealed.

Follow cell 1 back to contact 126. Its crust holds directional counts
`[2, 0, 1, 0]`, the easy axis runs east and west, and the reserve holds
1,048,113 quanta. One excess eastbound grain vents at contact 127,
drawing 16 quanta from the reserve into a blue beam. The column now
holds one grain below, three in the crust and one in the gas. At
contact 128 the gas returns two quanta, carries twelve sideways and
lets two escape. With transparent gas all sixteen escape.

Strike cell 4020 after 128 contacts. Within four further contacts its
bolt breaks and releases 3,072 quanta. The matched untouched branch
keeps its bolt. At cell 820 both bolts stay intact over the same
interval. Each strike adds 256 quanta. These checks cover the named
addresses and comparison depths.

## Two crossings before departure

For an output at contact t, read the local debit and every incoming
lateral share at t−2. Their sum must equal the beam waiting at t−1.
Count the gas **at t−1** to predict escape at t. At address 980 these
are the four contributions to the opening exposure. An entry such as
981×30 means thirty carried quanta from address 981.

| Outlet | Departure | Local | Carried from | Waiting | Gas | Escape |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| Open | 125 | 0 | 981×30 | 30 | 0 | 30 |
| Open | 126 | 0 | 940×12 + 981×49 | 61 | 1 | 9 |
| Open | 127 | 16 | none | 16 | 3 | 2 |
| Open | 128 | 16 | none | 16 | 2 | 2 |
| Sealed | 125 | 0 | 940×36 + 981×46 | 82 | 2 | 11 |
| Sealed | 126 | 0 | 940×48 | 48 | 0 | 48 |
| Sealed | 127 | 0 | 940×12 | 12 | 1 | 2 |
| Sealed | 128 | 0 | none | 0 | 1 | 0 |

The seal is in place from launch. It changes both the neighbouring
supplies and the occupancy that scatters their arrival. Every sealed
departure in this window has a neighbouring supplier. The backtrace
assumes intact guides before the intervention and does not attribute a
particular quantum after two beams merge.
