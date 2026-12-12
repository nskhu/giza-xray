import { Vector3 } from 'three';
import { corbelProfile, rect } from '../../geometry/frames.js';
import { box, runFrame, tube, wallCourses } from '../../geometry/builders.js';
import { createRng } from '../../geometry/rng.js';

const V = (x, y, z) => new Vector3(x, y, z);

export function buildChambers(layers, S, L) {
  subterranean(layers, S, L);
  grandGallery(layers, S, L);
  queens(layers, S, L);
  antechamber(layers, S, L);
  kings(layers, S, L);
  relieving(layers, S, L);
}

function subterranean({ chambers }, S, L) {
  const { min, max } = L.sub;
  box(chambers, min, max, { k: 1.2 });
  // Rough, unfinished floor and the pit near the south-east corner.
  const rng = createRng(11);
  for (let i = 0; i < 28; i++) {
    const x = min.x + rng() * (max.x - min.x);
    const z = min.z + rng() * (max.z - min.z);
    const x2 = Math.min(max.x, Math.max(min.x, x + (rng() - 0.5) * 3));
    const z2 = Math.min(max.z, Math.max(min.z, z + (rng() - 0.5) * 3));
    chambers.seg(V(x, min.y, z), V(x2, min.y, z2), { fine: true, k: 0.4 });
  }
  const p = S.subterranean;
  const pitMin = V(max.x - p.pitSide - 0.8, min.y - p.pitDepth, max.z - p.pitSide - 0.8);
  box(chambers, pitMin, V(pitMin.x + p.pitSide, min.y, pitMin.z + p.pitSide), { k: 1, fine: true });
}

function grandGallery({ chambers, passages }, S, L) {
  const g = S.gallery;
  // Published gallery heights are vertical; the profile is drawn square to the slope, so scale by cos(angle).
  const vertical = Math.cos((g.angle * Math.PI) / 180);
  const profile = corbelProfile({
    floorWidth: g.floorWidth,
    topWidth: g.topWidth,
    height: g.height * vertical,
    start: g.corbelStart * vertical,
    courses: g.corbels,
  });
  // The gallery ends at the face of the Great Step.
  tube(chambers, L.galleryFoot, L.stepFront, profile, { ring: 1.5, k: 1.15 });

  // Side ramps flanking the central floor, with the floor slots cut into each.
  const run = runFrame(L.galleryFoot, L.stepFront);
  const inner = (g.floorWidth - 2 * g.rampWidth) / 2;
  for (const side of [-1, 1]) {
    const edge = side * (g.floorWidth / 2);
    const ramp = [
      [edge, 0],
      [side * inner, 0],
      [side * inner, g.rampHeight],
      [edge, g.rampHeight],
    ];
    tube(passages, L.galleryFoot, L.stepFront, ramp, { ring: 20, k: 0.8 });
    for (let i = 0; i < g.slotsPerSide; i++) {
      const t = ((i + 0.5) * run.length) / g.slotsPerSide;
      const s0 = side * (inner + 0.05);
      const s1 = side * (g.floorWidth / 2 - 0.05);
      const half = g.slotSize / 2;
      passages.poly(
        [
          run.at(t - half, s0, g.rampHeight),
          run.at(t + half, s0, g.rampHeight),
          run.at(t + half, s1, g.rampHeight),
          run.at(t - half, s1, g.rampHeight),
        ],
        true,
        { fine: true, k: 0.9 },
      );
    }
  }

  // Great Step at the head of the gallery, then the low passage to the antechamber.
  const x = L.axisX;
  const stepStart = L.stepFront;
  box(
    passages,
    V(x - g.floorWidth / 2, L.kings.min.y - L.greatStepHeight, stepStart.z),
    V(x + g.floorWidth / 2, L.kings.min.y, stepStart.z + g.greatStepDepth),
    { k: 1.8 },
  );
  const lowStart = V(x, L.kings.min.y, stepStart.z + g.greatStepDepth);
  tube(chambers, lowStart, V(x, L.kings.min.y, L.anteStart), rect(1.05, 1.1), { ring: 1.1 });
}

