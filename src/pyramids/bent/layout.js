import { corbelHalf } from '../../geometry/builders.js';
import { SURVEY } from './survey.js';

const rad = (degrees) => (degrees * Math.PI) / 180;

/**
 * The outer form: a square pyramid whose faces change slope at the bend. The lower slope and the bend height are
 * the published figures; the upper slope follows from them and the apex, so the two always meet. Pure.
 */
export function computeProfile(S = SURVEY) {
  const { base, height, bendHeight, lowerSlope } = S.pyramid;
  const half = base / 2;
  const halfBend = half - bendHeight / Math.tan(rad(lowerSlope));
  /** Half the width of the pyramid at height `y`. */
  const halfAt = (y) => {
    const h = Math.min(Math.max(y, 0), height);
    return h <= bendHeight ? half - h / Math.tan(rad(lowerSlope)) : (halfBend * (height - h)) / (height - bendHeight);
  };
  const upperSlope = (Math.atan2(height - bendHeight, halfBend) * 180) / Math.PI;
  return { half, height, bendHeight, halfBend, halfAt, upperSlope };
}

/**
 * The north entrance, its descending passage, the level part, the vestibule and the lower chamber. The passage
 * follows the published angles; its second leg ends where the floor reaches the published depth, which fixes its
 * length. Everything lies on the north-south axis. Pure.
 */
export function computeNorth(S = SURVEY) {
  const P = computeProfile(S);
  const n = S.northSystem;
  const c = S.lowerChamber;
  const a1 = rad(n.firstLeg.slope);
  const a2 = rad(n.secondSlope);

  const entrance = { x: 0, y: n.entranceHeight, z: -P.halfAt(n.entranceHeight) };
  const bend = {
    x: 0,
    y: entrance.y - n.firstLeg.length * Math.sin(a1),
    z: entrance.z + n.firstLeg.length * Math.cos(a1),
  };
  const secondLength = (bend.y + n.floorDepth) / Math.sin(a2);
  const levelStart = { x: 0, y: -n.floorDepth, z: bend.z + secondLength * Math.cos(a2) };

  const vestibule = { floor: -n.floorDepth, zMin: -c.ns / 2 - n.vestibule.length, zMax: -c.ns / 2 };
  const chamber = { x: 0, z: 0, floor: -n.floorDepth + c.raise };
  return {
    entrance,
    bend,
    levelStart,
    secondLength,
    vestibule,
    chamber,
    levelEnd: { x: 0, y: -n.floorDepth, z: vestibule.zMin },
  };
}

/**
 * The west entrance, its descending passage, the level gallery with the two portcullises, the pit, the upper
 * chamber and the connecting passage down to the lower chamber. The passage follows the published angles, and
 * its second leg takes the rest of the published length. Everything lies on the east-west axis. Pure.
 */
export function computeWest(S = SURVEY) {
  const P = computeProfile(S);
  const w = S.westSystem;
  const u = S.upperChamber;
  const a1 = rad(w.firstLeg.slope);
  const a2 = rad(w.secondSlope);
  const secondLength = w.length - w.firstLeg.length;

  const entrance = { x: -P.halfAt(w.entranceHeight), y: w.entranceHeight, z: 0 };
  const bend = {
    x: entrance.x + w.firstLeg.length * Math.cos(a1),
    y: entrance.y - w.firstLeg.length * Math.sin(a1),
    z: 0,
  };
  const foot = { x: bend.x + secondLength * Math.cos(a2), y: bend.y - secondLength * Math.sin(a2), z: 0 };
  const galleryEnd = { x: foot.x + w.gallery, y: foot.y, z: 0 };
  const slabs = w.portcullis.at.map((f) => foot.x + w.gallery * f);
  const upper = { x: galleryEnd.x + u.ew / 2, z: 0, floor: foot.y };
  return { entrance, bend, foot, galleryEnd, slabs, upper, secondLength, between: (slabs[0] + slabs[1]) / 2 };
}

/**
 * The passage that was cut later, from the gallery between the portcullises down to a point high on the south
 * wall of the lower chamber's vault. Pure.
 */
export function computeConnecting(S = SURVEY) {
  const west = computeWest(S);
  const north = computeNorth(S);
  const c = S.lowerChamber;
  const y = north.chamber.floor + S.connecting.exitHeight;
  // The corbelled wall steps in course by course: the exit lies on the wall of the course that contains it.
  const vaultFraction = (S.connecting.exitHeight - c.spring) / (c.peak - c.spring);
  const course = Math.ceil(vaultFraction * c.courses) / c.courses;
  const half = corbelHalf(c.ns / 2, c.top, course);
  // It starts at the gallery's south wall, so the run stays in the masonry above the vault until the exit.
  const start = S.westSystem.passage.width / 2;
  // [E] Leave clearance for the sloping passage before turning through the south wall.
  const from = { x: west.between, y: west.foot.y, z: start };
  const to = { x: west.between, y, z: half };
  const elbow = { ...to, z: half + S.connecting.height };
  return { from, elbow, to };
}

/** The small satellite pyramid south of the main one. Pure. */
export function computeSatellite(S = SURVEY) {
  const P = computeProfile(S);
  return {
    x: 0,
    z: P.half + S.satellite.gap + S.satellite.base / 2,
    half: S.satellite.base / 2,
    height: S.satellite.height,
  };
}
