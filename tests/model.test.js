import { describe, expect, it } from 'vitest';
import { LAYERS } from '../src/pyramids/khufu/layers.js';
import { buildKhufu as buildPyramid } from '../src/pyramids/khufu/build.js';

describe('assembled model', () => {
  const model = buildPyramid();

  it('creates one layer per definition, each with line work', () => {
    expect(model.layers.map((l) => l.id)).toEqual(LAYERS.map((l) => l.id));
    for (const layer of model.layers) expect(layer.segmentCount).toBeGreaterThan(0);
  });

  it('contains only finite coordinates and colours (no NaN from inconsistent data)', () => {
    for (const layer of model.layers) {
      for (const { pos, col } of Object.values(layer.buckets)) {
        expect(pos.length).toBe(col.length);
        expect(pos.every(Number.isFinite), `${layer.id} positions`).toBe(true);
        expect(col.every(Number.isFinite), `${layer.id} colours`).toBe(true);
      }
    }
  });

  it('ties every place to an existing layer', () => {
    const layerIds = new Set(LAYERS.map((l) => l.id));
    for (const p of model.pois) expect(layerIds.has(p.layer), p.id).toBe(true);
  });

  it('gives every place a finite position and a unique id', () => {
    const ids = model.pois.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of model.pois) {
      expect([p.pos.x, p.pos.y, p.pos.z].every(Number.isFinite), p.id).toBe(true);
      expect(p.dist).toBeGreaterThan(0);
    }
  });

  it('keeps every interior segment inside the pyramid footprint', () => {
    const { halfBase, height } = model.layout;
    const interior = ['passages', 'chambers', 'relieving', 'shafts', 'details', 'well', 'discoveries'];
    for (const layer of model.layers.filter((l) => interior.includes(l.id))) {
      for (const { pos } of Object.values(layer.buckets)) {
        for (let i = 0; i < pos.length; i += 3) {
          const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]];
          const half = halfBase * (1 - Math.min(y, height) / height);
          // The entrance and the robbers' tunnel start on the face, so allow a small tolerance.
          expect(Math.abs(x), `${layer.id} x`).toBeLessThanOrEqual(half + 0.5);
          expect(Math.abs(z), `${layer.id} z`).toBeLessThanOrEqual(half + 0.5);
        }
      }
    }
  });
});
