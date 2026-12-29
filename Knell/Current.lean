import Std

namespace Knell.Current

def reflect (p : Nat) := p / 8
def carry (p : Nat) := 3 * p / 4
def escape (p : Nat) := p - reflect p - carry p

theorem split (p : Nat) :
    reflect p + carry p ≤ p ∧
    reflect p + carry p + escape p = p ∧
    (0 < p → 0 < escape p) := by
  unfold escape reflect carry
  omega

end Knell.Current

open Knell.Current

def main : IO Unit := do
  for p in [:4097] do
    IO.println s!"{p} {reflect p} {carry p} {escape p}"
