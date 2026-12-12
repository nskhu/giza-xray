/**
 * Levels of evenly spaced course lines between two heights, as close to `step` apart as a whole number of courses
 * allows. The two ends themselves are not included. Pure.
 * @param {number} y0 lower height
 * @param {number} y1 upper height
 * @param {number} step wanted course height
 * @returns {number[]}
 */
export function evenLevels(y0, y1, step) {
  const count = Math.max(1, Math.round((y1 - y0) / step));
  const h = (y1 - y0) / count;
  return Array.from({ length: count - 1 }, (_, i) => y0 + (i + 1) * h);
}

/**
 * Course lines for a pyramid's shell: every fifth one shows in the overview, the rest only close up.
 * @param {import('./Layer.js').Layer} layer
 * @param {number[]} levels heights of the course lines
 * @param {(y: number) => import('three').Vector3[]} ringAt the closed outline of the shell at height `y`
 */
export function courseRings(layer, levels, ringAt) {
  levels.forEach((y, i) => {
    const fifth = (i + 1) % 5 === 0;
    layer.poly(ringAt(y), true, { fine: !fifth, k: fifth ? 0.14 : 0.3 });
  });
}
