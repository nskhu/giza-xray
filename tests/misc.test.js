import { describe, expect, it } from 'vitest';
import { BLOOM, LOD, STORAGE_KEY } from '../src/config.js';
import { khufu } from '../src/pyramids/khufu/index.js';
import { corbelProfile, frame } from '../src/geometry/frames.js';
import { SURVEY } from '../src/pyramids/khufu/survey.js';
import { createRng } from '../src/geometry/rng.js';
import { cartouchePlacements, doorSpec, inscriptionPlacement } from '../src/pyramids/khufu/details.js';
import { computeLayout } from '../src/pyramids/khufu/layout.js';
import { lodAt, smoothstep } from '../src/render/lod.js';
import { layerVisibility, loadSettings, saveSettings } from '../src/settings.js';
import { Vector3 } from 'three';

const memoryStorage = (initial) => {
  const data = new Map(initial ? [[STORAGE_KEY, initial]] : []);
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
};

describe('settings', () => {
  it('returns defaults for empty or corrupt storage', () => {
    for (const raw of [undefined, '{not json', 'null', '42']) {
      const s = loadSettings(memoryStorage(raw));
      expect(s.glow).toBe(BLOOM.strength);
      expect(Object.keys(layerVisibility(s, khufu))).toEqual(khufu.layers.map((l) => l.id));
      expect(s.labels).toBe(true);
    }
  });

  it('round-trips and ignores unknown or invalid fields', () => {
    const storage = memoryStorage();
    const s = loadSettings(storage);
    s.glow = 1.2;
    layerVisibility(s, khufu).shafts = false;
    saveSettings(s, storage);
    const again = loadSettings(storage);
    expect(again.glow).toBe(1.2);
    expect(layerVisibility(again, khufu).shafts).toBe(false);
    expect(loadSettings(memoryStorage(JSON.stringify({ glow: 'loud', layers: { bogus: 1 } }))).glow).toBe(
      BLOOM.strength,
    );
  });

  it('survives a storage that throws', () => {
    const broken = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
    };
    expect(() => saveSettings(loadSettings(broken), broken)).not.toThrow();
  });
});

describe('level of detail', () => {
  it('smoothstep is clamped and monotonic', () => {
    expect(smoothstep(0, 1, -5)).toBe(0);
    expect(smoothstep(0, 1, 5)).toBe(1);
    expect(smoothstep(0, 1, 0.75)).toBeGreaterThan(smoothstep(0, 1, 0.25));
  });

  it('shows fine detail up close and hides it far away', () => {
    expect(lodAt(LOD.detailNear - 1).fine).toBe(1);
    expect(lodAt(LOD.detailFar + 1).fine).toBe(0);
  });

  it('eases glow down towards the overview', () => {
    expect(lodAt(1).glow).toBeCloseTo(1, 1);
    expect(lodAt(LOD.glowFar + 100).glow).toBeCloseTo(LOD.glowFarFactor, 5);
  });
});

