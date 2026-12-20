import { Layer } from '../../geometry/Layer.js';
import { box, tube, tubePath } from '../../geometry/builders.js';
import { V } from '../../geometry/frames.js';
import { sarcophagus } from '../../geometry/sarcophagus.js';
import { places } from './places.js';
import {
  CHAMBER_COFFINS,
  DETACHED_LIDS,
  EARLY_TOMBS,
  FLOOR,
  GALLERY_HEIGHT,
  GREATER_CHAMBERS,
  LESSER_CHAMBERS,
  LESSER_FLOOR,
  LESSER_X,
  MAIN_EAST,
  MAIN_WEST,
  PASSAGE_COFFINS,
  PIT_DEPTH,
} from './survey.js';

const WIDTH = 3;
const LESSER_WIDTH = 2.4;
export const LAYERS = [
  { id: 'greater', name: 'Greater Vaults', color: '#62d9fb' },
  { id: 'lesser', name: 'Lesser Vaults', color: '#af9afa' },
  { id: 'early', name: 'Isolated tombs', color: '#f3a3c3' },
  { id: 'entrances', name: 'Entrances & service tunnel', color: '#65e2b3' },
  { id: 'sarcophagi', name: 'Stone sarcophagi & lids', color: '#ffc17a' },
  { id: 'terrain', name: 'Surface datum', color: '#637f9d' },
];

function vaultedProfile(width, height, spring) {
  const half = width / 2;
  return [
    [-half, 0],
    [half, 0],
    [half, spring],
    ...Array.from({ length: 7 }, (_, i) => {
      const angle = (Math.PI * (i + 1)) / 8;
      return [half * Math.cos(angle), spring + (height - spring) * Math.sin(angle)];
    }),
    [-half, spring],
  ];
}

function tunnel(layer, points, width, height, { ring = 5, k = 0.85 } = {}) {
  tubePath(
    layer,
    points.map((p) => V(...p)),
    vaultedProfile(width, height, height * 0.71),
    { ring, k },
  );
}

function steps(layer, from, to, width, count, k = 0.65) {
  const vector = to.clone().sub(from);
  const across = V(-vector.z, 0, vector.x)
    .normalize()
    .multiplyScalar(width / 2);
  const edge = (p) => [p.clone().sub(across), p.clone().add(across)];
  for (let i = 0; i < count; i++) {
    const a = from.clone().addScaledVector(vector, i / count);
    const b = from.clone().addScaledVector(vector, (i + 1) / count);
    const tread = b.clone().setY(a.y);
    const [left, right] = edge(a);
    const [leftTread, rightTread] = edge(tread);
    const [leftRiser, rightRiser] = edge(b);
    layer.seg(left, right, { k, fine: true });
    layer.poly([left, leftTread, leftRiser], false, { k });
    layer.poly([right, rightTread, rightRiser], false, { k });
    layer.seg(leftTread, rightTread, { k, fine: true });
  }
}

function openRamp(layer, points, width) {
  for (let i = 0; i < points.length - 1; i++) {
    const from = V(...points[i]);
    const to = V(...points[i + 1]);
    const d = to.clone().sub(from);
    const offset = V(-d.z, 0, d.x)
      .normalize()
      .multiplyScalar(width / 2);
    for (const side of [-1, 1]) {
      const low = from.clone().addScaledVector(offset, side);
      const end = to.clone().addScaledVector(offset, side);
      const rim = end.clone().setY(0);
      layer.poly(low.y === 0 ? [low, end, rim] : [low.clone().setY(0), low, end, rim], false, { k: 0.65 });
      layer.seg(rim, low.clone().setY(0), { k: 0.42 });
    }
    steps(layer, from, to, width, Math.max(3, Math.round(Math.abs(d.y) / 0.23)), 0.45);
  }
}

