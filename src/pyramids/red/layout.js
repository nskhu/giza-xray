import { SURVEY } from './survey.js';

export function computeProfile(S = SURVEY) {
  const { base, height } = S.pyramid;
  const half = base / 2;
  const halfAt = (y) => half * (1 - Math.min(height, Math.max(0, y)) / height);
  return { half, height, halfAt, slope: (Math.atan2(height, half) * 180) / Math.PI };
}

/** North is -Z and east is +X. Passage positions refer to the ancient floor centreline. */
export function computeLayout(S = SURVEY) {
  const { descent, approach, first, lowerLink, second, highLink, burial } = S;
  const P = computeProfile(S);
  const angle = (descent.slope * Math.PI) / 180;
  const entrance = { x: descent.east, y: descent.entranceHeight, z: -P.halfAt(descent.entranceHeight) };
  const foot = {
    x: entrance.x,
    y: entrance.y - descent.length * Math.sin(angle),
    z: entrance.z + descent.length * Math.cos(angle),
  };
  const firstDoor = { ...foot, z: foot.z + approach.length };

  // The level corridor enters at the northeast and leaves at the southwest. Place the portals
  // just inside their corners so the small openings meet the chamber walls.
  const jamb = 0.035;
  const c1 = {
    x: firstDoor.x - (first.ew - approach.width) / 2 + jamb,
    floor: foot.y,
    z: firstDoor.z + first.ns / 2,
  };
  const linkFrom = { x: c1.x - (first.ew - lowerLink.width) / 2 + jamb, y: foot.y, z: firstDoor.z + first.ns };
  const linkTo = { ...linkFrom, z: linkFrom.z + lowerLink.length };
  const c2 = { x: linkTo.x - (second.ew - lowerLink.width) / 2 + jamb, floor: foot.y, z: linkTo.z + second.ns / 2 };
  const highFrom = { x: c2.x, y: c2.floor + highLink.rise, z: c2.z + second.ns / 2 };
  const highTo = { ...highFrom, z: highFrom.z + highLink.length };
  // Monnier, plate 2. The corridor meets the north wall flush with the eastern jamb.
  const c3 = { x: highTo.x - (burial.ew - highLink.width) / 2, floor: highTo.y, z: highTo.z + burial.ns / 2 };

  return {
    entrance,
    foot,
    firstDoor,
    linkFrom,
    linkTo,
    highFrom,
    highTo,

    first: c1,
    second: c2,
    burial: c3,
  };
}