describe('geometry helpers', () => {
  it('builds an orthonormal frame for sloped and vertical runs', () => {
    for (const d of [new Vector3(0, 0.45, 0.9).normalize(), new Vector3(0, -1, 0)]) {
      const { s, u } = frame(d);
      expect(s.dot(u)).toBeCloseTo(0, 9);
      expect(s.dot(d)).toBeCloseTo(0, 9);
      expect(u.dot(d)).toBeCloseTo(0, 9);
      expect(s.length()).toBeCloseTo(1, 9);
    }
  });

  it('corbel profile narrows from floor width to top width', () => {
    const p = corbelProfile({ floorWidth: 2.1, topWidth: 1, height: 8.6, start: 2.2, courses: 7 });
    const top = p.filter(([, y]) => Math.abs(y - 8.6) < 1e-9);
    expect(Math.max(...top.map(([x]) => x)) * 2).toBeCloseTo(1, 6);
    expect(Math.max(...p.map(([x]) => x)) * 2).toBeCloseTo(2.1, 6);
  });

  it('rng is deterministic', () => {
    const a = createRng(5);
    const b = createRng(5);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe('small details', () => {
  const L = computeLayout(SURVEY);
  const { door, marks } = SURVEY.details;
  const spec = doorSpec(SURVEY);

  it('keeps the red marks in the gap between the two stones, between the line and the wall', () => {
    const a = (marks.angle * Math.PI) / 180;
    const half = SURVEY.shafts.queens.section / 2;
    expect(spec.marksAt).toBeGreaterThan(spec.back);
    const lastEnd = spec.marksAt + marks.figureSpacing * (marks.figures - 0.5) + marks.figureLength * Math.cos(a);
    expect(lastEnd).toBeLessThan(spec.secondStone);
    expect(marks.lineS).toBeLessThan(marks.figureS); // the figures lie on the wall side of the line
    expect(marks.figureS + marks.figureLength * Math.sin(a)).toBeLessThan(half);
    expect(door.drillRadius * 2).toBeLessThan(door.slab / 4);
  });

  it('fits the door fittings on the door face', () => {
    const f = door.fitting;
    expect(f.spacing / 2 + f.sealRadius).toBeLessThan(door.slab / 2);
    expect(f.height + f.sealRadius).toBeLessThan(door.slab / 2);
    expect(f.height - f.drop).toBeGreaterThan(-door.slab / 2); // the bent rod stays above the floor
    // the drill hole is clear of both rods, which hang down from their heads
    const [hs, hu] = door.drillOffset;
    expect(hu + door.drillRadius).toBeLessThan(f.height - f.drop);
    expect(Math.abs(hs)).toBeLessThan(f.spacing / 2 - door.drillRadius);
    expect(hu - door.drillRadius).toBeGreaterThan(-door.slab / 2);
  });

  it('puts every cartouche on a chamber wall, inside the chamber', () => {
    const placements = cartouchePlacements(SURVEY, L);
    expect(placements).toHaveLength(SURVEY.details.graffiti.chambers.length * SURVEY.details.graffiti.perChamber);
    for (const p of placements) {
      expect(p.y).toBeGreaterThanOrEqual(p.floor);
      expect(p.y + p.height).toBeLessThanOrEqual(p.ceiling);
      const { pad } = L.relieving[p.chamber];
      expect(p.x).toBeGreaterThan(L.kings.min.x - pad);
      expect(p.x).toBeLessThan(L.kings.max.x + pad);
      expect(p.z).toBeGreaterThan(L.kings.min.z);
      expect(p.z).toBeLessThan(L.kings.max.z);
    }
  });
});

describe('blocked storage', () => {
  it('falls back to defaults and does not throw when localStorage access is denied', () => {
    const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError');
      },
    });
    try {
      expect(loadSettings().glow).toBe(BLOOM.strength);
      expect(() => saveSettings(loadSettings())).not.toThrow();
    } finally {
      if (original) Object.defineProperty(globalThis, 'localStorage', original);
      else delete globalThis.localStorage;
    }
  });
});

describe('Friends of Khufu inscription', () => {
  it('lies on the south slope of the top chamber roof, inside its walls', () => {
    const L = computeLayout(SURVEY);
    const p = inscriptionPlacement(SURVEY, L);
    const { min, max } = L.kings;
    const { ceiling, pad } = L.relieving[SURVEY.details.inscription.chamber];
    expect(p.x).toBeGreaterThan(min.x - pad);
    expect(p.x + p.width).toBeLessThan(max.x + pad);
    expect(p.start).toBeGreaterThan(0);
    expect(p.start + p.height).toBeLessThan(p.slopeLength); // below the ridge
    expect(p.center.y).toBeGreaterThan(ceiling);
    expect(p.center.y).toBeLessThan(ceiling + SURVEY.relieving.gableRise);
    expect(p.center.z).toBeGreaterThan((min.z + max.z) / 2); // the south half
    expect(p.center.z).toBeLessThan(max.z);
  });
});
