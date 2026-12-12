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
