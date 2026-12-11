import { Vector3 } from 'three';

const V = (x, y, z) => new Vector3(x, y, z);

/** Plateau grid and the block of bedrock beneath the pyramid. */
export function buildGround({ bedrock }) {
  const R = 190;
  const cell = 19;
  const fade = (x, z) => Math.max(0, 1 - Math.hypot(x, z) / (R * 1.15));
  for (let g = -R; g <= R + 0.1; g += cell) {
    for (let t = -R; t < R; t += cell) {
      for (const [a, b] of [
        [V(g, 0, t), V(g, 0, t + cell)],
        [V(t, 0, g), V(t + cell, 0, g)],
      ]) {
        const k = 0.5 * fade((a.x + b.x) / 2, (a.z + b.z) / 2);
        if (k > 0.005) bedrock.seg(a, b, { fine: true, k });
      }
    }
  }
  const square = (y) => [V(-R, y, -R), V(R, y, -R), V(R, y, R), V(-R, y, R)];
  bedrock.poly(square(0), true, { k: 0.5 });
  bedrock.poly(square(-50), true, { k: 0.22 });
  square(0).forEach((c, i) => bedrock.seg(c, square(-50)[i], { k: 0.22 }));
}
