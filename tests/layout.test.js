import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { SURVEY } from '../src/pyramids/khufu/survey.js';
import { khufu } from '../src/pyramids/khufu/index.js';
import { shaftToShell } from '../src/geometry/builders.js';
import { courseHeights } from '../src/pyramids/khufu/courses.js';
import { computeLayout } from '../src/pyramids/khufu/layout.js';
import { wellRoute } from '../src/pyramids/khufu/extras.js';
import { shaftRoutes } from '../src/pyramids/khufu/shafts.js';

const L = computeLayout(SURVEY);
const insideShell = (p, slack = 0.01) => {
  const half = SURVEY.pyramid.halfBase * (1 - p.y / SURVEY.pyramid.height);
  return Math.abs(p.x) <= half + slack && Math.abs(p.z) <= half + slack;
};

describe('derived layout agrees with independent measurements', () => {
  it('keeps the raised granite leaf separate from three portcullis slots on each wall', () => {
    const model = khufu.build();
    try {
      const points = model.layers.find((layer) => layer.id === 'chambers').buckets.main.pos;
      const slots = [[], []];
      const leaf = [];
      for (let i = 0; i < points.length; i += 6) {
        const [x, y, z, x2, y2, z2] = points.slice(i, i + 6);
        if (z <= L.anteStart || z >= L.anteEnd || z !== z2) continue;
        if (x === x2 && Math.abs(y - L.kings.min.y) < 0.001 && Math.abs(y2 - y - 2.6) < 0.001)
          slots[Number(x > L.axisX)].push(z);
        if (Math.abs(x2 - x) > 1.2 && Math.abs(y - L.kings.min.y - 1.1) < 0.001) leaf.push(z);
      }
      expect(slots[0]).toHaveLength(3);
      expect(slots[1]).toEqual(slots[0]);
      expect(leaf).toHaveLength(2);
      expect(leaf[1] - leaf[0]).toBeCloseTo(0.4);
      expect(leaf[1]).toBeLessThan(Math.min(...slots[0]));
    } finally {
      model.dispose();
    }
  });
  it('puts the entrance on the north face', () => {
    expect(L.entrance.z).toBeLessThan(0);
    expect(L.entrance.z).toBeCloseTo(L.faceZ(L.entrance.y), 9);
  });

  it('reaches the subterranean chamber at the published depth (about 27 m)', () => {
    expect(L.sub.min.y).toBeGreaterThan(-30);
    expect(L.sub.min.y).toBeLessThan(-25);
  });

  it("keeps the Queen's Chamber approach on Petrie's measured axis", () => {
    const entry = L.horizontalPath.at(-1);
    expect(entry.x).toBeCloseTo(287 * 0.0254, 2);
    expect(entry.x).toBe(L.galleryFoot.x);
    expect(entry.z).toBe(L.queens.min.z);
    expect(entry.x + SURVEY.passage.width / 2).toBeLessThanOrEqual(L.queens.max.x);
    expect(shaftRoutes(SURVEY, L).queensSouth[0].x).toBeCloseTo(L.queens.max.x - 2.88, 1);
  });

  it("reproduces Petrie's Queen's Chamber floor level within 0.3 m", () => {
    expect(Math.abs(L.queens.floor - SURVEY.queens.floorLevel)).toBeLessThan(0.3);
  });

  it("places the King's Chamber walls at Petrie's distances from the centre", () => {
    expect(L.kings.min.z).toBeCloseTo(8.4, 1);
    expect(L.kings.max.z - L.kings.min.z).toBeCloseTo(SURVEY.kings.width, 1);
    expect(L.kings.max.x).toBeCloseTo(7.75, 2);
    expect(L.kings.min.x).toBeCloseTo(-2.74, 1);
  });

  it('keeps the Grand Gallery on the ascending passage line (Petrie: both about 7.2 to 7.3 m east)', () => {
    expect(L.galleryFoot.x - L.entrance.x).toBeGreaterThan(-0.5);
    expect(L.galleryFoot.x - L.entrance.x).toBeLessThan(0.5);
    expect(Math.abs(L.stepFront.z)).toBeLessThan(0.3); // Petrie: the Great Step face is at the mid-plane
  });

  it("reaches the King's Chamber with a plausible Great Step", () => {
    expect(L.greatStepHeight).toBeGreaterThan(0.6);
    expect(L.greatStepHeight).toBeLessThan(1.0);
  });

  it('keeps the ascending passage and gallery slopes consistent', () => {
    const rise = L.galleryTop.y - L.galleryFoot.y;
    const run = L.galleryTop.z - L.galleryFoot.z;
    expect(Math.atan2(rise, run) * (180 / Math.PI)).toBeCloseTo(SURVEY.gallery.angle, 1);
  });

  it('keeps every chamber inside the pyramid', () => {
    const boxes = [L.sub, L.queens, L.kings];
    for (const { min, max } of boxes) {
      for (const x of [min.x, max.x]) {
        for (const z of [min.z, max.z]) {
          expect(Math.abs(x)).toBeLessThan(SURVEY.pyramid.halfBase);
          expect(Math.abs(z)).toBeLessThan(SURVEY.pyramid.halfBase);
        }
      }
    }
    expect(insideShell(L.kings.max)).toBe(true);
  });

  it("keeps every corner of the Queen's and King's chambers inside the shell at its own height", () => {
    for (const { min, max } of [L.queens, L.kings]) {
      for (const x of [min.x, max.x]) {
        for (const y of [min.y, max.y]) {
          for (const z of [min.z, max.z]) expect(insideShell(new Vector3(x, y, z))).toBe(true);
        }
      }
    }
  });

  it('starts the blind passage on the south wall of the subterranean chamber', () => {
    expect(L.blindStart.x).toBeGreaterThan(L.sub.min.x);
    expect(L.blindStart.x).toBeLessThan(L.sub.max.x);
    expect(L.blindStart.z).toBeCloseTo(L.sub.max.z, 6);
  });

  it('stacks the relieving chambers above the roof beams without overlap', () => {
    expect(L.relieving).toHaveLength(SURVEY.relieving.heights.length);
    expect(L.relieving[0].floor).toBeGreaterThan(L.kings.max.y);
    for (let i = 1; i < L.relieving.length; i++) {
      expect(L.relieving[i].floor).toBeGreaterThan(L.relieving[i - 1].ceiling);
    }
    expect(L.relieving.at(-1).ceiling).toBeLessThan(SURVEY.pyramid.height);
  });
});

