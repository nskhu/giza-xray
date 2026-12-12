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

/**
 * The two earlier stages that are quoted with sizes, as footprints on the ground. M1 is taken as centred over the
 * shaft, and M3 as M2 stretched eastward, because the sources say only that the stage grew east. Pure.
 * @returns {{ id: string, min: { x: number, z: number }, max: { x: number, z: number }, height: number }[]}
 */
export function computePhases(S = SURVEY) {
  const { m1, m2Size, m3 } = S.phases;
  const west = -m2Size / 2;
  return [
    { id: 'm1', min: { x: -m1.size / 2, z: -m1.size / 2 }, max: { x: m1.size / 2, z: m1.size / 2 }, height: m1.height },
    { id: 'm3', min: { x: west, z: -m3.ns / 2 }, max: { x: west + m3.ew, z: m3.ns / 2 }, height: m3.height },
  ];
}

/** Size of the plug that closes the ceiling hole: a cylinder whose length follows from its mass. Pure. */
export function computePlug(S = SURVEY) {
  const { ceilingHole, plugMass, graniteDensity } = S.burialChamber;
  const radius = ceilingHole / 2;
  return { radius, length: plugMass / (graniteDensity * Math.PI * radius ** 2) };
}
