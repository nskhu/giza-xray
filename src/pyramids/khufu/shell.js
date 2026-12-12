import { V, squareRing } from '../../geometry/frames.js';
import { faceColor, translucentFaces } from '../../geometry/faces.js';
import { courseHeights } from './courses.js';

const ring = (half, y) => squareRing(half, half, y);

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
  const [low, high] = [faceColor(0), faceColor(1)];
  translucentFaces(
    shell,
    corners.map((a, i) => [
      { p: a, c: low },
      { p: corners[(i + 1) % 4], c: low },
      { p: apex, c: high },
    ]),
  );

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
