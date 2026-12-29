# What crosses one face?

Take ordered integer stores 7 and 2. Pass two units. The new pair
5 and 4 still differs by one. That unit stays in the stock on the
high side. Charging three would reverse the ordering. Passing zero
would conserve the total just as well. Which equation chose two?

## From the pool

Freeze [A Pulso](https://github.com/Protonk/a-pulso/tree/d7a56c54769653261d0c4951a8f0955102b5543f)
at d7a56c54769653261d0c4951a8f0955102b5543f. All paths in this section
refer to that revision. Follow paper/A-PULSO.md §§2.3–2.6 and
paper/Check.lean (Water.column, Water.Face.complete) into
examples/Water.lean and examples/Water/Touch.lean. Touch.massFlux
and update give the directed mass current and the cell balance

$$
F=(b_{flux}+B_{flux}-c(H-h))/2,\qquad h'=h+λ(F_{in}-F_{out}).
$$

Touch.strip_gap cancels interior faces in a strip comparison.
examples/EmitWater.lean prints massFlux and transport into site/motion.js.
In site/freeboard/fluid.js lines 307–339 the solver takes the maximum
of the adjacent wave speeds, computes one mass current, and uses that
current in consecutive depth updates. The pool speed contains a gravity
term. Put both normal mean momenta and both shear velocities at zero
and remove gravity there and the speed vanishes. A positive exchange
requires an additional hypothesis.

I ran `deno run -A examples/freeboard/check.mjs` there. The two delays
1.35 and 1.75 seconds gave 8.618 and 0.000 litres respectively with
largest inventory error 3.482e-12 cubic metres. Repeat with touch.mjs
(half separation 0.09437491869504488 mm/s), stress.mjs (1.35 at divisor
4 gives 1.60535 versus 2.01742 litres), and scuff.mjs for the column
control. These exercise the original solver.

## The change of law

Use equal capacities and one stock unit on both sides, h=a and H=b,
with a ≥ b. Isolate the common face. Set both advective terms to zero.
For a permitted positive contrast d=a−b, postulate a common dimensionless
speed c=d and local aperture λ=1/d. Their product is one by construction.
This is a discrete contact assumption. No speed is needed at equality.
With the same product for both cells the real transfer is λF=d/2.
Use the largest whole transfer no greater than this allowance.
This rounding is another assumption. For q=⌊d/2⌋, leave d mod 2 as
the new difference. The receiver gains exactly the donor debit.
The remainder already belongs to the stocks. Adding it again creates
a unit at odd contrast. The rule applies once per licensed encounter.
It supplies neither permission nor a schedule.

[Knell/Face.lean](../Knell/Face.lean) proves the quotient decomposition,
availability, retained order and exact final gap for every ordered natural
pair. Natural outputs are nonnegative and availability excludes clipped
subtraction. Cancellation holds for any affordable debit. For example,
half the donor at (7,3) gives (4,6) and conserves ten while violating
retained order. Run `deno run -A tools/face.mjs` from the root. Lean
emits every ordered pair through 64. The [checker](../tools/face.mjs)
compares all 2,145 results with the [live function](../site/star/face.mjs)
and tests invalid inputs. The browser requires safe integers. All intermediate
stocks stay within the donor bound. This finite comparison leaves larger
cases outside the executable check. The proof covers the integer operation.
The continuum interpretation, contact law and JavaScript runtime remain
outside it.

## Does the ninth power buy a turn?

Water.column multiplies isolated cosine amplitudes by exp(−t) and
exp(−9t). Thus for r=exp(−t) the second multiplier is exactly r⁹.
The source step in half-column coordinates uses c=(r+r⁹)/2 and
d=√2(r−r⁹)/4, giving ((c+d)m+ds, dm+(c−d)s). See Water.step,
site/motion.js and the depth-dependent clock in site/freeboard/fluid.js.
A candidate contact with positive stocks could offer r=b/a.
For (3,2) the fast factor is 512/19683. In reduced form a ratio p/q
requires denominator q⁹ before multiplying a unit fast amplitude.
Repeated halves need 9n denominator bits plus one after n encounters.
The half-column map also needs exact √2 coefficients in general.
A fixed half at every operation would merely count operations in
units of log 2. Even variable ratios reproduce only the algebra of
isolated decay. We have no material derivation of the ratio, encounter
license for this decay, or destination for lost mode energy. Keep this
lead outside the live calculation.
