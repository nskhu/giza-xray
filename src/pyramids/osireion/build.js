import { Layer } from '../../geometry/Layer.js';
import { box, tube } from '../../geometry/builders.js';
import { V, rect } from '../../geometry/frames.js';
import { translucentFaces } from '../../geometry/faces.js';
import { CUTTINGS, EAST_ROOM, HALL, ISLAND, PASSAGE, PIERS, WEST_ROOM } from './survey.js';

export const LAYERS = Object.freeze([
  { id: 'island', name: 'Island and stairs', color: '#ffc87f' },
  { id: 'granite', name: 'Granite piers and beams', color: '#f18b82' },
  { id: 'channel', name: 'Water channel', color: '#64cabd' },
  { id: 'cells', name: 'Hall walls and perimeter cells', color: '#7eb0dd' },
  { id: 'rooms', name: 'Transverse chambers', color: '#bfabf6' },
  { id: 'passage', name: 'Entrance route', color: '#81dfbc' },
  { id: 'roof', name: 'Roof hypothesis', color: '#caabdb', defaultOn: false },
  { id: 'site', name: 'Excavation context', color: '#748999' },
]);

function stone(layer, x0, x1, y0, y1, z0, z1, k = 1) {
  box(layer, V(x0, y0, z0), V(x1, y1, z1), { k });
}

function floorRing(layer, x, z, y, k) {
  layer.poly([V(-x, y, -z), V(x, y, -z), V(x, y, z), V(-x, y, z)], true, { k });
}

function stairs(layer, start, sign, run, rise, width) {
  const steps = 12;
  const profile = [V(start, 0, -width / 2)];
  for (let i = 1; i <= steps; i++) {
    const x = start + (sign * run * i) / steps;
    const oldY = (-rise * (i - 1)) / steps;
    const y = (-rise * i) / steps;
    profile.push(V(x, oldY, -width / 2), V(x, y, -width / 2));
    layer.seg(V(x, y, -width / 2), V(x, y, width / 2), { k: 0.78 });
  }
  layer.poly(profile, false);
  layer.poly(
    profile.map((p) => V(p.x, p.y, width / 2)),
    false,
  );
}

function centralHall({ island, granite, channel, roof }) {
  const x = ISLAND.length / 2;
  const z = ISLAND.width / 2;
  const depth = ISLAND.channelExtent;
  floorRing(island, x, z, 0, 1.5);
  for (const side of [-1, 1]) {
    stairs(island, side * (x - 4.5), side, 4.5, 3.5, 1.6);
    for (const edge of [-z, z]) {
      island.seg(V(side * x, 0, edge), V(side * x, depth, edge), { k: 0.45 });
    }
  }
  for (const cut of CUTTINGS) {
    stone(island, cut.x - cut.length / 2, cut.x + cut.length / 2, -0.52, 0, -cut.width / 2, cut.width / 2, 1.45);
  }
  for (const row of PIERS.rows) {
    const half = PIERS.size / 2;
    for (const station of PIERS.stations) {
      stone(granite, station - half, station + half, 0, PIERS.height, row - half, row + half, 1.55);
    }
    for (let i = 0; i < PIERS.stations.length - 1; i++) {
      const left = PIERS.stations[i];
      const right = PIERS.stations[i + 1];
      stone(granite, left + 0.05, right - 0.05, PIERS.height, 4.85, row - half, row + half, 0.94);
    }
  }
  // One surviving slab at the southeast corner and a separate hypothesis for lost roofing.
  stone(granite, 8.45, 11.7, 4.85, 5.78, 4.85, 9.8, 0.87);
  for (const station of PIERS.stations) {
    stone(roof, station - 2.42, station + 2.42, 4.86, 6.05, -9.85, 9.85, 0.6);
  }
  const outerX = HALL.length / 2;
  const outerZ = HALL.width / 2;
  // Illustrative water plane. The lower outlines fade rather than imply a surveyed floor.
  for (const y of [-2.25, -3.5, -5.5, depth]) {
    floorRing(channel, x, z, y, y === -2.25 ? 0.85 : 0.23);
    floorRing(channel, outerX, outerZ, y, y === -2.25 ? 0.85 : 0.23);
  }
  const y = -2.25;
  const strips = [
    [-outerX, outerX, -outerZ, -z],
    [-outerX, outerX, z, outerZ],
    [-outerX, -x, -z, z],
    [x, outerX, -z, z],
  ];
  translucentFaces(
    channel,
    strips.flatMap(([a, b, c, d]) => {
      const points = [V(a, y, c), V(b, y, c), V(b, y, d), V(a, y, d)];
      return [
        [0, 1, 2],
        [0, 2, 3],
      ].map((t) => t.map((i) => ({ p: points[i], c: [0.006, 0.038, 0.038] })));
    }),
  );
}

