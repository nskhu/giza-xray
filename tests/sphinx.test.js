import { describe, it, expect, vi } from 'vitest';
import { Vector3 } from 'three';
import { getPyramid, PYRAMIDS } from '../src/pyramids/index.js';
import { createExplorer, presets, sectionPlane } from '../src/pyramids/sphinx/explore.js';
import { layerVisibility, loadSettings } from '../src/settings.js';
import { reefHeight } from '../src/pyramids/sphinx/geology.js';
const sphinx = getPyramid('sphinx');

describe('Sphinx survey and exploration', () => {
  it('keeps the reef within the measured elevations at the rump and paws', () => {
    expect(reefHeight(-35, 0)).toBeCloseTo(3.7);
    for (const x of [15.6, 20, 26, 36.4]) {
      for (const z of [-7.1, 0, 7.1]) {
        expect(reefHeight(x, z)).toBeGreaterThanOrEqual(0.65);
        expect(reefHeight(x, z)).toBeLessThanOrEqual(1.09);
      }
    }
  });
  it('follows Khufu with the anomaly opt-in', () => {
    expect(PYRAMIDS.slice(0, 2).map((p) => p.id)).toEqual(['khufu', 'sphinx']);
    const saved = loadSettings();
    expect(layerVisibility(saved, sphinx).anomalies).toBe(false);
    saved.layers.sphinx.anomalies = true;
    expect(layerVisibility(saved, sphinx).anomalies).toBe(true);
    for (const { layers } of Object.values(presets))
      for (const id of layers ?? []) expect(sphinx.layers.some((l) => l.id === id)).toBe(true);
  });
  it('matches the measured envelope, pit depth and historical water reference', () => {
    const model = sphinx.build();
    const extents = (id, axis) => {
      const layer = model.layers.find((l) => l.id === id);
      const coords = Object.values(layer.buckets).flatMap((b) => b.pos.filter((_, i) => i % 3 === axis));
      return [Math.min(...coords), Math.max(...coords)];
    };
    const [west, east] = extents('shell', 0);
    expect(east - west).toBeCloseTo(72.55);
    expect(extents('head', 1)[1]).toBeCloseTo(20.22);
    const crown = model.pois.find((p) => p.id === 'crown-opening').pos;
    expect(crown.y).toBeCloseTo(19.92);
    expect(crown.x - 0.85).toBeGreaterThan(10.1);
    expect(crown.x + 0.85).toBeLessThan(13);
    expect(extents('head', 2)[1] - extents('head', 2)[0]).toBeCloseTo(10.3);
    expect(extents('passages', 1)[0]).toBeCloseTo(-5.02);
    expect(extents('water', 1)).toEqual([-4.75, -4.75]);
    for (const poi of model.pois) {
      expect(poi.direction.length()).toBeCloseTo(1);
      expect(poi.source).toMatch(/^https:/);
      expect(poi.confidence).toBeTruthy();
      expect(poi.note).toBeTruthy();
    }
    model.dispose();
  });
  it('clips on the chosen world axis and restores the stage', () => {
    const p = new Vector3(3, 5, 7);
    for (const [mode, offset] of [
      ['longitudinal', 7],
      ['transverse', 3],
      ['horizontal', 5],
    ]) {
      expect(sectionPlane(mode, offset).distanceToPoint(p)).toBe(0);
    }
    const model = sphinx.build();
    const stage = { invalidate: vi.fn(), setSection: vi.fn() };
    const explorer = createExplorer(model, stage);
    explorer.slice('underground', 0);
    expect(explorer.includes(p)).toBe(false);
    expect(explorer.includes(new Vector3(0, -1, 0))).toBe(true);
    explorer.clear();
    expect(stage.setSection).toHaveBeenLastCalledWith(null);
    model.dispose();
  });
  it('keeps repair anchors aligned without cumulative drift and isolates inferred paths', () => {
    const model = sphinx.build();
    const explorer = createExplorer(model, { invalidate: vi.fn() });
    const repair = model.pois.find((p) => p.id === 'modern');
    const y = repair.pos.y;
    explorer.separate(1);
    explorer.separate(0.5);
    expect(repair.pos.y).toBe(y + 7.5);
    explorer.separate(0);
    expect(repair.pos.y).toBe(y);
    const rear = model.layers.find((l) => l.id === 'passages');
    expect(rear.track.segmentCount).toBeGreaterThan(0);
    explorer.showTracks(false);
    expect(rear.track.group.visible).toBe(false);
    expect(rear.group.visible).toBe(true);
    model.dispose();
  });
});
