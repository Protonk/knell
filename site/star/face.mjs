// Ordered stocks in one common unit. Leave any odd unit on the donor.
export function face(a, b) {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || b < 0 || a < b) {
    throw new RangeError("Expected safe integer stocks a >= b >= 0");
  }
  const q = Math.floor((a - b) / 2);
  return { left: a - q, right: b + q, q, remainder: (a - b) % 2 };
}
