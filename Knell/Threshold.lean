import Std

namespace Knell.Threshold

/- Project the impulses before the first paid opening onto five stores.
   The state lists work in transit, at the cap, middle, deep and available
   from seating the visitor. Allow arbitrary splits and allow the visitor
   to close early. This enlarges the set of possible prefixes. -/
inductive Front (q r : Nat) : Nat → Nat → Nat → Nat → Nat → Prop where
  | start : Front q r q 0 0 0 r
  | arrive {w p c m d f} : Front q r (w + p) c m d f →
      Front q r w (c + p) m d f
  | cap {w c m d f} : Front q r w c m d f →
      Front q r w 0 (m + c / 2) d f
  | middle {w c m d f} : Front q r w c m d f →
      Front q r w c 0 (d + m / 2) f
  | deep {w c m d f} : Front q r w c m d f →
      Front q r w c m 0 f
  | close {w c m d f} : Front q r w c m d f →
      Front q r w c m (d + f) 0

theorem bounds {q r w c m d f : Nat} (h : Front q r w c m d f) :
    w + c + 2*m ≤ q ∧ w + c + 2*m + 4*d + 4*f ≤ q + 4*r := by
  induction h <;> omega

-- The middle jaw in A holds at least one grain. The deep jaw holds
-- two. The visitor can give the deep jaw at most one closure.
theorem lowA {q w c m d f : Nat} (h : Front q 96 w c m d f) (low : q < 192) :
    m < 96 ∧ d < 192 := by
  have := bounds h
  omega

-- B has no place to seat a visitor before the first opening.
theorem lowB {q w c m d f : Nat} (h : Front q 0 w c m d f) (low : q < 384) :
    m < 192 ∧ d < 96 := by
  have := bounds h
  omega

-- In both cases all incoming work can arrive before the first cap
-- transmission, with the visitor still loose.
theorem together (q r cost : Nat) (enough : 2*cost ≤ q) :
    Front q r 0 0 (q / 2) 0 r ∧ cost ≤ q / 2 := by
  have h : Front q r (0 + q) 0 0 0 r := by simpa using (Front.start (q:=q) (r:=r))
  exact ⟨by simpa using (h.arrive.cap), by omega⟩

end Knell.Threshold
