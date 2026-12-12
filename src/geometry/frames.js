import { Vector3 } from 'three';

/** Shorthand for a new vector, shared by every builder. */
export const V = (x, y, z) => new Vector3(x, y, z);

/** The four corners of a rectangle on the horizontal plane at height `y`, centred on the axis. */
export const squareRing = (halfX, halfZ, y) => [
  V(-halfX, y, -halfZ),
  V(halfX, y, -halfZ),
  V(halfX, y, halfZ),
  V(-halfX, y, halfZ),
];

/**
 * Local frame for a run along direction `d`: `s` points sideways (horizontal)
 * and `u` points "up" perpendicular to `d`, so cross-sections stay square to
 * sloping passages.
 * @param {Vector3} d unit direction
 */
export function frame(d) {
  const s = new Vector3(-d.z, 0, d.x);
  if (s.lengthSq() < 1e-9) s.set(1, 0, 0); // vertical run
  s.normalize();
  const u = new Vector3().crossVectors(s, d).normalize();
  return { s, u };
}

/** Rectangle standing on its floor: [[side, up], ...] */
export const rect = (width, height) => [
  [-width / 2, 0],
  [width / 2, 0],
  [width / 2, height],
  [-width / 2, height],
];

/** Rectangle centred on the axis. */
export const centred = (width, height) => [
  [-width / 2, -height / 2],
  [width / 2, -height / 2],
  [width / 2, height / 2],
  [-width / 2, height / 2],
];

/**
 * Closed profile of a corbelled vault such as the Grand Gallery: vertical walls
 * up to `start`, then `courses` overlaps that each step in by (floorWidth - topWidth) / 2 / courses.
 */
export function corbelProfile({ floorWidth, topWidth, height, start, courses }) {
  const half = floorWidth / 2;
  const step = (half - topWidth / 2) / courses;
  const rise = (height - start) / courses;
  const right = [
    [half, 0],
    [half, start],
  ];
  for (let k = 1; k <= courses; k++) {
    right.push([half - (k - 1) * step - step, start + (k - 1) * rise]); // overhang
    right.push([half - k * step, start + k * rise]); // face
  }
  const left = [...right].reverse().map(([a, b]) => [-a, b]);
  return [...right, ...left];
}
