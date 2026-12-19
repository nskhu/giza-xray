import { describe, expect, it } from 'vitest';
import {
  computeConnecting,
  computeNorth,
  computeProfile,
  computeSatellite,
  computeWest,
} from '../src/pyramids/bent/layout.js';
import { corbelHalf } from '../src/geometry/builders.js';
import { SURVEY } from '../src/pyramids/bent/survey.js';

const length = (a, b) => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);

describe('Bent Pyramid outer form', () => {
  const P = computeProfile();

  it('meets the quoted upper slope, which was not used to draw it', () => {
    expect(Math.abs(P.upperSlope - SURVEY.pyramid.upperSlope)).toBeLessThan(0.1);
  });

  it('narrows continuously from the base through the bend to the apex', () => {
    expect(P.halfAt(0)).toBe(SURVEY.pyramid.base / 2);
    expect(P.halfAt(P.bendHeight)).toBeCloseTo(P.halfBend, 9);
    expect(P.halfAt(P.height)).toBeCloseTo(0, 9);
    for (let y = 1; y <= P.height; y++) expect(P.halfAt(y)).toBeLessThan(P.halfAt(y - 1));
    // The lower faces are steeper, so they lose less width per metre than the upper ones.
    expect(P.halfAt(10) - P.halfAt(11)).toBeLessThan(P.halfAt(60) - P.halfAt(61));
  });
});

describe('Bent Pyramid north system', () => {
  const N = computeNorth();
  const S = SURVEY.northSystem;

  it('starts on the north face and falls to the published floor depth', () => {
    expect(N.entrance.z).toBeCloseTo(-computeProfile().halfAt(N.entrance.y), 9);
    expect(N.entrance.y).toBe(S.entranceHeight);
    expect(N.levelStart.y).toBeCloseTo(-S.floorDepth, 9);
  });

  it('has a descending passage as long as the sources say, and a level part before the vestibule', () => {
    const total = length(N.entrance, N.bend) + length(N.bend, N.levelStart);
    expect(length(N.entrance, N.bend)).toBeCloseTo(S.firstLeg.length, 9);
    expect(total).toBeGreaterThan(74); // the English and German Wikipedia give 74 m
    expect(total).toBeLessThan(78.6); // the French Wikipedia (Maragioglio and Rinaldi) gives 78.60 m
    expect(N.levelEnd.z - N.levelStart.z).toBeGreaterThan(0);
  });

  it('puts the chamber floor above the passage floor by the published rise, with the vestibule against it', () => {
    expect(N.chamber.floor - N.vestibule.floor).toBeCloseTo(SURVEY.lowerChamber.raise, 9);
    expect(N.vestibule.zMax).toBeCloseTo(-SURVEY.lowerChamber.ns / 2, 9);
    expect(N.vestibule.zMax - N.vestibule.zMin).toBeCloseTo(S.vestibule.length, 9);
  });
});

describe('Bent Pyramid west system', () => {
  const W = computeWest();
  const P = computeProfile();

  it('starts on the west face and has the published length', () => {
    expect(W.entrance.x).toBeCloseTo(-P.halfAt(W.entrance.y), 9);
    expect(length(W.entrance, W.bend) + length(W.bend, W.foot)).toBeCloseTo(SURVEY.westSystem.length, 9);
  });

  it('runs a level gallery with two portcullis slabs inside it, and the upper chamber at its end', () => {
    expect(W.galleryEnd.x - W.foot.x).toBeCloseTo(SURVEY.westSystem.gallery, 9);
    for (const x of W.slabs) {
      expect(x).toBeGreaterThan(W.foot.x);
      expect(x).toBeLessThan(W.galleryEnd.x);
    }
    expect(W.slabs[0]).toBeLessThan(W.slabs[1]);
    expect(W.upper.x - SURVEY.upperChamber.ew / 2).toBeCloseTo(W.galleryEnd.x, 9);
  });

  it('puts the upper chamber well above the lower one, as the sources describe', () => {
    const rise = W.upper.floor - computeNorth().chamber.floor;
    expect(rise).toBeGreaterThan(15);
    expect(rise).toBeLessThan(22); // one source says about 60 ft (18 m)
  });

  it('uses the surveyed upper chamber height and corbel count', () => {
    expect(SURVEY.upperChamber.peak).toBe(14);
    expect(SURVEY.upperChamber.courses).toBe(15);
    expect(SURVEY.upperChamber.spring).toBeCloseTo(3.2);
  });

  it('keeps every chamber and passage inside the pyramid', () => {
    const u = SURVEY.upperChamber;
    const l = SURVEY.lowerChamber;
    const N = computeNorth();
    const corners = [
      { x: W.upper.x + u.ew / 2, z: u.ns / 2, y: W.upper.floor + u.peak },
      { x: W.upper.x + u.ew / 2, z: u.ns / 2, y: W.upper.floor },
      { x: l.ew / 2, z: l.ns / 2, y: N.chamber.floor + l.peak },
      { x: l.ew / 2, z: l.ns / 2, y: N.chamber.floor },
    ];
    for (const { x, y, z } of corners) {
      expect(Math.abs(x)).toBeLessThan(P.halfAt(y));
      expect(Math.abs(z)).toBeLessThan(P.halfAt(y));
    }
  });
});

