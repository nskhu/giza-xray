import { describe, expect, it } from 'vitest';
import { Layer } from '../src/geometry/Layer.js';
import { corbelHalf, corbelledRoom } from '../src/geometry/builders.js';
import { courseRings, evenLevels } from '../src/geometry/courses.js';
import { faceColor } from '../src/geometry/faces.js';
import { squareRing } from '../src/geometry/frames.js';

describe('evenLevels', () => {
  it('spaces course lines evenly, close to the wanted step, without the two ends', () => {
    const levels = evenLevels(10, 20, 0.52);
    const gaps = levels.slice(1).map((y, i) => y - levels[i]);
    expect(levels[0]).toBeGreaterThan(10);
    expect(levels.at(-1)).toBeLessThan(20);
    for (const g of gaps) expect(g).toBeCloseTo(gaps[0], 9);
    expect(gaps[0]).toBeGreaterThan(0.5);
    expect(gaps[0]).toBeLessThan(0.55);
  });

  it('gives no lines when a single course fills the span', () => {
    expect(evenLevels(0, 0.4, 0.5)).toEqual([]);
  });
});

describe('squareRing', () => {
  it('is a closed rectangle at the given height, centred on the axis', () => {
    const ring = squareRing(3, 2, 7);
    expect(ring).toHaveLength(4);
    for (const p of ring) {
      expect(p.y).toBe(7);
      expect(Math.abs(p.x)).toBe(3);
      expect(Math.abs(p.z)).toBe(2);
    }
  });
});

describe('faceColor', () => {
  it('fades from the foot value to the top value', () => {
    const [foot, top, middle] = [faceColor(0), faceColor(1), faceColor(0.5)];
    foot.forEach((v, i) => {
      expect(v).toBeGreaterThan(top[i]);
      expect(middle[i]).toBeCloseTo((v + top[i]) / 2, 9);
    });
  });
});

describe('corbelledRoom', () => {
  const room = { x: 2, z: -3, floor: 1, ew: 5, ns: 6, height: 15, courses: 10, top: 0.2 };

  it('narrows from the floor size to the top fraction, and draws something for each course', () => {
    const layer = new Layer({ id: 't', name: 't', color: '#ffffff' });
    const sizeAt = corbelledRoom(layer, room);
    expect(sizeAt(1)).toEqual({ halfX: 2.5, halfZ: 3 });
    expect(sizeAt(16).halfX).toBeCloseTo(2.5 * 0.2, 9);
    expect(sizeAt(16).halfZ).toBeCloseTo(3 * 0.2, 9);
    expect(sizeAt(8.5).halfX).toBeLessThan(2.5);
    // Four corner edges and four step edges per course, plus the floor ring, and nothing drawn twice.
    expect(layer.segmentCount).toBe(room.courses * 8 + 4);
  });

  it('keeps the vertical walls full width before the first overhang', () => {
    const layer = new Layer({ id: 't', name: 't', color: '#ffffff' });
    const sizeAt = corbelledRoom(layer, { ...room, spring: 3 });
    expect(sizeAt(3.9).halfX).toBe(2.5);
    expect(sizeAt(4.1).halfX).toBeCloseTo(2.3);
    expect(sizeAt(16).halfZ).toBeCloseTo(0.6);
  });

  it('stays around its own centre', () => {
    const layer = new Layer({ id: 't', name: 't', color: '#ffffff' });
    corbelledRoom(layer, room);
    const pos = [...layer.buckets.main.pos, ...layer.buckets.fine.pos];
    const xs = pos.filter((_, i) => i % 3 === 0);
    expect(Math.min(...xs)).toBeCloseTo(room.x - room.ew / 2, 9);
    expect(Math.max(...xs)).toBeCloseTo(room.x + room.ew / 2, 9);
  });
});

describe('corbelHalf', () => {
  it('runs from the full half width at the floor to the top fraction at the top', () => {
    expect(corbelHalf(3, 0.2, 0)).toBe(3);
    expect(corbelHalf(3, 0.2, 1)).toBeCloseTo(0.6, 12);
    expect(corbelHalf(3, 0.2, 0.5)).toBeCloseTo(1.8, 12);
  });
});

describe('courseRings', () => {
  it('shows every fifth course in the overview and keeps the rest for close up', () => {
    const layer = new Layer({ id: 'x', name: 'x', color: 0xffffff });
    const levels = Array.from({ length: 10 }, (_, i) => i + 1);
    courseRings(layer, levels, (y) => squareRing(5, 5, y));
    expect(layer.buckets.main.pos.length / 6).toBe(2 * 4);
    expect(layer.buckets.fine.pos.length / 6).toBe(8 * 4);
  });
});
