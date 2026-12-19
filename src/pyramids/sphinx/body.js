import { CatmullRomCurve3 } from 'three';
import { translucentFaces, faceColor } from '../../geometry/faces.js';
import { V } from '../../geometry/frames.js';

// [E] Stations between the [M] widths in Lehner, The Archaeology of an
// Image, ch. 5.3. Each row is x, height, basal and upper half-width (m).
// Allow room at the haunch for the raised tail and at the waist for veneer.
const stations = [
  [-35.05, 1.9, 0.1, 0.05],
  [-34.4, 5, 3.4, 0.7],
  [-33, 8.4, 5.7, 1.4],
  [-31, 10.9, 7.4, 2.1],
  [-28, 12, 8.65, 2.8],
  [-24, 12.38, 8.9, 2.6],
  [-20, 12.31, 8.3, 2.3],
  [-16, 12.16, 6.6, 2.1],
  [-12, 12.08, 5.1, 1.94],
  [-8, 12.02, 4.65, 1.8],
  [-4, 12.13, 4.9, 1.9],
  [0, 12.23, 5.6, 2.2],
  [4, 12.28, 6.45, 2.75],
  [8, 12.35, 8.55, 3.45],
  [11, 12.27, 8.9, 3.8],
  [14, 11.65, 8.12, 3.25],
  [16, 9.7, 7.4, 2.3],
  [18, 6.6, 6.35, 1.38],
  [19, 3.5, 4, 0.25],
];

export function bodySection(x) {
  const index = stations.findIndex(([position]) => position >= x);
  if (index === -1 || x < stations[0][0]) return { height: 0, base: 0, top: 0 };
  const start = stations[Math.max(0, index - 1)];
  const end = stations[index];
  const t = index ? (x - start[0]) / (end[0] - start[0]) : 0;
  const value = (i) => start[i] + (end[i] - start[i]) * t;
  return { height: value(1), base: value(2), top: value(3) };
}

export function bodyHalfWidth(x, y) {
  const { height, base, top } = bodySection(x);
  if (height === 0 || y > height) return 0;
  const t = y / height;
  // Soft beds recede in irregular horizontal ledges under the hard cap.
  const erosion = (0.14 * Math.sin(3.9 * y + 0.13 * x) + 0.08 * Math.cos(7 * y - x)) * Math.sin(Math.PI * t);
  return top + (base - top) * (1 - t ** 1.5) + erosion;
}

const samples = (n, point) => Array.from({ length: n + 1 }, (_, i) => point(i / n));

function skin(layer, rows) {
  const triangles = [];
  const vertices = rows.map((row) => row.map((p) => ({ p, c: faceColor(p.y / 20.22) })));
  for (let i = 1; i < rows.length; i++) {
    const a = vertices[i - 1],
      b = vertices[i];
    for (let j = 1; j < b.length; j++) {
      triangles.push([a[j - 1], b[j - 1], b[j]], [b[j], a[j], a[j - 1]]);
    }
  }
  translucentFaces(layer, triangles);
}

// Courses on a curved surface. Alternate head joints, with extra seams at close zoom.
function veneer(layer, point, rows, blocks) {
  for (let i = 0; i <= rows; i++) {
    const edge = i === 0 || i === rows;
    layer.poly(
      samples(blocks * 2, (t) => point(t, i / rows)),
      false,
      { fine: !edge && i % 3 !== 0, k: edge ? 0.39 : 0.19 },
    );
    if (i === rows) break;
    for (let j = 0; j <= blocks; j++) {
      const t = j === 0 || j === blocks ? j / blocks : (j + 0.5 * (i % 2)) / blocks;
      layer.seg(point(t, i / rows), point(t, (i + 1) / rows), { fine: j !== 0 && j !== blocks, k: 0.25 });
    }
  }
}

