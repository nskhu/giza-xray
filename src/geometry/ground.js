import { Vector3 } from 'three';

const V = (x, y, z) => new Vector3(x, y, z);

/**
 * A fading square grid on the ground plane and a block of bedrock beneath it. Shared by the pyramids, which pass
 * the size that suits them.
 *
 * @param {import('./Layer.js').Layer} layer
 * @param {{ radius?: number, cell?: number, depth?: number }} [size] half-width of the square, grid cell and the
 *   depth of the bedrock block, all in metres
 */
export function plateauGrid(layer, { radius = 190, cell = 19, depth = 50 } = {}) {
  const fade = (x, z) => Math.max(0, 1 - Math.hypot(x, z) / (radius * 1.15));
  for (let g = -radius; g <= radius + 0.1; g += cell) {
    for (let t = -radius; t < radius; t += cell) {
      for (const [a, b] of [
        [V(g, 0, t), V(g, 0, t + cell)],
        [V(t, 0, g), V(t + cell, 0, g)],
      ]) {
        const k = 0.5 * fade((a.x + b.x) / 2, (a.z + b.z) / 2);
        if (k > 0.005) layer.seg(a, b, { fine: true, k });
      }
    }
  }
  const square = (y) => [V(-radius, y, -radius), V(radius, y, -radius), V(radius, y, radius), V(-radius, y, radius)];
  layer.poly(square(0), true, { k: 0.5 });
  layer.poly(square(-depth), true, { k: 0.22 });
  square(0).forEach((c, i) => layer.seg(c, square(-depth)[i], { k: 0.22 }));
}
