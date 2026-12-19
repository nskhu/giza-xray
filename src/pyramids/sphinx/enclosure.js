import { V } from '../../geometry/frames.js';
import { box } from '../../geometry/builders.js';

// Lehner §4.2.1: open east, north ledge parallel to the statue, south ledge along the causeway.
// Indentations and ledge start points are illustrative. Floor datum y=0.
export function buildEnclosure({ enclosure, stele }) {
  const slope = Math.tan(((13 + 41 / 60) * Math.PI) / 180);
  const west = -35.55 - 2.6;
  const path = [
    [42, -17, 3],
    [21, -17, 3.3],
    [-12, -17, 4],
    [-40, -17, 4.3],
    [-42, -9, 4.5],
    [west, -2, 4.5],
    [west, 2, 4.5],
    [-41, 8, 5],
    [-41, 14, 11.5],
  ];
  for (let i = 1; i <= 12; i++) {
    const d = i * 7;
    path.push([-41 + d, 14 + d * slope, 11.5 - (8.5 * d) / 100]);
  }
  for (let i = 0; i <= 10; i++) {
    const row = path.map(([x, z, h]) => V(x, (i * h) / 10, z));
    enclosure.poly(row, false, { fine: i % 5 !== 0, k: i % 5 === 0 ? 0.48 : 0.19 });
    if (i === 10) row.forEach((p) => enclosure.seg(p, V(p.x, 0, p.z), { k: 0.23 }));
  }
  // 10 x 14 m surviving pavement, east of the paw tips.
  box(enclosure, V(37, 0, -7), V(47, 0.12, 7), { k: 0.36 });
  for (let x = 38; x < 47; x++) enclosure.seg(V(x, 0.12, -7), V(x, 0.12, 7), { fine: true, k: 0.22 });
  // Dream Stela of Thutmose IV, 3.60 m high [M]. Rounded top and inscription register outlines [E].
  const outline = (x) => [
    V(x, 0, -1.08),
    ...Array.from({ length: 25 }, (_, i) =>
      V(x, 2.52 + 1.08 * Math.sin((i * Math.PI) / 24), -1.08 * Math.cos((i * Math.PI) / 24)),
    ),
    V(x, 0, 1.08),
  ];
  const front = outline(20.6),
    back = outline(20.12);
  stele.poly(front, true, { k: 1.15 });
  stele.poly(back, true, { k: 0.7 });
  front.forEach((p, i) => {
    if (i % 4 === 1 || i === 0 || i === 26) stele.seg(p, back[i], { k: 0.6 });
  });
  for (let i = 0; i < 14; i++) {
    const y = 0.15 + i * 0.18;
    stele.seg(V(20.6, y, -1), V(20.6, y, 1), { k: 0.52, fine: true });
  }
}