describe('air shafts', () => {
  const routes = shaftRoutes(SURVEY, L);

  it("exit the faces for the King's Chamber and stay inside for the Queen's", () => {
    for (const route of [routes.kingsNorth, routes.kingsSouth]) {
      const end = route.at(-1);
      expect(end.y).toBeGreaterThan(60);
      expect(end.y).toBeLessThan(100);
      const half = SURVEY.pyramid.halfBase * (1 - end.y / SURVEY.pyramid.height);
      expect(Math.max(Math.abs(end.x), Math.abs(end.z))).toBeGreaterThanOrEqual(half - 0.5);
    }
    for (const route of [routes.queensNorth, routes.queensSouth]) {
      for (const p of route) expect(insideShell(p)).toBe(true);
    }
  });

  it("ends the Queen's south shaft near Gantenbrink's door (about 60 m)", () => {
    const [, from, to] = routes.queensSouth;
    expect(from.distanceTo(to)).toBeCloseTo(SURVEY.shafts.queens.southLength, 5);
  });

  it('shaftToShell also finds the exit when the ray heads towards the opposite face', () => {
    const end = shaftToShell(new Vector3(1, 50, 0), new Vector3(-0.6, 0.8, 0), SURVEY.pyramid);
    const face = SURVEY.pyramid.halfBase * (1 - end.y / SURVEY.pyramid.height);
    expect(Math.abs(end.x)).toBeCloseTo(face, 6);
    expect(end.y).toBeLessThan(SURVEY.pyramid.height);
  });

  it('shaftToShell stops where the ray leaves the pyramid', () => {
    const start = L.kings.min.clone().setY(50).setX(0).setZ(0);
    const end = shaftToShell(start, new Vector3(0, 0, -1), SURVEY.pyramid);
    expect(insideShell(end, 0.3)).toBe(true);
    expect(Math.abs(end.z)).toBeCloseTo(SURVEY.pyramid.halfBase * (1 - 50 / SURVEY.pyramid.height), 0);
  });
});