function buildGreater(layer) {
  tunnel(
    layer,
    [
      [MAIN_WEST, FLOOR, 0],
      [-15, FLOOR, 0],
      [MAIN_EAST, FLOOR, 0],
    ],
    WIDTH,
    GALLERY_HEIGHT,
    { ring: 6 },
  );
  for (const room of GREATER_CHAMBERS) {
    const { x, side, width, z, depth, floor } = room;
    const mouth = z - (side * depth) / 2;
    const back = z + (side * depth) / 2;
    const height = FLOOR + GALLERY_HEIGHT - floor;
    const throat = Math.min(3.1, width);
    tube(
      layer,
      V(x, FLOOR, (side * WIDTH) / 2),
      V(x, FLOOR, mouth),
      vaultedProfile(throat, GALLERY_HEIGHT - 0.35, 2.75),
      { ring: 3, k: 0.82 },
    );
    tube(layer, V(x, floor, mouth), V(x, floor, back), vaultedProfile(width, height, height * 0.72), {
      ring: 2.8,
      k: 0.74,
    });
    const stairX = x + 0.98;
    steps(
      layer,
      V(stairX, FLOOR, mouth),
      V(stairX, floor, mouth + side * Math.min(0.9 + room.drop * 0.68, depth / 2 - 2.15)),
      0.88,
      Math.max(2, Math.round(room.drop / 0.22)),
      0.62,
    );
  }
  for (const coffin of CHAMBER_COFFINS) {
    const { x, z, floor, room, width, length } = coffin;
    if (floor === room.floor) continue;
    const min = V(x - width / 2 - 0.13, room.floor - PIT_DEPTH, z - length / 2 - 0.14);
    const max = V(x + width / 2 + 0.13, room.floor, z + length / 2 + 0.14);
    box(layer, min, max, { k: 0.6 });
    if (room.name !== 'O′') continue;
    // Mariette's plate G shows access niches to withdraw sand beneath the box.
    for (const side of [-1, 1]) {
      const accessX = x + side * (width / 2 + 0.54);
      box(layer, V(accessX - 0.41, floor, z - 0.43), V(accessX + 0.41, room.floor, z + 0.43), { k: 0.48 });
    }
  }
}

function buildLesser(layer) {
  tunnel(
    layer,
    [
      [LESSER_X, LESSER_FLOOR, -27],
      [LESSER_X, LESSER_FLOOR, 52],
    ],
    LESSER_WIDTH,
    3.45,
    { k: 0.84 },
  );
  for (const [, z, side, width, depth] of LESSER_CHAMBERS) {
    const start = LESSER_X + side * (LESSER_WIDTH / 2 + 0.6);
    tunnel(
      layer,
      [
        [LESSER_X + (side * LESSER_WIDTH) / 2, LESSER_FLOOR, z],
        [start, LESSER_FLOOR, z],
      ],
      1.8,
      2.45,
      { k: 0.63 },
    );
    tunnel(
      layer,
      [
        [start, LESSER_FLOOR - 0.25, z],
        [start + side * depth, LESSER_FLOOR - 0.25, z],
      ],
      width,
      3.15,
      { ring: 3, k: 0.67 },
    );
  }
  const approach = [
    [108, 0, -47],
    [99, LESSER_FLOOR, -27],
  ];
  openRamp(layer, approach, 2.1);
  for (const dx of [-0.8, -0.38, 0, 0.35, 0.75]) {
    layer.poly(
      [V(LESSER_X + dx, LESSER_FLOOR, -23), V(LESSER_X + dx * 0.55, -8.25, -23.8), V(LESSER_X + dx, -7.2, -22.8)],
      false,
      { k: 0.38, fine: true },
    );
  }
}

function buildEarly(layer) {
  for (const [, x, z, width, depth, side] of EARLY_TOMBS) {
    const floor = -5.2;
    const outside = z + (side * depth) / 2;
    box(layer, V(x - width / 2, floor, z - depth / 2), V(x + width / 2, -2.3, z + depth / 2), { k: 0.67 });
    openRamp(
      layer,
      [
        [x, 0, outside + side * 7],
        [x, floor, outside],
      ],
      1.45,
    );
  }
  box(layer, V(135.6, -5.2, 24.8), V(139.4, -2.7, 27.2), { k: 0.62 });
}

