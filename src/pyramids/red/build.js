import { Layer } from '../../geometry/Layer.js';
import { box, tube } from '../../geometry/builders.js';
import { courseRings } from '../../geometry/courses.js';
import { translucentFaces } from '../../geometry/faces.js';
import { V, corbelProfile, rect, squareRing } from '../../geometry/frames.js';
import { plateauGrid } from '../../geometry/ground.js';
import { LAYERS } from './layers.js';
import { computeLayout, computeProfile } from './layout.js';
import { redPlaces } from './places.js';
import { SURVEY } from './survey.js';

const at = ({ x, y, z }) => V(x, y, z);

function buildShell({ shell, courses, casing }, S) {
  const P = computeProfile(S);
  const ring = (y) => squareRing(P.halfAt(y), P.halfAt(y), y);
  const base = ring(0);
  const summit = V(0, P.height, 0);
  const stone = [0.038, 0.014, 0.008];
  const tip = [0.011, 0.004, 0.003];

  shell.poly(base, true, { k: 0.9 });
  base.forEach((p) => shell.seg(p, summit, { k: 1.25 }));
  translucentFaces(
    shell,
    base.map((p, i) => [
      { p, c: stone },
      { p: base[(i + 1) % 4], c: stone },
      { p: summit, c: tip },
    ]),
  );

  const levels = [];
  const { courseAtBase, courseAtTop } = S.pyramid;
  for (let y = courseAtBase; y < P.height;) {
    levels.push(y);
    y += courseAtBase + ((courseAtTop - courseAtBase) * y) / P.height;
  }
  courseRings(courses, levels, ring);

  // The five surviving north-face casing courses are drawn as a sample patch.
  // Monnier records abrupt offsets in otherwise horizontal courses.
  const north = (x, y) => V(x, y, -P.halfAt(y) - 0.025);
  const band = [0, 1.11, 2.04, 2.9, 3.74, 4.53];
  const limits = [
    [-11, 10],
    [-10, 8],
    [-8, 7],
    [-6, 6],
    [-4, 3],
  ];
  const patches = [];
  limits.forEach(([min, max], row) => {
    let left = min;
    while (left < max) {
      const right = Math.min(max, left + 1.12 + 0.16 * Math.cos(left * 2 + row));
      const step = left > 1 ? -0.16 : left < -3 ? -0.12 : 0;
      const low = band[row] + step;
      const high = band[row + 1] + step;
      const quad = [north(left, low), north(right, low), north(right, high), north(left, high)];
      casing.poly(quad, true, { fine: true, k: 0.6 });
      const tint = [0.12, 0.088, 0.055];
      for (const corners of [
        [0, 1, 2],
        [0, 2, 3],
      ]) {
        patches.push(corners.map((i) => ({ p: quad[i], c: tint })));
      }
      left = right;
    }
  });
  translucentFaces(casing, patches);
}

function buildPassages(passages, L, S) {
  const run = (from, to, { width, height }, ring) =>
    tube(passages, at(from), at(to), rect(width, height), { ring, k: 1.5 });
  run(L.entrance, L.foot, S.descent, 1.7);
  run(L.foot, L.firstDoor, S.approach, 1.1);
  run(L.linkFrom, L.linkTo, S.lowerLink, 0.8);
  run(L.highFrom, L.highTo, S.highLink, 0.9);
}

/** Extrude a corbel profile along the ridge, leaving both end walls vertical. */
function buildChamber(layer, C, size, ridgeRunsNorth) {
  const { x, floor, z } = C;
  const { ew, ns, height, spring, courses, topWidth } = size;
  const halfLength = (ridgeRunsNorth ? ns : ew) / 2;
  const floorWidth = ridgeRunsNorth ? ew : ns;
  const a = ridgeRunsNorth ? V(x, floor, z - halfLength) : V(x - halfLength, floor, z);
  const b = ridgeRunsNorth ? V(x, floor, z + halfLength) : V(x + halfLength, floor, z);
  const profile = corbelProfile({ floorWidth, height, start: spring, courses, topWidth });
  tube(layer, a, b, profile, { ring: 20, k: 1.65 });

  // Underline the projecting lip of each course along both long walls.
  for (let i = 2; i <= courses * 2; i += 2) {
    const [side, up] = profile[i];
    for (const sign of [-1, 1]) {
      const offset = ridgeRunsNorth ? V(side * sign, up, 0) : V(0, up, side * sign);
      layer.seg(a.clone().add(offset), b.clone().add(offset), { k: 0.95 });
    }
  }

  // Slab joints are schematic. The upper room's zero is the original floor datum.
  if (ridgeRunsNorth) {
    for (let i = 1; i < 8; i++) {
      const jointZ = a.z + (ns * i) / 8;
      layer.seg(V(x - ew / 2, floor, jointZ), V(x + ew / 2, floor, jointZ + 0.04), { fine: true, k: 0.6 });
    }
    layer.seg(a, b, { fine: true, k: 0.6 });
  }
}

