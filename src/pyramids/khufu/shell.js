import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  AdditiveBlending,
  Vector3,
} from 'three';
import { courseHeights } from './courses.js';

const V = (x, y, z) => new Vector3(x, y, z);
const ring = (half, y) => [V(-half, y, -half), V(half, y, -half), V(half, y, half), V(-half, y, half)];

/** Outer form: arrises, base, translucent faces and masonry courses. */
export function buildShell({ shell, courses }, S) {
  const { halfBase: B, height: H, heightToday, courses: count } = S.pyramid;
  const corners = ring(B, 0);
  const apex = V(0, H, 0);

  shell.poly(corners, true, { k: 0.9 });
  for (const c of corners) shell.seg(c, apex, { k: 1.3 });

  // The summit survives to 138.5 m; mark that level and the lost pyramidion above it.
  const half = (y) => B * (1 - y / H);
  shell.poly(ring(half(heightToday), heightToday), true, { k: 1.1, fine: true });

  // Faint translucent faces, brighter near the base.
  const positions = [];
  const colors = [];
  const low = [0.01, 0.022, 0.04];
  const high = [0.002, 0.004, 0.008];
  for (let i = 0; i < 4; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % 4];
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, apex.x, apex.y, apex.z);
    colors.push(...low, ...low, ...high);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  const faces = new Mesh(
    geometry,
    new MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
    }),
  );
  faces.renderOrder = -1;
  shell.group.add(faces);

  // Masonry courses: every fifth is part of the overview, the rest are close-up detail.
  const heights = courseHeights({
    courses: count,
    firstCourse: S.pyramid.firstCourse,
    topCourse: S.pyramid.topCourse,
    height: H,
  });
  heights.slice(0, -1).forEach((y, i) => {
    const fifth = (i + 1) % 5 === 0;
    courses.poly(ring(half(y), y), true, { fine: !fifth, k: fifth ? 0.14 : 0.3 });
  });
}