function torso({ shell, ancient, roman, modern }) {
  const sections = stations
    .slice(1)
    .flatMap(([end], i) => samples(5, (t) => stations[i][0] + t * (end - stations[i][0])).slice(0, -1));
  sections.push(19);
  const rings = sections.map((x, i) => {
    const { height } = bodySection(x);
    const flank = (sign) => samples(24, (t) => V(x, t * height, sign * bodyHalfWidth(x, t * height)));
    const ring = [...flank(-1), ...flank(1).reverse()];
    shell.poly(ring, false, { fine: i % 5 !== 0, k: i % 5 ? 0.11 : 0.27 });
    return ring;
  });
  skin(shell, rings);
  for (let j = 0; j < rings[0].length; j++) {
    const level = Math.min(j, 49 - j);
    shell.poly(
      rings.map((r) => r[j]),
      false,
      { fine: level % 6 !== 0, k: level === 24 || level === 0 ? 0.75 : 0.15 },
    );
  }
  for (const sign of [-1, 1]) {
    const patch = (layer, west, east, low, high, depth, rows, blocks) => {
      veneer(
        layer,
        (u, v) => {
          const x = west + (east - west) * u;
          const y = low + (high - low) * v;
          return V(x, y, sign * (bodyHalfWidth(x, y) + depth));
        },
        rows,
        blocks,
      );
    };
    patch(ancient, -33, 15, 0, sign === 1 ? 7.6 : 3.9, 0.35, sign === 1 ? 15 : 8, 40);
    patch(roman, -26, -13, 0.1, 2.55, 0.47, 11, 24);
    patch(modern, 5, 15, 0.1, 3.5, 0.36, 8, 11);
  }
  veneer(ancient, (u, v) => V(19.645 + 0.61 * (u - 0.5) - 0.6 * v * v, 3.35 * v, 5 * u - 2.5), 7, 5);
}

// Four front toes with rounded ends, recessed seams and a raised knuckle.
function paw({ shell, modern, roman }, sign, rear) {
  const south = sign === 1;
  const end = rear ? -10.7 : south ? 37 : 36.74;
  const start = rear ? -23 : south ? 19.95 : 19.34;
  const width = rear ? 3.9 : south ? 5.7 : 5.35;
  const root = rear ? 3.1 : south ? 3.37 : 3.5;
  const wrist = rear ? 2.35 : south ? 2.7 : 2.9;
  const toe = rear ? 1.95 : south ? 2.3 : 2.37;
  const centre = rear ? 7.15 : 5.1;
  function surface(u, v) {
    const crest = Math.sin(u * 4 * Math.PI);
    const offset = (u - 0.5) * width;
    const setback = 0.4 * (1 - Math.abs(crest)) + 0.06 * Math.max(0, offset ** 2 - (width / 8) ** 2);
    const x = start + (end - start) * v - setback * v ** 10;
    const height =
      root +
      (wrist - root) * v +
      0.2 * Math.exp(-((v - 0.87) ** 2) / 0.002) -
      (wrist - toe) * v ** 20 -
      0.12 * (1 - crest ** 2) * v ** 8;
    const z = sign * (centre + offset * (1 - 0.13 * Math.sin(Math.PI * v)));
    return V(x, height, z);
  }
  const rows = samples(32, (v) => samples(32, (u) => surface(u, v)));
  const facing = rear ? roman : modern;
  skin(shell, rows);
  for (let j = 0; j <= 32; j += 2) {
    shell.poly(
      rows.map((row) => row[j]),
      false,
      { fine: j % 8 !== 0, k: j % 8 ? 0.22 : 0.56 },
    );
  }
  for (let i = 0; i <= 32; i += 2) shell.poly(rows[i], false, { fine: i % 8 !== 0, k: 0.22 });
  const borders = [rows.map((row) => row[0]), rows.map((row) => row[32]), rows[32]];
  for (const [index, edge] of borders.entries()) {
    const bottom = edge.map((p) => V(p.x, 0, p.z));
    skin(shell, [bottom, edge]);
    shell.poly(bottom, false, { k: 0.58 });
    veneer(
      facing,
      (u, v) => {
        const p = index === 2 ? surface(u, 1) : surface(index, u);
        p.y *= v;
        return p;
      },
      rear ? 10 : 7,
      index === 2 ? 8 : 18,
    );
  }
  for (let j = 0; j <= 32; j += 8) shell.seg(rows[32][j], rows[32][j].clone().setY(0), { k: 0.65 });
  for (let j = 0; j < 4; j++) {
    const tip = rows[32][j * 8 + 4];
    shell.poly(
      samples(16, (t) =>
        V(tip.x - 0.05, tip.y * (0.08 + 0.67 * Math.sin(t * Math.PI)), tip.z + 0.25 * Math.cos(t * Math.PI)),
      ),
      false,
      { k: 0.47 },
    );
  }
  if (!rear) {
    // Flare the elbows back from the straight forepaws into the shoulders.
    const elbow = (u, v) =>
      V(
        11 + (start - 11) * u,
        root * v,
        sign * (9.25 + (centre + width / 2 - 9.25) * u - 0.3 * v * Math.sin(Math.PI * u)),
      );
    veneer(modern, elbow, 8, 9);
    shell.poly(
      samples(12, (u) => elbow(u, 1)),
      false,
      { k: 0.65 },
    );
    skin(shell, [samples(12, (u) => elbow(u, 0)), samples(12, (u) => elbow(u, 1))]);
  }
}