describe('well shaft and detections', () => {
  const w = wellRoute(SURVEY, L);

  it('starts at the foot of the gallery and joins the descending passage', () => {
    expect(w.mouth.y).toBeCloseTo(L.galleryFoot.y, 6);
    const along = w.join.clone().sub(L.entrance);
    expect(along.length()).toBeCloseTo(SURVEY.well.meetsDescendingAt, 6);
    expect(w.grotto.y).toBeCloseTo(SURVEY.well.grottoHeight, 6);
  });
});

describe('masonry courses', () => {
  const heights = courseHeights({ ...SURVEY.pyramid, courses: SURVEY.pyramid.courses });

  it('has the expected number of strictly rising courses ending at the apex height', () => {
    expect(heights).toHaveLength(SURVEY.pyramid.courses);
    heights.forEach((y, i) => i && expect(y).toBeGreaterThan(heights[i - 1]));
    expect(heights.at(-1)).toBeCloseTo(SURVEY.pyramid.height, 6);
  });

  it('is deterministic and starts with the tallest course', () => {
    expect(courseHeights(SURVEY.pyramid)).toEqual(heights);
    const thickness = heights.map((y, i) => y - (heights[i - 1] ?? 0));
    expect(thickness[0]).toBe(Math.max(...thickness));
    expect(thickness[0]).toBeGreaterThan(1.3);
    expect(thickness.at(-1)).toBeLessThan(0.7);
  });
});

describe('pyramid proportions', () => {
  const { halfBase, height, heightToday, courses } = SURVEY.pyramid;

  it('has the known casing slope and seked', () => {
    expect((Math.atan2(height, halfBase) * 180) / Math.PI).toBeCloseTo(51.84, 1); // about 51.84 degrees
    expect((7 * halfBase) / height).toBeCloseTo(5.5, 1); // a seked of 5 1/2 palms
  });

  it('has a perimeter to height ratio close to two pi', () => {
    expect(Math.abs((8 * halfBase) / height - 2 * Math.PI) / (2 * Math.PI)).toBeLessThan(0.002);
  });

  it('puts the present-day top at about the 203rd course', () => {
    const tops = courseHeights({ ...SURVEY.pyramid });
    expect(tops).toHaveLength(courses);
    expect(tops.findIndex((y) => y >= heightToday) + 1).toBeGreaterThanOrEqual(202);
    expect(tops.findIndex((y) => y >= heightToday) + 1).toBeLessThanOrEqual(204);
  });
});

describe('shaft exits', () => {
  it('lie exactly on the pyramid face', () => {
    const routes = shaftRoutes(SURVEY, L);
    for (const route of [routes.kingsNorth, routes.kingsSouth]) {
      const end = route.at(-1);
      const face = SURVEY.pyramid.halfBase * (1 - end.y / SURVEY.pyramid.height);
      expect(Math.max(Math.abs(end.x), Math.abs(end.z))).toBeCloseTo(face, 6);
    }
  });
});

describe("King's Chamber coffer", () => {
  it("sits inside the chamber, with Petrie's margins on every side", () => {
    const k = SURVEY.kings;
    const [length, width] = k.coffer.outer;
    const southMargin = k.width - k.cofferNorthOffset - length;
    expect(southMargin).toBeGreaterThan(1.6);
    expect(southMargin).toBeLessThan(1.85); // Petrie: 67.9 in from the south wall
    expect(k.cofferWestOffset + width).toBeLessThan(k.length / 2);
  });
});
