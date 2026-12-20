import { describe, expect, it } from 'vitest';
import { getPyramid } from '../src/pyramids/index.js';

describe('Sarcophagus close-ups', () => {
  it.each([
    ['khufu', 'coffer', ['coffer']],
    ['djoser', 'sarcophagi', ['passage-coffer', 'west-coffer']],
  ])('keeps %s labels on the dedicated layer', (id, layerId, ids) => {
    const model = getPyramid(id).build();
    try {
      const layer = model.layers.find((l) => l.id === layerId);
      const points = model.pois.filter((poi) => poi.layer === layerId);
      expect(points.map((p) => p.id)).toEqual(ids);
      const xyz = layer.buckets.main.pos;
      for (const point of points) {
        expect(point.dist).toBeLessThan(point.labelRange);
        expect(point.source).toMatch(/^https:\/\//);
        point.pos.toArray().forEach((v, axis) => {
          const coords = xyz.filter((_, i) => i % 3 === axis);
          expect(v).toBeGreaterThan(Math.min(...coords));
          expect(v).toBeLessThan(Math.max(...coords));
        });
      }
      if (id === 'khufu') {
        const span = [0, 1, 2].map((axis) => {
          const coords = xyz.filter((_, i) => i % 3 === axis);
          return Math.max(...coords) - Math.min(...coords);
        });
        [0.978, 1.049, 2.276].forEach((v, i) => expect(span[i]).toBeCloseTo(v, 3));
      }
    } finally {
      model.dispose();
    }
  });
});
