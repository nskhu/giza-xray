import { Vector3 } from 'three';
import { centred } from '../../geometry/frames.js';
import { runFrame, tube } from '../../geometry/builders.js';
import { createRng } from '../../geometry/rng.js';
import { shaftRoutes } from './shafts.js';

const V = (x, y, z) => new Vector3(x, y, z);
const TAU = Math.PI * 2;

const square = (half) => [
  [-half, -half],
  [half, -half],
  [half, half],
  [-half, half],
];
const ellipse = (rx, ry, n = 16) =>
  Array.from({ length: n }, (_, i) => [rx * Math.cos((TAU * i) / n), ry * Math.sin((TAU * i) / n)]);

/**
 * Distances (metres along the shaft, from the end of its last straight run) that
 * make up the door assembly at the end of a Queen's Chamber shaft.
 */
export function doorSpec(S) {
  const { door, marks } = S.details;
  const back = door.thickness;
  return { front: 0, back, secondStone: back + door.gapBehind, marksAt: back + marks.lineStart };
}

/**
 * Where the Khufu cartouches go. Pure, so the placements can be tested against
 * the chamber bounds. Cartouches alternate between the north and south walls.
 */
export function cartouchePlacements(S, L) {
  const G = S.details.graffiti;
  const rng = createRng(G.seed);
  const { min, max } = L.kings;
  const placements = [];
  for (const chamber of G.chambers) {
    const { floor, ceiling, pad } = L.relieving[chamber];
    const x0 = min.x - pad + G.edgeMargin;
    const x1 = max.x + pad - G.edgeMargin;
    for (let i = 0; i < G.perChamber; i++) {
      const northWall = i % 2 === 0;
      placements.push({
        chamber,
        floor,
        ceiling,
        x: x0 + ((i + 0.5 + (rng() - 0.5) * 0.5) / G.perChamber) * (x1 - x0),
        y: floor + G.clearance + rng() * G.clearanceJitter,
        z: northWall ? min.z + G.inset : max.z - G.inset,
        width: G.size[0],
        height: G.size[1],
        variant: northWall ? 0 : 1, // the two walls carry different crew names
      });
    }
  }
  return placements;
}

/** A door slab: front and back outlines joined at the corners, raised off the shaft floor by a small gap. */
function slab({ shafts }, run, t0, thickness, half, floorGap = 0) {
  const outline = (t) => square(half).map(([s, u]) => run.at(t, s, u > 0 ? u : u + floorGap));
  const front = outline(t0);
  const back = outline(t0 + thickness);
  shafts.poly(front, true, { k: 3.2 });
  shafts.poly(back, true, { k: 1.6 });
  front.forEach((p, i) => shafts.seg(p, back[i], { k: 1.6 }));
}

/**
 * The two copper rods of Gantenbrink's door: each is pushed through the slab, stands out from the face and is
 * bent down about 90 degrees. A white seal mark rings each hole. The left rod is broken halfway, with its
 * stub lying on the floor in front of the door; the back ends are curled into small loops.
 */
function fittings({ details }, run, t0, thickness, F, loopRadius, floorU) {
  for (const side of [-1, 1]) {
    const s = (side * F.spacing) / 2;
    const broken = side === -1;
    const drop = broken ? F.drop / 2 : F.drop;
    const elbow = run.at(t0 - F.reach, s, F.height);
    details.seg(run.at(t0, s, F.height), elbow, { fine: true, k: 2.4 });
    details.seg(elbow, run.at(t0 - F.reach, s, F.height - drop), { fine: true, k: 2.4 });
    const seal = ellipse(F.sealRadius, F.sealRadius, 14).map(([ds, du]) => run.at(t0 - 0.001, s + ds, F.height + du));
    details.poly(seal, true, { fine: true, k: 1.4 });
    const loop = ellipse(loopRadius, loopRadius, 10).map(([ds, du]) =>
      run.at(t0 + thickness + loopRadius, s + ds, F.height + du),
    );
    details.poly(loop, true, { fine: true, k: 1.8 });
    if (broken) {
      const at = t0 - 0.25;
      details.seg(run.at(at, s - F.drop / 4, floorU), run.at(at, s + F.drop / 4, floorU), { fine: true, k: 2.4 });
    }
  }
}

