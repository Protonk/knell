# Knell

[**Punch a neutron star**](https://protonk.github.io/knell/) · [Read the paper](https://protonk.github.io/knell/paper/) · [Try the fourth corner](https://protonk.github.io/knell/paper/square/)

What can you tell about a star’s past from the light it gives off?

When you punch NA64\*, Knell puts one erg into the patch you chose. You see the struck star. Behind the scenes, the model also follows a copy that never received the punch.

## Give two stars the same punch

Open each link. Both stars are held with cell **2928** marked. Press **Punch**, then **Release**. Reset clears the mark. Reload the link to restore it.

| Preparation | Bars broken after 4 exchanges | After 32 | After 192 |
| --- | ---: | ---: | ---: |
| [Reverse the inlet at 2928](https://protonk.github.io/knell/star/?v=4&hold&aim=2928&reverse=2928) | 1 | 1 | 1 |
| [Also reverse its neighbour at 2968](https://protonk.github.io/knell/star/?v=4&hold&aim=2928&reverse=2928,2968) | 4 | 79 | 79 |

The inlets guide grains **during formation**. Both preparations start from [star A](https://protonk.github.io/knell/star/?v=4) with the indicated inlets reversed before loading. At the opening, all 28,800 light readings agree between the two preparations. Even the struck patch is identical. One patch away, two catches have exchanged their resting positions.

The picture shows escaping light. The [calculation](tools/local-feed.mjs) counts broken bars. We chose these addresses after seeing a fracture and tried all sixteen ways of reversing the four inlets involved. [Follow a quarter erg to the neighbour.](paper/FORMATION.md#change-one-neighbour)

## Try to recover the history

In [the fourth corner](https://protonk.github.io/knell/paper/square/), a small crystal can repair itself. Choose **Reveal**, then **Compare two remnants**. Start both paths at move 5, just after a grain has restored support. One loose grain remains. Follow each path to the end. The table reports what can happen when we give each remnant a fresh erg in isolation.

| Its next move | Red quanta per flash | Total | Permanent loss of support |
| --- | --- | ---: | --- |
| Escape | 192 + 96 + 96 | 384 | Possible, as is repair. |
| Take a seat | 192 + 96 + 48 + 48 | 384 | Unreachable. |

Both remnants have also emitted 288 green quanta and lost one grain. The [paired search](tools/remnants.mjs) asks whether any paths to these two remnants can produce the same sequence of flashes. None can. Adding the flashes hides a difference that the next punch can expose.

[Read the plan](paper/FOUR-CORNERS.md) · [See the measurements and limits](paper/SQUARE.md) · [Divert a shock from the sphere](https://protonk.github.io/knell/paper/square/#sphere)

## Run the comparisons

From the repository root, use Deno 2 or replace `deno run` with `node` on Node 22 or newer. These three checks need no packages.

```sh
deno run tools/local-feed.mjs
deno run tools/remnants.mjs
deno run tools/square.mjs
```

For the full suite, run [`./check`](check) in a POSIX shell with the [pinned Lean toolchain](lean-toolchain) installed. To match the public site, use the [published revision](https://protonk.github.io/knell/revision.txt) or [download its source](https://protonk.github.io/knell/knell.zip).

<details>
<summary>Choose a different patch or replay your own punch</summary>

[Full view](https://protonk.github.io/knell/star/?v=4) opens the default star. **Command** holds the spin. Drag while held and disarmed to turn it. **Release** resumes the spin. With reduced motion the star starts held.

Press **Arm**, then touch the held or spinning star to mark a spot. Tap again or slide to move the mark. **Punch** adds one erg, 256 quanta. The arrow at the upper right resets the run.

With the star focused, Space holds or releases it. Use the arrow keys to turn it while held and disarmed. A arms, Enter marks the centre, P punches and R resets.

After the strike, run `JSON.stringify(document.querySelector("canvas").read().record)` in the full view’s console. Pass the result as one argument after `--record` to `deno run tools/browser.mjs`. The [replay](tools/browser.mjs) reverses traversal order and checks the recorded strike against the headless calculation.

</details>

<details>
<summary>Find the rules, controls and proofs</summary>

| Question | Try it | Inspect it |
| --- | --- | --- |
| How did the crystal form? | [Opening comparison](tools/twins.mjs) | [Capture](site/star/formation.mjs) · [Strain proof](Knell/Formation.lean) |
| What reaches the camera? | [Optical bench](https://protonk.github.io/knell/paper/bench/) | [Flow](site/star/current.mjs) · [Exposure](paper/LIGHT.md) · [Scattering proof](Knell/Current.lean) |
| Can a repair open the next layer? | [Visitor energy sweep](tools/threshold.mjs) | [Specimen](site/star/specimen.mjs) · [All paths](site/star/reach.mjs) · [Bounds](Knell/Threshold.lean) |
| Can three corners predict the fourth? | [Square audit](tools/square-audit.mjs) | [Calculation](site/star/square.mjs) · [Parity proof](Knell/Square.lean) |
| Can one contact have two legal responses? | [Original belt lab](https://protonk.github.io/knell/star/?lab) | [Turn study](paper/TURN.md) · [Earlier experiments](paper/ROOTS.md) |

</details>

## About NA64\*

Knell is an arithmetic experiment. Its stars carry a history in the arrangements of their grains. The small specimen tests support across two jaws. The visitor is a single grain carrying an impulse. Those rules give no criterion for the collapse of a neutron star.

CERN’s [NA64](https://home.cern/science/experiments/na64/) has its own programme, which you should look into! We chose our name because the number 64 is fun, NA64 looks like N64, and stars should have stars.