function wallsAndCells(layer) {
  const x = HALL.length / 2;
  const z = HALL.width / 2;
  const outerZ = z + 4;
  const outerX = x + 2.8;
  for (const side of [-1, 1]) {
    // Six chambers on each long side, then two on the west and three on the east.
    for (const centre of [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5]) {
      const a = side * z;
      const b = side * (z + 2.8);
      stone(layer, centre - 0.94, centre + 0.94, 0.08, 2.18, Math.min(a, b), Math.max(a, b), 0.92);
      const gap = centre + 2.5;
      if (gap < x) {
        const rib = side * (z + 1.15);
        stone(layer, gap - 0.5, gap + 0.5, 0, 4.1, Math.min(a, rib), Math.max(a, rib), 0.54);
      }
    }
    for (const centre of side === -1 ? [-8.1, 8.1] : [-8.1, 0, 8.1]) {
      const a = side * x;
      const b = side * (x + 1.8);
      stone(layer, Math.min(a, b), Math.max(a, b), 0.08, 2.12, centre - 0.98, centre + 0.98, 0.95);
    }
  }
  floorRing(layer, outerX, outerZ, 0, 0.62);
  floorRing(layer, outerX, outerZ, HALL.height, 0.55);
  for (const y of [0, 0.53, 1.55, 2.65, 3.7, 4.8]) {
    for (const side of [-1, 1]) {
      layer.seg(V(-x, y, side * z), V(x, y, side * z), { k: 0.42 });
      if (y > 2.65) layer.seg(V(side * x, y, -z), V(side * x, y, z), { k: 0.42 });
    }
  }
  floorRing(layer, x, z - 0.6, 0.53, 0.7);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      layer.seg(V(sx * outerX, 0, sz * outerZ), V(sx * outerX, HALL.height, sz * outerZ), { k: 0.68 });
    }
}

function transverse(layer, room) {
  const e = room.length / 2;
  const y = room.floor;
  const profile = [
    [-room.width / 2, 0],
    [room.width / 2, 0],
    [room.width / 2, 2.6],
    [0, room.height],
    [-room.width / 2, 2.6],
  ];
  tube(layer, V(room.x, y, -e), V(room.x, y, e), profile, { ring: 3.85, k: 1 });
}

function approach(layer) {
  const { x, north, south, startY, turnY, width, height } = PASSAGE;
  const transition = north + 32;
  const middleY = startY + ((turnY - startY) * 32) / 69;
  const arch = [
    [-width / 2, 0],
    [width / 2, 0],
    [width / 2, 1.9],
    [0.96, 2.68],
    [0, 3.1],
    [-0.96, 2.68],
    [-width / 2, 1.9],
  ];
  tube(layer, V(x, startY, north), V(x, middleY, transition), arch, { ring: 4, k: 1.05 });
  tube(layer, V(x, middleY, transition), V(x, turnY, south), rect(width, height), { ring: 4.6, k: 1.04 });
  const start = WEST_ROOM.x - WEST_ROOM.width / 2 - 14;
  stone(layer, start - 10.5, start, turnY, turnY + 4.4, south, 2.375, 0.91);
  stone(layer, x - 2.375, x + 2.375, turnY, turnY + 3.15, 2.375, 4.975, 0.74);
  const end = WEST_ROOM.x - WEST_ROOM.width / 2;
  const runs = [
    V(start, turnY, 0),
    V(start + 1.2, turnY, 0),
    V(end - 2.4, WEST_ROOM.floor, 0),
    V(end, WEST_ROOM.floor, 0),
  ];
  for (let i = 1; i < runs.length; i++) tube(layer, runs[i - 1], runs[i], rect(2.6, 3.05), { ring: 2.2, k: 0.98 });
}

export function buildOsireion(pois) {
  const layers = LAYERS.map((def) => new Layer(def));
  const byId = Object.fromEntries(layers.map((layer) => [layer.id, layer]));
  centralHall(byId);
  wallsAndCells(byId.cells);
  transverse(byId.rooms, WEST_ROOM);
  transverse(byId.rooms, EAST_ROOM);
  tube(byId.rooms, V(-18.025, 0.2, 0), V(-15.25, 0.2, 0), rect(2.6, 3.2), { ring: 4 });
  approach(byId.passage);
  stone(byId.site, -28, 27.5, -1.15, 8.2, -18, 18, 0.26);
  byId.site.seg(V(-49, 9, -73), V(-36, 9, -73), { k: 0.6 });
  byId.site.poly([V(23, 8.2, -12), V(23, 8.2, -17), V(22, 8.2, -15.8), V(23, 8.2, -17), V(24, 8.2, -15.8)], false, {
    k: 0.9,
  });
  return {
    layers,
    materials: layers.flatMap((layer) => layer.build()),
    pois,
    dispose: () => layers.forEach((layer) => layer.dispose()),
  };
}