function buildEntrances(layer) {
  // Original Saite route, the shorter Darius approach, then the wider route.
  tunnel(
    layer,
    [
      [87, FLOOR, 0],
      [87, FLOOR, -13],
    ],
    2.65,
    3.7,
  );
  openRamp(
    layer,
    [
      [91, 0, -25],
      [87, FLOOR, -13],
    ],
    2.65,
  );
  tunnel(
    layer,
    [
      [70, FLOOR, 0],
      [70, FLOOR, -13],
      [75, FLOOR, -16],
    ],
    2.7,
    3.9,
  );
  openRamp(
    layer,
    [
      [80, 0, -20],
      [75, FLOOR, -16],
    ],
    2.7,
  );
  tunnel(
    layer,
    [
      [55, FLOOR, 0],
      [55, FLOOR, -23],
      [56, FLOOR, -38],
    ],
    4,
    4.65,
  );
  openRamp(
    layer,
    [
      [105, 0, -38],
      [77, -4.6, -38],
      [56, FLOOR, -38],
    ],
    4.8,
  );

  // The service route bypasses older chambers and rejoins the main gallery.
  tunnel(
    layer,
    [
      [55, FLOOR, -22],
      [-16, FLOOR, -22],
      [-23, FLOOR, -18],
      [-23, FLOOR, 0],
    ],
    3.45,
    4.4,
  );
  for (let x = -10; x < 49; x += 2.65) {
    const z = -23.74;
    layer.poly([V(x, -10.9, z), V(x, -9.65, z), V(x + 0.56, -9.65, z), V(x + 0.56, -10.9, z)], false, {
      fine: true,
      k: 0.5,
    });
  }
}

function buildTerrain(layer) {
  box(layer, V(-118, -18, -55), V(145, 0, 58), { k: 0.3 });
  for (let x = -112; x <= 142; x += 10) {
    layer.seg(V(x, 0, -55), V(x, 0, 58), { k: 0.17, fine: true });
  }
  for (let z = -50; z <= 55; z += 10) {
    layer.seg(V(-118, 0, z), V(145, 0, z), { k: 0.17, fine: true });
  }
  // A north arrow and 25 m bar share the map's reference surface.
  layer.poly([V(-104, 0, -30), V(-104, 0, -46), V(-106, 0, -42), V(-104, 0, -46), V(-102, 0, -42)], false, { k: 0.76 });
  layer.poly([V(-106, 0, -48), V(-106, 0, -52), V(-102, 0, -48), V(-102, 0, -52)], false, { k: 0.68 });
  layer.seg(V(-102, 0, 35), V(-77, 0, 35), { k: 0.76 });
  for (let x = -102; x <= -77; x += 5) {
    layer.seg(V(x, 0, 33.8), V(x, 0, 36.2), { k: 0.68 });
  }
}

function buildCoffins(layer) {
  for (const coffin of [...CHAMBER_COFFINS, ...PASSAGE_COFFINS]) {
    sarcophagus(layer, V(coffin.x, coffin.floor, coffin.z), coffin);
  }
  for (const lid of DETACHED_LIDS) {
    box(
      layer,
      V(lid.x - lid.length / 2, lid.floor, lid.z - lid.width / 2),
      V(lid.x + lid.length / 2, lid.floor + lid.height, lid.z + lid.width / 2),
      { k: 1.35 },
    );
  }
}

export function buildSerapeum() {
  const layers = LAYERS.map((def) => new Layer(def));
  const byId = Object.fromEntries(layers.map((layer) => [layer.id, layer]));
  buildGreater(byId.greater);
  buildLesser(byId.lesser);
  buildEarly(byId.early);
  buildEntrances(byId.entrances);
  buildCoffins(byId.sarcophagi);
  buildTerrain(byId.terrain);
  return {
    layers,
    materials: layers.flatMap((layer) => layer.build()),
    pois: places(),
    dispose: () => layers.forEach((layer) => layer.dispose()),
  };
}
