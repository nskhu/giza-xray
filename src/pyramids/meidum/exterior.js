import { box, wallCourses } from '../../geometry/builders.js';
import { evenLevels } from '../../geometry/courses.js';
import { translucentFaces } from '../../geometry/faces.js';
import { V, squareRing } from '../../geometry/frames.js';
import { createRng } from '../../geometry/rng.js';
import { BASE, E1_BASE, E2_BASE, HEIGHT, entrance, inches } from './survey.js';

const warm = [0.048, 0.028, 0.014];
const casing = [0.034, 0.025, 0.014];
const rubble = [0.025, 0.012, 0.005];

function skin(faces, low, high, tint, variation = 0) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    const color = (p, scale) => ({ p, c: tint.map((value) => value * scale) });
    const brightness = 0.8 + 0.17 * Math.cos((i * Math.PI) / (low.length / 2));
    const a = color(low[i], brightness);
    const b = color(low[j], brightness + variation * Math.cos(i * 15));
    const c = color(high[j], brightness * 0.77);
    const d = color(high[i], brightness * 0.83 + variation * Math.sin(i * 8));
    faces.push([a, b, c], [a, c, d]);
  }
}

function masonry(layer, levels, ringAt, spacing, seed, weathered = false) {
  const rng = createRng(seed);
  let previous = ringAt(levels[0]);
  for (let row = 1; row < levels.length; row++) {
    const ring = ringAt(levels[row]);
    const major = row % 7 === 0;
    layer.poly(ring, true, { fine: !major, k: major ? 0.12 : 0.23 });
    for (let edge = 0; edge < ring.length; edge++) {
      const next = (edge + 1) % ring.length;
      const length = ring[edge].distanceTo(ring[next]);
      for (let step = spacing * rng(); step < length; step += spacing * (0.7 + 0.65 * rng())) {
        const f = step / length;
        const top = ring[edge].clone().lerp(ring[next], f);
        const bottom = previous[edge].clone().lerp(previous[next], f);
        const chip = weathered ? 0.07 * rng() : 0;
        bottom.x += chip;
        bottom.z -= chip;
        layer.seg(bottom, top, { fine: true, k: weathered ? 0.22 + 0.24 * rng() : 0.24 });
      }
    }
    previous = ring;
  }
}

const stepBatter = 1 / Math.tan((75 * Math.PI) / 180);

// Widths between the surveyed base and projected summit are illustrative.
function buildSteps(layer, base, tops, setbacks, seed) {
  const faces = [];
  let floor = 0;
  let outer = base / 2;
  for (let i = 0; i < tops.length; i++) {
    const top = tops[i];
    const ringAt = (y) => {
      const half = outer - (y - floor) * stepBatter;
      return squareRing(half, half, y);
    };
    const low = ringAt(floor);
    const high = ringAt(top);
    skin(faces, low, high, casing);
    layer.poly(low, true, { k: 0.56 });
    layer.poly(high, true, { k: 0.85 });
    low.forEach((p, c) => layer.seg(p, high[c], { k: 0.94 }));
    masonry(layer, [floor, ...evenLevels(floor, top, 0.55), top], ringAt, 1.65, seed + i);
    const inner = outer - (top - floor) * stepBatter - (setbacks[i] ?? 0);
    skin(faces, high, squareRing(i === tops.length - 1 ? 0 : inner, i === tops.length - 1 ? 0 : inner, top), casing);
    outer = inner;
    floor = top;
  }
  translucentFaces(layer, faces);
}

function buildCasing(layer) {
  const faces = [];
  const half = BASE / 2;
  const ringAt = (y) => squareRing(half * (1 - y / HEIGHT), half * (1 - y / HEIGHT), y);
  const summit = V(0, HEIGHT, 0);
  const base = ringAt(0);
  layer.poly(base, true, { k: 0.84 });
  base.forEach((point) => layer.seg(point, summit, { k: 1.16 }));
  skin(faces, base, ringAt(HEIGHT), [0.041, 0.028, 0.015]);
  masonry(layer, [0, ...evenLevels(0, HEIGHT, 0.58)], ringAt, 1.9, 24);
  translucentFaces(layer, faces);
}

