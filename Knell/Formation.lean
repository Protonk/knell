import Std
namespace Knell.Formation

def energyA (x : Int) := 256 * ((x + 1) * (x + 1) + x * x + (x - 1) * (x - 1))
def energyB (x : Int) := 256 * (x * x + (x + 1) * (x + 1) + (x - 1) * (x - 1))

theorem energyIdentityA (x : Int) : energyA x = 256 * (3 * (x * x) + 2) := by
  unfold energyA
  simp [Int.mul_add, Int.add_mul, Int.sub_eq_add_neg]
  omega

theorem energyIdentityB (x : Int) : energyB x = 256 * (3 * (x * x) + 2) := by
  unfold energyB
  simp [Int.mul_add, Int.add_mul, Int.sub_eq_add_neg]
  omega
end Knell.Formation

namespace Knell.Formation

theorem samePosition (x : Int) : energyA x = energyB x := by
  rw [energyIdentityA, energyIdentityB]

theorem commonRestEnergy : energyA 0 = 512 := by
  simp [energyA]

end Knell.Formation
