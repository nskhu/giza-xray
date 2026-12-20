import { describe, it, expect, vi } from 'vitest';
import { Vector3 } from 'three';
import { PYRAMIDS } from '../src/pyramids/index.js';
import { computeLayout, computeProfile } from '../src/pyramids/red/layout.js';
import { SURVEY } from '../src/pyramids/red/survey.js';

describe('Red Pyramid', () => {
  it('connects the north face to two lower chambers and a higher east-west vault', () => {
    const { entrance, foot, first, second, burial } = computeLayout();
    expect(entrance.z).toBeCloseTo(-computeProfile().halfAt(28.65));
    expect(entrance.x).toBeCloseTo(3.81);
    expect(Math.hypot(foot.z - entrance.z, foot.y - entrance.y)).toBeCloseTo(62.63);
    expect(first.floor).toBeCloseTo(foot.y);
    expect(second.floor).toBeCloseTo(first.floor);
    expect(second.z - first.z).toBeCloseTo(8.37 / 2 + 3.19 + 8.34 / 2);
    expect(burial.floor - second.floor).toBeCloseTo(8.59);
    const { highFrom, highTo } = computeLayout();
    expect(burial.z - SURVEY.burial.ns / 2).toBeCloseTo(highTo.z);
    expect(burial.x + SURVEY.burial.ew / 2).toBeCloseTo(highTo.x + SURVEY.highLink.width / 2);
    expect(burial.z + SURVEY.burial.ns / 2 - highFrom.z).toBeCloseTo(11.55);
    expect(SURVEY.burial).toMatchObject({ courses: 13, height: 13.68, ew: 8.35, ns: 4.18 });
  });

  it('clips geometry and labels together and clears the cut when leaving', () => {
    const red = PYRAMIDS[4];
    expect(red.id).toBe('red');
    const model = red.build();
    const stage = { setSection: vi.fn() };
    const explorer = red.createExplorer(model, stage);
    try {
      for (const poi of model.pois) {
        expect(poi.source).toMatch(/^https:\/\//);
        expect(poi.note).toBeTruthy();
        expect(poi.confidence).toBeTruthy();
      }
      explorer.slice('horizontal', 10);
      for (const poi of model.pois) expect(explorer.includes(poi.pos)).toBe(poi.pos.y <= 10);
      explorer.slice('longitudinal', explorer.cuts.longitudinal.value);
      expect(explorer.includes(new Vector3(3.81, 0, 0))).toBe(true);
      expect(explorer.includes(new Vector3(5, 0, 0))).toBe(false);
      explorer.clear();
      expect(stage.setSection).toHaveBeenLastCalledWith(null);
    } finally {
      model.dispose();
    }
  });
});