// Uneven outlines distinguish the exposed masonry bands from the dressed stone.
function weatheredRing(half, y, amplitude, phase) {
  const corners = squareRing(half, half, y);
  return corners.flatMap((corner, i) =>
    Array.from({ length: 8 }, (_, j) => {
      const n = 8 * i + j;
      const point = corner.clone().lerp(corners[(i + 1) % 4], j / 8);
      const shift = amplitude * (0.63 * Math.sin(n * 2.24 + phase) + 0.37 * Math.cos(n * 4.07));
      point.multiply(V(1 + shift / half, 1, 1 + shift / half));
      point.y += amplitude * (0.52 * Math.cos(n * 1.93 + phase) + 0.28 * Math.sin(n * 4.37));
      return point;
    }),
  );
}

function buildTower(layer, faces) {
  // The ledges include Petrie's approximate surveyed heights. Upper fragments
  // and the irregular bottom of the exposed tower are reconstructed by eye.
  const bands = [
    [16.3, 39, 1.6, 0.5],
    [24.9, 34, 1.5, 1.5],
    [27.5, 32.9, 1.15, 3.1],
    [31.6, 31.1, 1.55, 5.2],
    [31.9, 30.3, 0.52, 5.2],
    [44.6, 26.8, 0.43, 5.2],
    [46.5, 25.9, 0.92, 3.7],
    [52.1, 24.5, 1.3, 1.6],
    [54.8, 23.4, 1.45, 0.8],
    [54.8, 16.8, 0.72, 0.8],
    [62.9, 14.8, 0.48, 1.1],
    [64.8, 14.5, 1.45, 2.8],
  ];
  bands.forEach(([y, half, amp, phase], index) => {
    const start = weatheredRing(half, y, amp, phase);
    layer.poly(start, true, { k: [3, 8, 9, 11].includes(index) ? 0.83 : 0.29 });
    const next = bands[index + 1];
    if (!next) {
      skin(
        faces,
        start,
        start.map(() => V(0, y - 0.5, 0)),
        warm,
        0.3,
      );
      return;
    }

    const end = weatheredRing(next[1], next[0], next[2], next[3]);
    const ringAt = (at) => start.map((p, j) => p.clone().lerp(end[j], (at - y) / (next[0] - y)));
    skin(faces, start, end, index === 4 || index === 9 ? [0.074, 0.044, 0.024] : warm, 0.22);
    if (next[0] - y > 1) {
      masonry(layer, [y, ...evenLevels(y, next[0], 0.49), next[0]], ringAt, 1.15, 155 + index, true);
      start.forEach((p, j) => {
        if (j % 8 === 0) layer.seg(p, end[j], { k: 0.58 });
      });
    }
  });
}

function buildMound(layer, faces) {
  const rng = createRng(3162);
  const outline = (angle, t) => {
    const shape = Math.max(Math.abs(Math.sin(angle)), Math.abs(Math.cos(angle)));
    const reach = 76 + 5 * Math.sin(3 * angle + 1.7) + 2.7 * Math.cos(7 * angle);
    const half = 32 + (reach - 32) * t;
    const variation = (Math.cos(angle * 11 - t * 5) + 0.4 * Math.cos(angle * 23)) * (1.2 - 0.6 * t);
    const radius = (half + variation) / (0.71 + 0.29 * shape);
    const x = radius * Math.cos(angle);
    const z = radius * Math.sin(angle);
    let y = (24.6 + 2.6 * Math.sin(angle * 4 + 0.5)) * (1 - t) ** 1.1;
    y += (Math.sin(angle * 13 + t * 14) + 0.45 * Math.cos(angle * 29)) * t * (1 - t) * 4.7;
    // The approach to the excavated east chapel cuts through the low debris skirt.
    const court = Math.exp(-(z * z) / 57) * Math.max(0, Math.min(1, (x - 59) / 10));
    y *= 1 - 0.92 * court;
    return V(x, y, z);
  };
  const radial = 72;
  const contours = Array.from({ length: 13 }, (_, i) =>
    Array.from({ length: radial }, (_, j) => outline((j * 2 * Math.PI) / radial, i / 12)),
  );
  contours.forEach((row, i) => {
    layer.poly(row, true, { fine: i % 4 !== 0, k: i % 4 !== 0 ? 0.13 : 0.18 });
    if (i > 0) skin(faces, row, contours[i - 1], rubble, 0.23);
  });
  for (let i = 0; i < 3100; i++) {
    const angle = rng() * 2 * Math.PI;
    const center = outline(angle, 0.04 + rng() ** 0.85 * 0.94);
    const size = 0.09 + rng() ** 3 * 1.12;
    const ridged = rng() > 0.93;
    const opts = { fine: !ridged, k: 0.13 + rng() * 0.25 };
    const a = V(center.x - size, center.y, center.z - size * 0.29);
    const b = V(center.x + size * 0.68, center.y + size * 0.12, center.z);
    const c = V(center.x + size * 0.25, center.y + size * 0.37, center.z + size * 0.43);
    layer.poly([a, b, c], true, opts);
  }
}