function drillHole({ shafts }, run, t0, thickness, { drillRadius, drillOffset }) {
  const ring = (t) =>
    ellipse(drillRadius, drillRadius, 12).map(([s, u]) => run.at(t, drillOffset[0] + s, drillOffset[1] + u));
  const front = ring(t0);
  const back = ring(t0 + thickness);
  shafts.poly(front, true, { fine: true, k: 2.4 });
  shafts.poly(back, true, { fine: true, k: 1.4 });
  for (let i = 0; i < front.length; i += 3) shafts.seg(front[i], back[i], { fine: true, k: 1.2 });
}

/** The second stone Djedi found behind the first, with the crack Hawass pointed out. */
function secondStone({ shafts }, run, t, { slab: size, crackAmplitude }) {
  shafts.poly(
    square(size / 2).map(([s, u]) => run.at(t, s, u)),
    true,
    { k: 1.8 },
  );
  const zigzag = [-0.1, -0.05, 0, 0.05, 0.1].map((s, i) => run.at(t, s, (i % 2 ? 1 : -1) * crackAmplitude));
  shafts.poly(zigzag, false, { fine: true, k: 1.4 });
}

/**
 * What Djedi saw between the two stones: a red line along the shaft beside the right-hand wall, a black mark where
 * it meets the second stone, and three red figures between the line and the wall, at about 45 degrees to it.
 */
function redMarks({ details }, run, t0, spec, M, floorU) {
  const start = t0 + spec.marksAt;
  const end = t0 + spec.secondStone;
  for (const ds of [0, 0.004]) {
    details.seg(run.at(start, M.lineS + ds, floorU), run.at(end, M.lineS + ds, floorU), { fine: true, k: 2.6 });
  }
  const b = M.blackMark;
  details.poly(
    [
      [-b, -b / 2],
      [0, -b / 2],
      [0, b / 2],
      [-b, b / 2],
    ].map(([dt, ds]) => run.at(end + dt, M.lineS + ds, floorU)),
    true,
    { fine: true, k: 1.6 },
  );
  const a = (M.angle * Math.PI) / 180;
  const [dt, ds] = [Math.cos(a), Math.sin(a)];
  for (let i = 0; i < M.figures; i++) {
    const t = start + M.figureSpacing * (i + 0.5);
    const along = (f) => run.at(t + f * M.figureLength * dt, M.figureS + f * M.figureLength * ds, floorU);
    details.seg(along(0), along(1), { fine: true, k: 2.6 });
    // a short cross stroke makes each figure read as a sign rather than a tick
    const mid = [t + 0.5 * M.figureLength * dt, M.figureS + 0.5 * M.figureLength * ds];
    details.seg(run.at(mid[0] - 0.008, mid[1] - 0.008, floorU), run.at(mid[0] + 0.008, mid[1] + 0.008, floorU), {
      fine: true,
      k: 2.6,
    });
  }
}

/**
 * Where the "Friends of Khufu" gang inscription goes: on the south slope of the gabled roof of the top relieving
 * chamber, towards its west end. Pure, so it can be tested against the roof. `start` is how far up the slope,
 * in metres from the eave, the inscription begins.
 */
export function inscriptionPlacement(S, L) {
  const I = S.details.inscription;
  const { ceiling, pad } = L.relieving[I.chamber];
  const { min, max } = L.kings;
  const rise = S.relieving.gableRise;
  const run = (max.z - min.z) / 2;
  const slopeLength = Math.hypot(rise, run);
  const dir = { y: rise / slopeLength, z: -run / slopeLength }; // unit vector up the south slope
  const height = I.width / SIGN_WIDTH;
  const x = min.x - pad + I.westMargin;
  const mid = I.slopeOffset + height / 2;
  return {
    x,
    width: I.width,
    height,
    start: I.slopeOffset,
    slopeLength,
    inset: I.inset,
    eave: { y: ceiling, z: max.z },
    dir,
    center: V(x + I.width / 2, ceiling + dir.y * mid - I.inset, max.z + dir.z * mid),
  };
}

