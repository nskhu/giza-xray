import { V, frame, squareRing } from './frames.js';
import { createRng } from './rng.js';

/**
 * Coordinates along a straight run: `at(t, side, up)` returns the point `t`
 * metres from `from`, offset sideways and perpendicular to the run.
 */
export function runFrame(from, to) {
  const dir = to.clone().sub(from);
  const length = dir.length();
  dir.normalize();
  const { s, u } = frame(dir);
  const at = (t, a = 0, b = 0) => from.clone().addScaledVector(dir, t).addScaledVector(s, a).addScaledVector(u, b);
  return { length, dir, at };
}

/**
 * Extrude a cross-section along a straight run: long edges plus joint rings.
 *
 * @param {import('./Layer.js').Layer} layer
 * @param {import('three').Vector3} from
 * @param {import('three').Vector3} to
 * @param {number[][]} profile closed polygon in the run's (side, up) frame
 * @param {{ ring?: number, k?: number }} [o] ring spacing in metres, brightness
 */
export function tube(layer, from, to, profile, { ring = 1.05, k = 1 } = {}) {
  const run = runFrame(from, to);
  if (run.length < 1e-6) return;

  // Complex profiles (the gallery vault) keep only their main edges in the overview.
  const n = profile.length;
  const major = (i) => n <= 8 || i === 0 || i === n - 1 || i === n / 2 - 1 || i === n / 2;
  profile.forEach(([a, b], i) =>
    layer.seg(run.at(0, a, b), run.at(run.length, a, b), major(i) ? { k } : { fine: true, k: k * 0.7 }),
  );

  const rings = Math.max(1, Math.round(run.length / ring));
  for (let i = 0; i <= rings; i++) {
    const end = i === 0 || i === rings;
    const t = (i * run.length) / rings;
    layer.poly(
      profile.map(([a, b]) => run.at(t, a, b)),
      true,
      { fine: !end, k: end ? k : k * 0.55 },
    );
  }
}

/** Run a tube through successive waypoints. */
export function tubePath(layer, points, profile, opts) {
  for (let i = 0; i < points.length - 1; i++) tube(layer, points[i], points[i + 1], profile, opts);
}

/** Axis-aligned box outline. */
export function box(layer, min, max, opts) {
  const base = [V(min.x, min.y, min.z), V(max.x, min.y, min.z), V(max.x, min.y, max.z), V(min.x, min.y, max.z)];
  const top = base.map((p) => V(p.x, max.y, p.z));
  layer.poly(base, true, opts);
  layer.poly(top, true, opts);
  base.forEach((p, i) => layer.seg(p, top[i], opts));
}

/**
 * Masonry joints on the four walls of a room: horizontal course lines plus
 * staggered vertical joints.
 */
export function wallCourses(layer, min, max, { courseHeight, blockLength, seed, k = 0.45 }) {
  const rng = createRng(seed);
  const corners = [
    [min.x, min.z],
    [max.x, min.z],
    [max.x, max.z],
    [min.x, max.z],
  ];
  const count = Math.max(1, Math.round((max.y - min.y) / courseHeight));
  const h = (max.y - min.y) / count;

  for (let c = 1; c < count; c++) {
    layer.poly(
      corners.map(([x, z]) => V(x, min.y + c * h, z)),
      true,
      { fine: true, k },
    );
  }
  for (let w = 0; w < 4; w++) {
    const [x0, z0] = corners[w];
    const [x1, z1] = corners[(w + 1) % 4];
    const length = Math.hypot(x1 - x0, z1 - z0);
    for (let c = 0; c < count; c++) {
      let s = rng() * blockLength;
      while (s < length) {
        const f = s / length;
        const x = x0 + (x1 - x0) * f;
        const z = z0 + (z1 - z0) * f;
        layer.seg(V(x, min.y + c * h, z), V(x, min.y + (c + 1) * h, z), { fine: true, k: k * 0.8 });
        s += blockLength * (0.6 + 0.8 * rng());
      }
    }
  }
}

/**
 * Point where a ray from `start` along `dir` leaves the pyramid shell, solved
 * exactly: on a face, |p| = halfBase * (1 - y / height). Falls back to a point
 * far along the ray if it never leaves (which a rising shaft always does).
 */
export function shaftToShell(start, dir, { halfBase, height }) {
  let exit = Infinity;
  for (const axis of ['x', 'z']) {
    for (const side of [-1, 1]) {
      const closing = side * dir[axis] + (halfBase * dir.y) / height;
      if (closing <= 0) continue;
      const t = (halfBase * (1 - start.y / height) - side * start[axis]) / closing;
      if (t >= 0) exit = Math.min(exit, t);
    }
  }
  return start.clone().addScaledVector(dir, Number.isFinite(exit) ? exit : 2000);
}

/**
 * Half the width of a corbelled wall a fraction `t` of the way up: it narrows from `half` at the floor to
 * `half * top` at the top. Pure.
 * @param {number} half half the width at the floor
 * @param {number} top width at the top, as a fraction of the floor
 * @param {number} t 0 at the floor, 1 at the top
 */
export const corbelHalf = (half, top, t) => half * (1 - (1 - top) * t);

/**
 * A room whose walls step inwards course by course on all four sides, like the corbelled chambers of the Bent
 * Pyramid. Each course is a short vertical wall, then the next one starts a little further in. Returns the half
 * sizes at a height, so passages can be placed on the sloping walls.
 *
 * @param {import('./Layer.js').Layer} layer
 * @param {{ x: number, z: number, floor: number, ew: number, ns: number, height: number, courses: number,
 *   top: number, k?: number }} room centre, floor level, floor size, height, number of courses and the width of the
 *   top as a fraction of the floor
 * @returns {(y: number) => { halfX: number, halfZ: number }}
 */
export function corbelledRoom(layer, { x, z, floor, ew, ns, height, courses, top, k = 1 }) {
  const sizeAt = (i) => ({ halfX: corbelHalf(ew / 2, top, i / courses), halfZ: corbelHalf(ns / 2, top, i / courses) });
  const ring = (size, y) => squareRing(size.halfX, size.halfZ, y).map((p) => p.add(V(x, 0, z)));

  for (let i = 0; i < courses; i++) {
    const size = sizeAt(i);
    const y0 = floor + (height * i) / courses;
    const y1 = floor + (height * (i + 1)) / courses;
    const edge = i === 0 || i === courses - 1;
    const opts = edge ? { k } : { fine: true, k: k * 0.7 };
    const low = ring(size, y0);
    const high = ring(size, y1);
    if (i === 0) layer.poly(low, true, opts); // later courses start on the ring the course below stepped to
    low.forEach((p, c) => layer.seg(p, high[c], opts));
    layer.poly(ring(sizeAt(i + 1), y1), true, opts); // the step: the next course starts further in
  }
  return (y) => sizeAt(Math.min(courses, Math.max(0, ((y - floor) / height) * courses)));
}