describe('Bent Pyramid passages', () => {
  it('descends along every leg', () => {
    const N = computeNorth();
    const W = computeWest();
    expect(N.entrance.y).toBeGreaterThan(N.bend.y);
    expect(N.bend.y).toBeGreaterThan(N.levelStart.y);
    expect(W.entrance.y).toBeGreaterThan(W.bend.y);
    expect(W.bend.y).toBeGreaterThan(W.foot.y);
  });

  it('keeps the bends and feet of both descents inside the pyramid', () => {
    const P = computeProfile();
    const N = computeNorth();
    const W = computeWest();
    for (const p of [N.bend, N.levelStart, N.levelEnd, W.bend, W.foot, W.galleryEnd]) {
      expect(Math.abs(p.x), JSON.stringify(p)).toBeLessThan(P.halfAt(p.y));
      expect(Math.abs(p.z), JSON.stringify(p)).toBeLessThan(P.halfAt(p.y));
    }
  });
});

describe('Bent Pyramid connecting passage and satellite', () => {
  it('stays in the masonry above the lower chamber until it reaches the wall', () => {
    const L = computeConnecting();
    const c = SURVEY.lowerChamber;
    const floor = computeNorth().chamber.floor;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const y = L.from.y + (L.elbow.y - L.from.y) * t;
      const z = L.from.z + (L.elbow.z - L.from.z) * t;
      if (y > floor + c.peak) continue; // above the vault there is no void
      const fraction = (y - floor - c.spring) / (c.peak - c.spring);
      const course = Math.min(c.courses - 1, Math.floor(fraction * c.courses));
      expect(z, `y ${y.toFixed(2)}`).toBeGreaterThanOrEqual(
        corbelHalf(c.ns / 2, c.top, (course + 1) / c.courses) - 1e-9,
      );
    }
  });

  it('runs from the gallery, between the two slabs, down into the lower chamber vault', () => {
    const W = computeWest();
    const L = computeConnecting();
    expect(L.from.x).toBeGreaterThan(W.slabs[0]);
    expect(L.from.x).toBeLessThan(W.slabs[1]);
    expect(L.from.y).toBeGreaterThan(L.to.y);
    // An estimate, but a steep one: pin it so a change to the layout is noticed.
    const deg = (Math.atan2(L.from.y - L.to.y, L.to.z - L.from.z) * 180) / Math.PI;
    expect(deg).toBeGreaterThan(60);
    expect(deg).toBeLessThan(85);
    const N = computeNorth();
    expect(L.to.y).toBeCloseTo(N.chamber.floor + SURVEY.connecting.exitHeight, 9);
    expect(L.to.z).toBeLessThan(SURVEY.lowerChamber.ns / 2);
    expect(L.to.z).toBeGreaterThan(0);
    expect(L.elbow.y).toBe(L.to.y);
    expect(L.elbow.z).toBeGreaterThan(L.to.z);
    const step = Math.ceil(
      ((SURVEY.connecting.exitHeight - SURVEY.lowerChamber.spring) /
        (SURVEY.lowerChamber.peak - SURVEY.lowerChamber.spring)) *
        SURVEY.lowerChamber.courses,
    );
    expect(L.to.z).toBeCloseTo(
      corbelHalf(SURVEY.lowerChamber.ns / 2, SURVEY.lowerChamber.top, step / SURVEY.lowerChamber.courses),
      9,
    );
  });

  it('stands clear of the main pyramid', () => {
    const s = computeSatellite();
    expect(s.z - s.half).toBeGreaterThan(computeProfile().half);
  });
});