function queens({ chambers }, S, L) {
  const q = S.queens;
  const { min, max } = L.queens;
  const floor = min.y;
  const base = [V(min.x, floor, min.z), V(max.x, floor, min.z), V(max.x, floor, max.z), V(min.x, floor, max.z)];
  const eaves = base.map((p) => V(p.x, max.y, p.z));
  chambers.poly(base, true, { k: 1.3 });
  chambers.poly(eaves, true, { k: 1.3 });
  base.forEach((p, i) => chambers.seg(p, eaves[i], { k: 1.3 }));

  // Gabled roof: ridge runs east-west.
  const ridgeW = V(min.x, floor + q.apexHeight, 0);
  const ridgeE = V(max.x, floor + q.apexHeight, 0);
  chambers.seg(ridgeW, ridgeE, { k: 1.6 });
  for (const [corner, ridge] of [
    [eaves[0], ridgeW],
    [eaves[3], ridgeW],
    [eaves[1], ridgeE],
    [eaves[2], ridgeE],
  ]) {
    chambers.seg(corner, ridge, { k: 1.3 });
  }
  wallCourses(chambers, min, max, { courseHeight: 0.55, blockLength: 1.2, seed: 3 });

  // Corbelled niche in the east wall.
  // Petrie: 1.57 m wide at the base, stepping in to 0.51 m at 3.96 m up, roof at 4.67 m.
  const hw = q.nicheWidth / 2;
  const tw = q.nicheTopWidth / 2;
  const half = [
    [hw, 0],
    [hw, 1.1],
    [hw * 0.82, 2.0],
    [hw * 0.58, 3.0],
    [tw, q.nicheNarrowAt],
    [tw, q.nicheHeight],
  ];
  const steps = [...half, ...[...half].reverse().map(([z, y]) => [-z, y])];
  chambers.poly(
    steps.map(([z, y]) => V(max.x, floor + y, z)),
    true,
    { k: 1.1 },
  );
  chambers.poly(
    steps.map(([z, y]) => V(max.x + q.nicheDepth, floor + y * 0.9, z * 0.35)),
    true,
    { fine: true, k: 0.7 },
  );
}

function antechamber({ chambers, passages }, S, L) {
  const a = S.antechamber;
  const lw = a.lowerWidth / 2;
  const uw = a.upperWidth / 2;
  const wainscot = 2.6; // granite wainscot top, 5 cubits
  const profile = [
    [-lw, 0],
    [lw, 0],
    [lw, wainscot],
    [uw, wainscot],
    [uw, a.height],
    [-uw, a.height],
    [-uw, wainscot],
    [-lw, wainscot],
  ];
  const from = V(L.axisX, L.kings.min.y, L.anteStart);
  const to = V(L.axisX, L.kings.min.y, L.anteEnd);
  tube(chambers, from, to, profile, { ring: 0.8, k: 1.2 });
  tube(chambers, to, V(L.axisX, L.kings.min.y, L.kings.min.z), rect(1.05, 1.1), { ring: 0.6 });

  // Portcullis grooves with the granite leaf in the first.
  const run = runFrame(from, to);
  for (let i = 0; i < a.grooves; i++) {
    const t = 0.55 + i * 0.5;
    passages.poly(
      profile.map(([s, u]) => run.at(t, s * 1.15, u)),
      true,
      { k: 1.6 },
    );
  }
  const leaf = [
    [-lw, 0.2],
    [lw, 0.2],
    [lw, 2.4],
    [-lw, 2.4],
  ];
  passages.poly(
    leaf.map(([s, u]) => run.at(0.55, s, u)),
    true,
    { k: 2 },
  );
  passages.poly(
    leaf.map(([s, u]) => run.at(0.55 + a.portcullisThickness, s, u)),
    true,
    { fine: true, k: 1.4 },
  );
}

function kings({ chambers, passages }, S, L) {
  const k = S.kings;
  const { min, max } = L.kings;
  box(chambers, min, max, { k: 1.4 });
  wallCourses(chambers, min, max, { courseHeight: k.height / k.wallCourses, blockLength: 2.2, seed: 7, k: 0.6 });

  // Granite roof beams.
  for (let i = 1; i < k.roofBeams; i++) {
    const x = min.x + (i * (max.x - min.x)) / k.roofBeams;
    chambers.seg(V(x, max.y, min.z), V(x, max.y, max.z), { fine: true, k: 0.6 });
  }

  // Granite coffer in the west half, long axis north-south.
  const [length, width, h] = k.coffer.outer;
  const x0 = min.x + k.cofferWestOffset;
  const z0 = min.z + k.cofferNorthOffset;
  const cMin = V(x0, min.y, z0);
  const cMax = V(x0 + width, min.y + h, z0 + length);
  box(passages, cMin, cMax, { k: 2.2 });
  const w = k.coffer.wall;
  box(passages, V(cMin.x + w, min.y + w, cMin.z + w), V(cMax.x - w, cMax.y, cMax.z - w), { fine: true, k: 1.2 });
}

function relieving({ relieving: layer }, S, L) {
  const { min, max } = L.kings;
  L.relieving.forEach(({ floor, ceiling, pad }, i) => {
    const x0 = min.x - pad;
    const x1 = max.x + pad;
    box(layer, V(x0, floor, min.z), V(x1, ceiling, max.z), { k: 1.2 });
    if (i !== L.relieving.length - 1) return;
    // Campbell's Chamber has a gabled (pointed) roof.
    const apex = ceiling + S.relieving.gableRise;
    const mid = (min.z + max.z) / 2;
    layer.seg(V(x0, apex, mid), V(x1, apex, mid), { k: 1.5 });
    for (const x of [x0, x1]) {
      layer.seg(V(x, ceiling, min.z), V(x, apex, mid), { k: 1.2 });
      layer.seg(V(x, ceiling, max.z), V(x, apex, mid), { k: 1.2 });
    }
  });
}
