import { describe, expect, it } from 'vitest';
import { computeTiers, computeUnderground } from '../src/pyramids/djoser/layout.js';
import { SURVEY } from '../src/pyramids/djoser/survey.js';

describe('Step Pyramid proportions', () => {
  const tiers = computeTiers();

  it('has six steps that add up to the published height and base', () => {
    expect(tiers).toHaveLength(SURVEY.pyramid.steps);
    expect(tiers[0].y0).toBe(0);
    expect(tiers.at(-1).y1).toBeCloseTo(SURVEY.pyramid.height, 9);
    expect(tiers[0].halfX * 2).toBe(SURVEY.pyramid.baseEW);
    expect(tiers[0].halfZ * 2).toBe(SURVEY.pyramid.baseNS);
  });

  it('stacks the steps without gaps and narrows them towards a flat top', () => {
    for (let i = 1; i < tiers.length; i++) {
      expect(tiers[i].y0).toBeCloseTo(tiers[i - 1].y1, 9);
      expect(tiers[i].halfX).toBeLessThan(tiers[i - 1].halfX);
      expect(tiers[i].halfZ).toBeLessThan(tiers[i - 1].halfZ);
    }
    expect(tiers.at(-1).halfZ).toBeGreaterThan(0);
  });
});

describe('Step Pyramid underground', () => {
  const U = computeUnderground();
  const S = SURVEY;

  it('lets the entrance run from outside the north face down to the central shaft', () => {
    expect(U.stairTop.z).toBeLessThan(-S.pyramid.baseNS / 2);
    expect(U.stairTop.y).toBe(0);
    expect(U.stairFoot.y).toBeLessThan(U.stairTop.y);
    expect(U.tunnelEnd.z).toBe(-S.centralShaft.section / 2); // meets the shaft wall
    expect(U.tunnelEnd.y).toBeGreaterThan(U.shaftBottom);
  });

  it('puts all eleven eastern shafts east of the central shaft, side by side', () => {
    expect(U.eastShafts).toHaveLength(11);
    const zs = U.eastShafts.map((s) => s.z);
    expect(zs).toEqual([...zs].sort((a, b) => a - b));
    expect(new Set(zs).size).toBe(zs.length);
    for (const s of U.eastShafts) expect(s.x).toBeGreaterThan(S.centralShaft.section / 2 + S.easternShafts.section);
  });

  it('keeps the burial chamber inside the foot of the central shaft', () => {
    const c = S.burialChamber;
    expect(c.length).toBeLessThan(S.centralShaft.section);
    expect(c.width).toBeLessThan(S.centralShaft.section);
  });
});