// The inscription as line art, in a box SIGN_WIDTH wide and 1 tall: a standing figure with raised arms, a bird,
// a staff, three strokes, then a bar and a sideways cartouche with two small signs.
const SIGN_WIDTH = 4.2;
const SIGNS = [
  [
    [0.25, 0],
    [0.25, 0.7],
  ],
  [
    [0.05, 1],
    [0.25, 0.7],
    [0.45, 1],
  ],
  [
    [0.7, 0.1],
    [0.9, 0.55],
    [1.1, 0.7],
    [1.3, 0.95],
  ],
  [
    [0.9, 0.55],
    [1.15, 0.2],
  ],
  [
    [1.7, 0],
    [1.7, 1],
  ],
  [
    [1.7, 0.2],
    [1.9, 0.15],
  ],
  [
    [2.1, 0.05],
    [2.1, 0.95],
  ],
  [
    [2.25, 0.05],
    [2.25, 0.95],
  ],
  [
    [2.4, 0.05],
    [2.4, 0.95],
  ],
  [
    [2.6, 0],
    [2.6, 1],
  ],
  [
    [3.0, 0.25],
    [3.15, 0.65],
    [3.3, 0.35],
  ],
  [
    [3.5, 0.2],
    [3.6, 0.7],
    [3.75, 0.3],
  ],
];

/** The gang inscription: a line of red signs on the roof slope, reading west to east as seen from inside. */
function inscription({ details }, { x, height, start, eave, dir, inset }) {
  const k = height; // metres per unit of the sign box
  // Facing the south slope from inside, east is on the left: mirror so the signs read as in the photograph.
  const at = (a, b) => {
    const along = start + b * k;
    return V(x + (SIGN_WIDTH - a) * k, eave.y + dir.y * along - inset, eave.z + dir.z * along);
  };
  for (const stroke of SIGNS) {
    details.poly(
      stroke.map(([a, b]) => at(a, b)),
      false,
      { fine: true, k: 2.6 },
    );
  }
  const oval = ellipse(0.75, 0.5, 20).map(([da, db]) => at(3.35 + da, 0.5 + db));
  details.poly(oval, true, { fine: true, k: 2.6 });
}

/** A cartouche on a wall: an oval with a bar at the base and three glyph strokes inside. */
function cartouche({ details }, { x, y, z, width, height, variant }) {
  const cy = y + height / 2;
  details.poly(
    ellipse(width / 2, height / 2).map(([dx, dy]) => V(x + dx, cy + dy, z)),
    true,
    { fine: true, k: 2.2 },
  );
  details.seg(V(x - width * 0.7, y, z), V(x + width * 0.7, y, z), { fine: true, k: 2.2 });
  if (variant === 1) {
    // the other crew name: two upright strokes under a bar
    for (const dx of [-0.14, 0.14]) {
      details.seg(V(x + width * dx, cy - 0.3 * height, z), V(x + width * dx, cy + 0.15 * height, z), {
        fine: true,
        k: 1.8,
      });
    }
    details.seg(V(x - width * 0.3, cy + 0.28 * height, z), V(x + width * 0.3, cy + 0.28 * height, z), {
      fine: true,
      k: 1.8,
    });
    return;
  }
  for (const [dy, half] of [
    [0.2, 0.28],
    [0, 0.38],
    [-0.2, 0.22],
  ]) {
    details.seg(V(x - width * half, cy + dy * height, z), V(x + width * half, cy + dy * height, z), {
      fine: true,
      k: 1.8,
    });
  }
}

export function buildDetails(layers, S, L) {
  const D = S.details;
  const routes = shaftRoutes(S, L);
  const spec = doorSpec(S);
  const floorU = -S.shafts.queens.section / 2 + 0.002;

  // South door (Gantenbrink): drilled in 2002, second stone and red marks behind it.
  const south = runFrame(...routes.queensSouth.slice(1));
  // The shaft walls continue past the door, around the gap and the second stone.
  const section = centred(S.shafts.queens.section, S.shafts.queens.section);
  tube(layers.shafts, south.at(south.length), south.at(south.length + spec.secondStone), section, { ring: 2.5 });
  slab(layers, south, south.length, D.door.thickness, D.door.slab / 2, D.door.floorGap);
  fittings(layers, south, south.length, D.door.thickness, D.door.fitting, D.door.loopRadius, floorU);
  drillHole(layers, south, south.length, D.door.thickness, D.door);
  secondStone(layers, south, south.length + spec.secondStone, D.door);
  redMarks(layers, south, south.length, spec, D.marks, floorU);

  // North door: reported only (no robot has seen it), so just a plain slab with no fittings.
  const north = runFrame(...routes.queensNorth.slice(3));
  slab(layers, north, north.length, D.door.thickness, D.door.slab / 2, D.door.floorGap);

  for (const placement of cartouchePlacements(S, L)) cartouche(layers, placement);
  inscription(layers, inscriptionPlacement(S, L));
}
