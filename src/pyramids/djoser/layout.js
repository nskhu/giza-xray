import { SURVEY } from './survey.js';

/**
 * The six steps from the bottom up. Pure, so the proportions can be tested without drawing anything.
 * @returns {{ y0: number, y1: number, halfX: number, halfZ: number }[]}
 */
export function computeTiers(S = SURVEY) {
  const { height, baseEW, baseNS, tierWeights, setback, steps } = S.pyramid;
  const total = tierWeights.reduce((sum, w) => sum + w, 0);
  let y = 0;
  return Array.from({ length: steps }, (_, i) => {
    const y0 = y;
    y += (height * tierWeights[i]) / total;
    return { y0, y1: y, halfX: baseEW / 2 - i * setback, halfZ: baseNS / 2 - i * setback };
  });
}

/** Where the entrance stair, the tunnel and the shafts lie. Pure. */
export function computeUnderground(S = SURVEY) {
  const { baseNS } = S.pyramid;
  const { section, depth } = S.centralShaft;
  const e = S.entrance;
  const stairTop = { y: 0, z: -(baseNS / 2 + e.trenchOffset) };
  const stairFoot = { y: -e.drop, z: stairTop.z + e.stairLength };
  const tunnelEnd = { y: -e.drop, z: -section / 2 };
  const shafts = S.easternShafts;
  const eastShafts = Array.from({ length: shafts.count }, (_, i) => ({
    x: shafts.x,
    z: -shafts.zSpan / 2 + (i * shafts.zSpan) / (shafts.count - 1),
  }));
  return { stairTop, stairFoot, tunnelEnd, shaftBottom: -depth, eastShafts };
}