function buildExcavation(layer, L, S) {
  const { width, depth, length } = S.pit;
  const { x, y, z } = L.foot;
  box(layer, V(x - width / 2, y - depth, z), V(x + width / 2, y, z + length), { k: 1.2 });

  const C = L.burial;
  const floor = C.floor;
  // Irregular terraces describe the documented hollow beneath the original floor.
  // Their plan is illustrative, including the short trial cut into the north wall.
  const cuts = [
    [
      0,
      [
        [-4, -1.8],
        [-1.2, -2],
        [1.6, -1.9],
        [3.8, -1.45],
        [3.85, 1.8],
        [1.1, 1.99],
        [-3.8, 1.8],
      ],
    ],
    [
      0.75,
      [
        [-3.8, -1.5],
        [-1.5, -1.8],
        [1.25, -1.7],
        [3.5, -1.15],
        [3.5, 1.45],
        [0.7, 1.75],
        [-3.6, 1.45],
      ],
    ],
    [
      2.04,
      [
        [-3.25, -1.15],
        [-1.6, -1.5],
        [1.05, -1.27],
        [2.95, -0.96],
        [3.05, 1.15],
        [0.9, 1.42],
        [-2.98, 1.25],
      ],
    ],
    [
      S.excavation.depth,
      [
        [-2.54, -0.55],
        [-1.45, -0.8],
        [0.4, -0.92],
        [2.5, -0.69],
        [2.12, 0.82],
        [0.5, 1.1],
        [-2.44, 0.8],
      ],
    ],
  ].map(([drop, corners]) => corners.map(([dx, dz]) => V(C.x + dx, floor - drop, C.z + dz)));
  cuts.forEach((ring, i) => {
    layer.poly(ring, true, { k: i === 0 ? 1.3 : 0.85 });
    if (i > 0) ring.forEach((p, j) => layer.seg(p, cuts[i - 1][j], { fine: true, k: 0.9 }));
  });
  const edge = C.z - S.burial.ns / 2;
  // Approximate depth and elevation from Monnier's section AA'. Width is schematic.
  box(layer, V(C.x - 0.1, floor - 2.4, edge - 2.25), V(C.x + 1.1, floor - 1.65, edge + 0.8), { k: 0.95 });

  const highFloor = L.highFrom.y;
  const halfWidth = S.highLink.width / 2;
  box(
    layer,
    V(L.highFrom.x - halfWidth, highFloor - S.excavation.passageDepth, L.highFrom.z),
    V(L.highFrom.x + halfWidth, highFloor, L.highTo.z),
    { fine: true, k: 0.75 },
  );
}

/** @returns {import('../types.js').PyramidModel} */
export function buildRed(S = SURVEY) {
  const layers = LAYERS.map((def) => new Layer(def));
  const byId = Object.fromEntries(layers.map((layer) => [layer.id, layer]));
  const layout = computeLayout(S);

  buildShell(byId, S);
  buildPassages(byId.passages, layout, S);
  buildChamber(byId.chambers, layout.first, S.first, true);
  buildChamber(byId.chambers, layout.second, S.second, true);
  buildChamber(byId.chambers, layout.burial, S.burial, false);
  buildExcavation(byId.excavation, layout, S);
  plateauGrid(byId.bedrock, { radius: 250, cell: 25, depth: 32 });

  return {
    layers,
    materials: layers.flatMap((layer) => layer.build()),
    pois: redPlaces(layout, S),
    dispose: () => layers.forEach((layer) => layer.dispose()),
  };
}
