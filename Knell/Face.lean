import Std

namespace Knell

def transfer (a b : Nat) := (a - b) / 2

theorem contrast (a b : Nat) (ordered : b ≤ a) :
    a - b = 2 * transfer a b + (a - b) % 2 ∧
    (a - b) % 2 < 2 ∧ transfer a b ≤ a ∧
    b + transfer a b ≤ a - transfer a b ∧
    a - transfer a b - (b + transfer a b) = (a - b) % 2 := by
  unfold transfer
  omega

theorem cancellation (a b q : Nat) (available : q ≤ a) :
    a - q + (b + q) = a + b := by omega

theorem face (a b : Nat) (ordered : b ≤ a) :
    a - transfer a b + (b + transfer a b) = a + b :=
  cancellation a b _ (contrast a b ordered).2.2.1

end Knell

def main : IO Unit := do
  for a in [:65] do
    for b in [:a+1] do
      let q := Knell.transfer a b
      IO.println s!"{a} {b} {a-q} {b+q} {q} {(a-b)%2}"
