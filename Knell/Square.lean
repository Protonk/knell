import Std

/- Each row and each column brings one independent bit. Entries say
   whether the two bits differ. Order the cells A0 A1 B0 B1. -/
namespace Knell.Square

def fill (a₀ b₀ b₁ : Bool) := xor a₀ (xor b₀ b₁)

theorem predicted (a b x y : Bool) :
    fill (xor a x) (xor b x) (xor b y) = xor a y := by
  cases a <;> cases b <;> cases x <;> cases y <;> decide

theorem representable (a₀ a₁ b₀ b₁ : Bool) :
    (∃ a b x y : Bool, xor a x = a₀ ∧ xor a y = a₁ ∧
      xor b x = b₀ ∧ xor b y = b₁) ↔ fill a₀ b₀ b₁ = a₁ := by
  constructor
  · rintro ⟨a,b,x,y,rfl,rfl,rfl,rfl⟩
    exact predicted a b x y
  · intro h
    refine ⟨false, xor a₀ b₀, a₀, a₁, ?_⟩
    subst a₁
    cases a₀ <;> cases b₀ <;> cases b₁ <;> decide

-- Two legal hypotheses agree on the three disclosed cells.
example : fill true false true = false := by decide
example : (true || true) ≠ fill true false true := by decide

end Knell.Square