export function buildChapel(layer) {
  const edge = BASE / 2;
  const court = edge + inches(92);
  const middleWall = court + inches(41.5) + inches(75.6);
  const outer = middleWall + inches(42 + 48 + 58);
  const w = inches(237) / 2;
  const outerW = w + inches(56);
  const height = inches(90);
  const wall = (x0, x1, z0, z1, y0 = 0, y1 = height) => {
    const low = V(x0, y0, z0);
    const high = V(x1, y1, z1);
    box(layer, low, high, { k: 0.73 });
    wallCourses(layer, low, high, { courseHeight: 0.41, blockLength: 0.92, seed: 166 });
  };
  wall(edge, outer, -outerW, -w);
  wall(edge, outer, w, outerW);
  // A doorway at the south end of the east wall takes visitors into the passage.
  wall(outer - inches(58), outer, -w, w - 1.05);
  wall(outer - inches(58), outer, w - 0.18, w);
  wall(outer - inches(58), outer, w - 1.05, w - 0.18, inches(77));
  wall(middleWall, middleWall + inches(42), -w + 1.08, w);
  wall(court, court + inches(41.5), -w, -0.77);
  wall(court, court + inches(41.5), 0.77, w);
  wall(court, outer, -outerW, outerW, height, height + 0.24);

  const altarX = edge + inches(43);
  for (const z of [-inches(57), inches(57)]) {
    box(layer, V(altarX - 0.46, 0, z - 0.7), V(altarX + 0.46, 0.09, z + 0.7), { k: 1.05 });
    const profile = [
      [-0.52, 0.09],
      [0.52, 0.09],
      [0.52, 3.94],
      [0.32, 4.12],
      [0, 4.19],
      [-0.32, 4.12],
      [-0.52, 3.94],
    ];
    const sides = [-0.26, 0.26].map((dx) => profile.map(([dz, y]) => V(altarX + dx, y, z + dz)));
    sides.forEach((face) => layer.poly(face, true, { k: 1.3 }));
    sides[0].forEach((p, i) => layer.seg(p, sides[1][i], { k: 0.78 }));
  }
  box(layer, V(altarX - 0.47, 0, -0.69), V(altarX + 0.16, 0.27, 0.69), { k: 1.13 });
}

export function buildExterior({ e1, e2, e3, ruins }) {
  buildSteps(e1, E1_BASE, [11, 20.5, 30, 39.5, 49, 58.5, 65], [5.2, 4.8, 4.4, 4.5, 4.4, 4.2], 10);
  buildSteps(e2, E2_BASE, [14.5, 24.8, 35.4, 44.6, 55, 65.4, 75.2, 85], [5.1, 4.9, 4.7, 4.1, 4.1, 4.2, 5.5], 30);
  buildCasing(e3);
  buildChapel(e3);

  const faces = [];
  buildTower(ruins, faces);
  buildMound(ruins, faces);
  translucentFaces(ruins, faces);
  buildChapel(ruins);

  // Surviving facing around the excavated north entrance.
  const north = entrance.z;
  for (let row = -3; row <= 5; row++) {
    const y = entrance.y + row * 0.53;
    const half = 5.4 - 0.4 * Math.abs(row - 1);
    const center = entrance.x;
    const z = north + (y - entrance.y) * (BASE / 2 / HEIGHT);
    if (row >= 0 && row <= 3) {
      ruins.seg(V(center - half, y, z), V(center - 0.43, y, z), { k: 0.51 });
      ruins.seg(V(center + 0.43, y, z), V(center + half, y, z), { k: 0.51 });
    } else {
      ruins.seg(V(center - half, y, z), V(center + half, y, z), { k: 0.51 });
    }
  }
}