function tail({ shell, modern }) {
  // [E] The masonry turns around the southern haunch. Its original tip is uncertain.
  const path = new CatmullRomCurve3([
    V(-34.3, 4, -0.4),
    V(-34.6, 1.6, 1),
    V(-33, 1.1, 5.6),
    V(-29, 1.15, 8.45),
    V(-25, 1.45, 8.73),
    V(-21, 2.6, 8.55),
    V(-19, 4.6, 7.2),
    V(-19.5, 6.25, 6.45),
  ]);
  const line = path.getPoints(64);
  const frames = path.computeFrenetFrames(64, false);
  const rings = line.map((p, i) =>
    samples(12, (t) =>
      p
        .clone()
        .addScaledVector(frames.normals[i], 0.8 * Math.cos(2 * Math.PI * t))
        .addScaledVector(frames.binormals[i], 0.8 * Math.sin(2 * Math.PI * t)),
    ),
  );
  // Register the outer surface, rather than the spine, to the surveyed west end.
  const points = rings.flat();
  const shift = -35.55 - Math.min(...points.map((p) => p.x));
  for (const point of points) point.x += shift;
  skin(shell, rings);
  for (let i = 0; i <= 64; i += 2) modern.poly(rings[i], false, { fine: i % 8 !== 0, k: 0.23 });
  for (let j = 0; j < 12; j += 2) {
    modern.poly(
      rings.map((row) => row[j]),
      false,
      { k: 0.21 },
    );
    shell.poly(
      rings.map((row) => row[j]),
      false,
      { k: 0.49 },
    );
  }
}

function boxes(ancient) {
  // Surveyed floor of the open south box (Lehner §7.5). Wall batter and offsets are schematic.
  const floor = [V(2.075, 0, 6.85), V(3.925, 0, 6.85), V(3.925, 0, 9.45), V(2.075, 0, 9.45)];
  ancient.poly(floor, true, { k: 1.2 });
  for (const point of floor) ancient.seg(point, point.clone().setY(3.29), { k: 0.7 });
  // [M] Lehner ch. 7. Exterior envelopes only, using approximate [E] attachment points.
  for (const [x, z, width, depth, height, count] of [
    [-22, -9, 4, -2.9, 2.7, 6],
    [-8.45, -4.9, 2.45, -2.3, 1.75, 6],
    [3, 6.5, 5.26, 4, 3.29, 10],
    [-4.18, 5, 1.9, 2.4, 1.44, 4],
  ]) {
    const a = x - width / 2,
      b = x + width / 2;
    veneer(ancient, (u, v) => V(a + width * u, height * v, z + depth), count, Math.ceil(width));
    for (const side of [a, b])
      veneer(ancient, (u, v) => V(side, height * v, z + depth * u), count, Math.ceil(Math.abs(depth)));
    ancient.seg(V(a, height, z), V(b, height, z), { k: 0.4 });
  }
}

export function buildBody(layers) {
  torso(layers);
  for (const sign of [-1, 1]) {
    paw(layers, sign, false);
    paw(layers, sign, true);
  }
  tail(layers);
  boxes(layers.ancient);
}
