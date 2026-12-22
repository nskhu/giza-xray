import { V } from '../../geometry/frames.js';
import { translucentFaces } from '../../geometry/faces.js';

// Survey anchors [M] in metres, Lehner (1991), §§5.3-5.4, pp. 185-196.
// Station spacing, relief depths, wear and individual pleats are interpolated [E].
export const HEAD = {
  crown: 20.22,
  chinToCrown: 5.88,
  width: 10.3,
  length: 9.78,
  temples: 4.45,
  eyes: [1.56, 1.5],
  eyeHeight: 0.6,
  bridge: 0.6,
  mouth: 1.9,
};
const chin = HEAD.crown - HEAD.chinToCrown;
const lip = 14.9;
const samples = (n, point) => Array.from({ length: n + 1 }, (_, i) => point(i / n));
const bell = (v) => Math.exp(-v * v);

// Elevation, rear, front and half-width. The chin projects beyond the narrower throat.
const sections = [
  [9.8, 5.9, 15, 3.8],
  [11.4, 6.1, 14.3, 3.18],
  [12.75, 6.3, 13.15, 2.82],
  [13.8, 6, 13.05, 2.95],
  [chin, 5.85, 14.55, 3.15],
  [14.8, 5.5, 14.73, 3.4],
  [15.48, lip - HEAD.length, lip, 3.75],
  [16.25, 5.32, 14.68, 4.05],
  [17.1, 5.6, 14.7, 4.12],
  [17.85, 5.95, 14.72, 4.02],
  [18.55, 6.1, 14.63, 3.87],
  [19.1, 6.75, 14.68, 3.68],
  [19.55, 7.95, 14.36, 3.12],
  [19.86, 9.3, 13.72, 2.35],
  [19.92, 10.1, 13, 1.65],
];
export const [crownElevation, crownRear, crownFront] = sections.at(-1);
export function profile(y) {
  const i = sections.findIndex((row) => row[0] >= y);
  if (i <= 0) return sections[i === 0 ? 0 : sections.length - 1];
  const a = sections[i - 1],
    b = sections[i];
  return a.map((v, j) => v + ((b[j] - v) * (y - a[0])) / (b[0] - a[0]));
}

function face(y, z) {
  const [, rear, front, width] = profile(y);
  const side = Math.abs(z);
  const edge = Math.min(1, side / width);
  const jaw = 1.5 + 0.5 * Math.min(1, Math.max(0, y - chin));
  const temple = HEAD.temples / 2;
  const hollow = 0.34 * bell((y - 16.5) / 0.65) * bell(z / 0.45);
  const socket = 0.17 * bell((y - 17.44) / 0.32) * bell((side - 1.05) / 0.67);
  const bevel = Math.max(0, side - Math.min(jaw, temple - 0.35));
  const cut = Math.min(1.8, bevel * 1.25) * bell((y - 16) / 2.6);
  return V(front - (front - rear) * 0.5 * (1 - Math.sqrt(1 - edge ** 3)) - cut - hollow - socket, y, z);
}

function surface(layer, rows) {
  const triangles = [];
  const corner = (p) => ({ p, c: [0.002, 0.006, 0.011] });
  for (let i = 1; i < rows.length; i++) {
    for (let j = 1; j < rows[i].length; j++) {
      const a = corner(rows[i - 1][j - 1]),
        b = corner(rows[i - 1][j]),
        c = corner(rows[i][j]),
        d = corner(rows[i][j - 1]);
      triangles.push([a, b, c], [a, c, d]);
    }
  }
  translucentFaces(layer, triangles);
}

function skull(layer) {
  const rows = [];
  for (let i = 1; i < sections.length; i++) {
    const from = sections[i - 1][0],
      to = sections[i][0];
    const count = Math.ceil((to - from) / 0.18);
    for (let j = i === 1 ? 0 : 1; j <= count; j++) {
      const y = from + ((to - from) * j) / count;
      const [, rear, front, w] = profile(y);
      const row = samples(72, (t) => {
        const angle = t * Math.PI * 2,
          z = w * Math.sin(angle);
        if (Math.cos(angle) >= 0) return face(y, z);
        return V((rear + front) / 2 + ((front - rear) * Math.cos(angle)) / 2, y, z);
      });
      rows.push(row);
      layer.poly(row, false, { k: j === count ? 0.32 : 0.105, fine: j !== count });
    }
  }
  surface(layer, rows);
  for (let j = 0; j < 72; j += 2)
    layer.poly(
      rows.map((row) => row[j]),
      false,
      { fine: j % 6 !== 0, k: 0.17 },
    );
  // Broken uraeus and flat crown.
  const cap = rows.at(-1);
  for (let i = 1; i < 18; i++) layer.seg(cap[i], cap[72 - i], { fine: true, k: 0.15 });
  const cobra = [
    [-0.435, 19.62],
    [-0.39, 20.15],
    [-0.11, HEAD.crown],
    [0.36, 20.16],
    [0.435, 19.68],
  ];
  for (const x of [13.74, 14.1])
    layer.poly(
      cobra.map(([z, y]) => V(x, y, z)),
      true,
      { k: 0.56 },
    );
}

