import { expect, it } from 'vitest';
import { PYRAMIDS } from '../src/pyramids/index.js';
import { routeUrl } from '../src/route.js';
import { layerVisibility, loadSettings } from '../src/settings.js';
import { entrance, foot, niches, chamber, chamberLength, chamberWidth } from '../src/pyramids/meidum/survey.js';

it('provides four distinct Meidum exteriors with only the ruins initially visible', () => {
  const pyramid = PYRAMIDS[7];
  expect(pyramid.id).toBe('meidum');
  expect(pyramid.phaseIds).toEqual(['e1', 'e2', 'e3', 'ruins']);
  const visible = layerVisibility(loadSettings(), pyramid);
  expect(pyramid.phaseIds.filter((id) => visible[id])).toEqual(['ruins']);
  const model = pyramid.build();
  try {
    for (const id of pyramid.phaseIds) {
      expect(model.pois.some((p) => p.layer === id)).toBe(true);
      expect(model.layers.find((l) => l.id === id).segmentCount).toBeGreaterThan(0);
    }
  } finally {
    model.dispose();
  }
});

it('preserves the chosen phase in location links and removes it on monument changes', () => {
  expect(routeUrl('/', '?pyramid=meidum&phase=e1', 'meidum', 'shaft', 'khufu', 'e3')).toBe(
    '/?pyramid=meidum&phase=e3#shaft',
  );
  expect(routeUrl('/', '?pyramid=meidum&phase=e3&preview=1', 'khufu', '', 'khufu')).toBe('/?preview=1');
});

it('matches Petrie’s descent, alternating niches and elevated chamber', () => {
  expect(entrance.distanceTo(foot)).toBeCloseTo(57.09, 1);
  expect(foot.y).toBeCloseTo(-9.2, 2);
  expect(niches[0].x0 + niches[0].width / 2).toBeGreaterThan(foot.x);
  expect(niches[1].x0 + niches[1].width / 2).toBeLessThan(foot.x);
  expect(chamber.y - foot.y).toBeCloseTo(6.17, 1);
  expect(chamberLength).toBeCloseTo(5.92, 2);
  expect(chamberWidth).toBeCloseTo(2.64, 2);
});
