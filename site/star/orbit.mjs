// Camera only. The unit quaternion [x,y,z,w] rotates the surrounding
// course into camera coordinates. Positive screen Y points upwards.
const epsilon = 64 * Number.EPSILON;
const turn = 2 * Math.PI;

function unit(q) {
  const norm = Math.hypot(...q);
  return q.map(x => x / norm);
}

function compose([x, y, z, w], [a, b, c, d]) {
  return unit([
    w * a + x * d + y * c - z * b,
    w * b + y * d + z * a - x * c,
    w * c + z * d + x * b - y * a,
    w * d - x * a - y * b - z * c,
  ]);
}

export function home() {
  const roll = 0.285 / 2, pitch = 0.235 / 2;
  return compose([0, 0, Math.sin(roll), Math.cos(roll)], [Math.sin(pitch), 0, 0, Math.cos(pitch)]);
}

// Rows of the world-to-camera rotation. Uploaded as GLSL columns,
// these same numbers take the eye ray back into socket coordinates.
export function axes([x, y, z, w]) {
  return [
    1 - 2 * (y*y + z*z), 2 * (x*y - z*w), 2 * (x*z + y*w),
    2 * (x*y + z*w), 1 - 2 * (x*x + z*z), 2 * (y*z - x*w),
    2 * (x*z - y*w), 2 * (y*z + x*w), 1 - 2 * (x*x + y*y),
  ];
}

function ray(u, v, clamp) {
  const d = u*u + v*v;
  if (d < 1 - epsilon) return [u, v, Math.sqrt(1 - d)];
  if (!clamp && d > 1 + epsilon) return null;
  return unit([u, v, 0]);
}

// Keep the grabbed surface point under the moving pointer. Continue
// along the limb outside the disk. At opposite ends of a diameter,
// use the half-turn that takes the dragged point through the centre.
export function drag(camera, from, to) {
  const [a,b,c] = ray(from[0], from[1], true);
  const [x,y,z] = ray(to[0], to[1], true);
  const move = [b*z - c*y, c*x - a*z, a*y - b*x, 1 + a*x + b*y + c*z];
  return compose(Math.hypot(...move) < epsilon ? [-b,a,0,0] : move, camera);
}

function spin([x, y, z], angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [c*x + s*z, y, c*z - s*x];
}

export function project(point, camera, angle) {
  const [x, y, z] = spin(point, angle);
  const [a,b,c,d,e,f,g,h,i] = axes(camera);
  return { u: a*x + b*y + c*z, v: d*x + e*y + f*z, visible: g*x + h*y + i*z >= -epsilon };
}

export function pick(u, v, camera, angle, n) {
  const hit = ray(u, v, false);
  if (!hit) return null;
  const [x, y, z] = hit;
  const [a,b,c,d,e,f,g,h,i] = axes(camera);
  const point = spin([a*x + d*y + g*z, b*x + e*y + h*z, c*x + f*y + i*z], -angle);
  return { point, site: sector(point, n) };
}

export function sector(point, n) {
  // Every meridian meets at a pole. Assign the two exact ties to
  // material zero and ordinary half-sector ties to the next sector.
  const longitude = Math.hypot(point[0], point[2]) < epsilon ? 0 : Math.atan2(point[0], point[2]);
  const k = Math.floor(longitude * n / turn + 0.5 + epsilon);
  return (k + n) % n;
}