function features(layer) {
  const mark = (pairs, k = 1, fine = false) =>
    layer.poly(
      pairs.map(([z, y]) => face(y, z)),
      false,
      { k, fine },
    );
  for (const sign of [-1, 1]) {
    const length = HEAD.eyes[sign === -1 ? 0 : 1];
    const level = 17.38 + (sign === -1 ? 0.09 : 0);
    for (const curve of [0.56, -0.44, 0.76, 1.32, 1.6]) {
      mark(
        samples(22, (t) => {
          const arch = Math.sin(Math.PI * t) ** 0.83;
          const relief = curve > 1 ? (curve - 1) * 0.64 + 0.24 + 0.2 * arch : curve * HEAD.eyeHeight * arch;
          return [sign * (HEAD.bridge / 2 + t * length), level + 0.09 * t + relief];
        }),
        curve === 0.76 ? 0.45 : 1.25,
        curve === 0.76,
      );
    }
    for (const dy of [0, 0.16, 0.49, 0.7])
      mark(
        [
          [1.82 * sign, level + 0.09 + dy],
          [2.19 * sign, level + 0.12 + dy],
          [2.68 * sign, level + 0.11 + dy],
        ],
        0.76,
      );
    for (const radius of [1, 0.72]) {
      layer.poly(
        samples(26, (t) => {
          const a = 2 * Math.PI * t;
          const outline = radius * Math.cos(a) * (0.39 + 0.12 * Math.sin(a));
          return V(
            12.78 + outline + 0.15 * Math.sin(a),
            17.02 + radius * 0.81 * Math.sin(a),
            sign * (3.44 + outline * 0.68),
          );
        }),
        false,
        { k: 0.84 },
      );
    }
    mark(
      [
        [0.52, 14.35],
        [1.26, 14.75],
        [1.85, 15.48],
        [2.14, 16.53],
        [HEAD.temples / 2, 18.61],
      ].map(([z, y]) => [sign * z, y]),
      0.62,
    );
  }
  // Surviving margins of the nose break, with the notch between the eyes.
  mark(
    [
      [-0.13, 17.7],
      [-0.22, 17.18],
      [-0.46, 16.83],
      [-0.36, 16.64],
      [-0.58, 16.16],
      [-0.18, 16.04],
      [0.12, 16.12],
      [0.51, 16.03],
      [0.59, 16.33],
      [0.35, 16.58],
      [0.45, 16.87],
      [0.21, 17.17],
      [0.13, 17.7],
    ],
    0.98,
  );
  for (const lift of [-0.22, 0, 0.17]) {
    mark(
      samples(26, (t) => {
        const u = t * 2 - 1;
        return [(HEAD.mouth * u) / 2 + 0.04, 15.49 + 0.08 * u * u + lift * (1 - u * u) - 0.034 * bell(u / 0.16)];
      }),
      lift === 0 ? 1.4 : 0.83,
    );
  }
  for (const y of [18.71, 18.95])
    mark(
      samples(32, (t) => [(t - 0.5) * 5.6, y - 0.21 * (2 * t - 1) ** 2]),
      0.85,
    );
}

function nemes(layer) {
  // Tapered side lappets folded out from behind the ears.
  for (const sign of [-1, 1]) {
    const folds = [
      [10.38, 14.8, 2.42, 14.4, 3.62, 10.9],
      [12.2, 14.1, 2.3, 13.6, 4.15, 9.6],
      [14.35, 13.1, 2.1, 12.46, 4.83, 7.5],
      [15.45, 12.97, 2.44, 12, HEAD.width / 2, 6.6],
      [17.18, 12.56, 2.68, 11.9, 4.98, 6.58],
      [18.6, 13.95, 2.52, 12.3, 4.65, 7.15],
      [19.5, 13.68, 1.94, 12.05, 3.67, 8.24],
      [19.89, 13, 1.22, 11.88, 2.28, 9.72],
    ];
    const rows = [];
    for (let i = 1; i < folds.length; i++) {
      const prev = folds[i - 1],
        next = folds[i];
      const n = Math.ceil((next[0] - prev[0]) / 0.27);
      for (let j = i === 1 ? 0 : 1; j <= n; j++) {
        const [y, x0, z0, x1, z1, back] = prev.map((v, k) => v + ((next[k] - v) * j) / n);
        const row = samples(8, (t) =>
          V(x0 + (x1 - x0) * t + 0.18 * Math.sin(Math.PI * t), y, sign * (z0 + (z1 - z0) * t)),
        );
        row.push(V((back + x1) * 0.5, y, sign * (z1 - 0.36)), V(back, y, sign * z0 * 0.8));
        rows.push(row);
        const main = rows.length % 3 === 0 || j === n;
        layer.poly(row, false, { k: main ? 0.5 : 0.22, fine: !main });
      }
    }
    for (const j of [0, 8, 10])
      layer.poly(
        rows.map((row) => row[j]),
        false,
        { k: 0.79 },
      );
    surface(layer, rows);
  }
}
export function buildHead({ head, face: detail }) {
  skull(head);
  nemes(head);
  features(detail);
}
