// A course has three apertures in a shared sliding bar. The driver
// exchanges strain energy with the engaged catches on every stroke.
export const q = 256;
export const budget = 5 * q;

export function blank(M = 1, reverse = false, mobile = 3) {
  if (!Number.isInteger(M) || M < 1 || M > 65536) {
    throw RangeError("Bad plate size");
  }
  if (!Number.isInteger(mobile) || mobile < 0 || mobile > 3) {
    throw RangeError("Invalid hopper");
  }
  return {
    seat: new Int8Array(3 * M),
    x: new Int8Array(M),
    bound: new Uint8Array(M),
    mobile: new Uint8Array(M).fill(mobile),
    work: new Uint32Array(M).fill(budget),
    load: new Uint32Array(M),
    broken: new Uint8Array(M),
    jig: new Int8Array(M).fill(reverse ? 2 : 1),
  };
}

function check(p, i, x) {
  if (
    !Number.isInteger(i) || i < 0 || i >= p.x.length || ![-1, 0, 1].includes(x)
  ) {
    throw RangeError("Outside course");
  }
}

export function energy(p, i, x = p.x[i]) {
  check(p, i, x);
  let total = 0;
  for (let j = 0; j < p.bound[i]; j++) {
    total += q * (x - p.seat[3 * i + j]) ** 2;
  }
  return total;
}

export function move(p, i, x) {
  const next = energy(p, i, x);
  const work = p.work[i] + p.load[i] - next;
  if (work < 0) throw RangeError("Insufficient work");
  p.x[i] = x;
  p.load[i] = next;
  p.work[i] = work;
}

export function lodge(p, i) {
  check(p, i, p.x[i]);
  if (!p.mobile[i] || !p.jig[i]) throw RangeError("Empty feeder");
  p.seat[3 * i + p.bound[i]] = p.x[i];
  p.mobile[i]--;
  p.bound[i]++;
  if (p.bound[i] === 3) p.jig[i] = 0;
}

// The third arriving grain trips the rack. Reversing the inlet or the
// sign of the crossing changes which follower reaches the first jaw.
export function feed(p, i, current) {
  check(p, i, p.x[i]);
  if (!Number.isSafeInteger(current)) {
    throw RangeError("Integer shear required");
  }
  if (!current || !p.jig[i] || p.mobile[i] < 3) return false;
  if (p.bound[i] || p.work[i] < budget) {
    throw RangeError("Incomplete cartridge");
  }
  const sign = Math.sign(current);
  const lead = (current > 0) === (p.jig[i] === 1);
  for (const x of [lead ? -sign : 0, lead ? 0 : -sign, sign]) {
    if (Math.abs(p.x[i] - x) === 2) move(p, i, 0);
    move(p, i, x);
    lodge(p, i);
  }
  move(p, i, 0);
  return true;
}

// A released bar drops all three grains into the return channel.
export function unseat(p, i, impulse, pressure) {
  if (
    !Number.isSafeInteger(impulse) || !Number.isSafeInteger(pressure) ||
    impulse < 0 || pressure < 0
  ) throw RangeError("Invalid impact");
  if (!impulse || p.bound[i] !== 3) return 0;
  const strain = Math.abs(p.x[i] - p.seat[3 * i]);
  if (pressure + Math.floor(impulse / q) + strain <= 4) return 0;
  const release = p.load[i];
  p.broken[i] = 1;
  p.mobile[i] += p.bound[i];
  p.bound[i] = 0;
  p.load[i] = 0;
  p.seat.fill(0, 3 * i, 3 * i + 3);
  return release;
}
