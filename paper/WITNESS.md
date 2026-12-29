# Following a blue departure

Run `deno run tools/witness.mjs` from the checkout. It checks a flat control,
a live sphere sample, a sealed-vent comparison, and matched punch cases
without calling the renderer.

On `slab(8,4)` prepared with `wind:0, jet:8`, step 5 sends two blue units
from cell 2. Sealing vent 2 removes that output at step 5; it appears at cell
3 at step 6. Turning the material axis to 1 removes blue output during the
12-step check. With `air:false`, 16 blue units escape instead of being split.
The same preparation stepped in reverse cell order gives the same final
fluid state. All tested steps conserve total inventory.

For the sphere's default 40-cell side, centre comparison site 980 at contact
128 has a four-contact blue exposure `[30,9,2,2]`, total 43. Sealing outlet
980 at the same initial stores changes it to `[11,48,2,0]`, total 61. This
is not extinction: incoming carries from neighboring columns remain possible.
The four bins are retained departures from the four most recent contacts,
not four labelled particles. At site 1, the corresponding summed blue value
falls from 2 to 0 when its outlet is sealed.

A local backward example at site 1: at step 126 crust directions are
`[2,0,1,0]`, the axis is east, and reserve is 1,048,113. The easy east
overflow is one unit. At step 127 it vents, debiting 16 reserve units into a
blue beam at site 1. Before step 128, at 127, the local column contains one ocean, three
crust and one gas units. The opaque exterior applies
`scatter(16) = {reflect:2, carry:12, escape:2}`. Two blue units leave at site
1. This identifies the local debit, beam and split, but not unique ancestry
through merged transfers. With `air:false`, all 16 escape.

At contact 128, punching site 4020 and running four contacts breaks that
bolt and releases its 3072 load; the matched untouched branch keeps its bolt.
A punch at site 820 leaves its bolt intact, as does its matched control. Each
punch adds 256 to the ledger. These are finite address-specific witnesses,
not a necessity result for every punch or continuation.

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
