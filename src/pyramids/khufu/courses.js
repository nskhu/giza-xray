import { createRng } from '../../geometry/rng.js';

/**
 * Heights (metres above base) of the top of each masonry course.
 *
 * Petrie recorded a very tall first course (about 1.49 m), a long run of
 * courses near the mean thickness with occasional taller ones, and thinner
 * courses (about 0.55 m) near the summit. This reproduces that shape
 * deterministically, then scales the sequence so it ends exactly at `height`.
 */
export function courseHeights({ courses, firstCourse, topCourse, height }) {
  const rng = createRng(1637);
  const mean = height / courses;
  const thickness = Array.from({ length: courses }, (_, i) => {
    if (i === 0) return firstCourse;
    const t = i / (courses - 1);
    const body = mean + (firstCourse - mean) * Math.exp(-i / 8); // settles to the mean within a few courses
    const taper = 1 - (1 - topCourse / mean) * t ** 4; // thins towards the summit
    const tall = rng() < 0.12 ? 1.2 : 1; // the occasional taller course
    return body * taper * tall * (0.92 + 0.16 * rng());
  });
  const scale = height / thickness.reduce((a, b) => a + b, 0);
  let y = 0;
  return thickness.map((t) => (y += t * scale));
}
