import { Vector3 } from 'three';
import { centred } from '../geometry/frames.js';
import { runFrame, tube } from '../geometry/builders.js';
import { createRng } from '../geometry/rng.js';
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
  return { front: 0, back, secondStone: back + door.gapBehind, marksAt: back + marks.lineAt };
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
      });
    }
  }
  return placements;
}

/** A door slab: front and back outlines joined at the corners. */
function slab({ shafts }, run, t0, thickness, half) {
  const front = square(half).map(([s, u]) => run.at(t0, s, u));
  const back = square(half).map(([s, u]) => run.at(t0 + thickness, s, u));
  shafts.poly(front, true, { k: 3.2 });
  shafts.poly(back, true, { k: 1.6 });
  front.forEach((p, i) => shafts.seg(p, back[i], { k: 1.6 }));
}

/** Two copper fittings standing proud of the door face, each a small plate on two stems. */
function fittings({ details }, run, t0, { width, height, spacing, reach }) {
  for (const side of [-1, 1]) {
    const cs = (side * spacing) / 2;
    const plate = [
      [cs - width / 2, -height / 2],
      [cs + width / 2, -height / 2],
      [cs + width / 2, height / 2],
      [cs - width / 2, height / 2],
    ].map(([s, u]) => run.at(t0 - reach, s, u));
    details.poly(plate, true, { fine: true, k: 2.4 });
    for (const s of [cs - width / 2, cs + width / 2]) {
      details.seg(run.at(t0 - reach, s, 0), run.at(t0, s, 0), { fine: true, k: 2 });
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

/** The red line and three red figures Djedi saw on the floor between the two stones. */
function redMarks({ details }, run, t0, M, floorU) {
  const line = t0 + M.lineAt;
  for (const dt of [0, 0.004]) {
    details.seg(run.at(line + dt, -M.lineLength / 2, floorU), run.at(line + dt, M.lineLength / 2, floorU), {
      fine: true,
      k: 2.6,
    });
  }
  const a = (M.angle * Math.PI) / 180;
  for (let i = 0; i < M.figures; i++) {
    const s = (i - (M.figures - 1) / 2) * 0.045;
    const base = run.at(line + 0.04, s, floorU);
    const tip = run.at(line + 0.04 + M.figureLength * Math.cos(a), s + M.figureLength * Math.sin(a), floorU);
    details.seg(base, tip, { fine: true, k: 2.6 });
    // a short cross stroke makes each figure read as a sign rather than a tick
    details.seg(
      run.at(
        line + 0.04 + 0.5 * M.figureLength * Math.cos(a) - 0.008,
        s + 0.5 * M.figureLength * Math.sin(a) - 0.008,
        floorU,
      ),
      run.at(
        line + 0.04 + 0.5 * M.figureLength * Math.cos(a) + 0.008,
        s + 0.5 * M.figureLength * Math.sin(a) + 0.008,
        floorU,
      ),
      { fine: true, k: 2.6 },
    );
  }
}

/** A cartouche on a wall: an oval with a bar at the base and three glyph strokes inside. */
function cartouche({ details }, { x, y, z, width, height }) {
  const cy = y + height / 2;
  details.poly(
    ellipse(width / 2, height / 2).map(([dx, dy]) => V(x + dx, cy + dy, z)),
    true,
    { fine: true, k: 2.2 },
  );
  details.seg(V(x - width * 0.7, y, z), V(x + width * 0.7, y, z), { fine: true, k: 2.2 });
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
  slab(layers, south, south.length, D.door.thickness, D.door.slab / 2);
  fittings(layers, south, south.length, D.door.fitting);
  drillHole(layers, south, south.length, D.door.thickness, D.door);
  secondStone(layers, south, south.length + spec.secondStone, D.door);
  redMarks(layers, south, south.length + spec.back, D.marks, floorU);

  // North door: a similar slab with thinner fittings; nothing is known behind it.
  const north = runFrame(...routes.queensNorth.slice(3));
  slab(layers, north, north.length, D.door.thickness, D.door.slab / 2);
  fittings(layers, north, north.length, D.door.northFitting);

  for (const placement of cartouchePlacements(S, L)) cartouche(layers, placement);
}
