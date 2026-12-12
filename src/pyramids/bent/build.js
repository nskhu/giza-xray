import { Layer } from '../../geometry/Layer.js';
import { box, corbelledRoom, tube } from '../../geometry/builders.js';
import { evenLevels } from '../../geometry/courses.js';
import { faceColor, translucentFaces } from '../../geometry/faces.js';
import { V, rect, squareRing } from '../../geometry/frames.js';
import { plateauGrid } from '../../geometry/ground.js';
import { LAYERS } from './layers.js';
import { computeConnecting, computeNorth, computeProfile, computeSatellite, computeWest } from './layout.js';
import { SURVEY } from './survey.js';

/** Size of the ground grid and the bedrock block under it, in metres: a drawing choice, not a survey figure. */
const GROUND = { radius: 270, cell: 27, depth: 60 };

const at = (p) => V(p.x, p.y, p.z);

/** Outer form: the base, the two slopes and the bend between them, faint faces and casing courses. */
function buildShell({ shell, courses }, S) {
  const P = computeProfile(S);
  const ring = (half, y) => squareRing(half, half, y);
  const base = ring(P.half, 0);
  const bend = ring(P.halfBend, P.bendHeight);
  const apex = V(0, P.height, 0);

  shell.poly(base, true, { k: 0.9 });
  shell.poly(bend, true, { k: 1.2 }); // the bend itself
  base.forEach((c, i) => {
    shell.seg(c, bend[i], { k: 1.3 });
    shell.seg(bend[i], apex, { k: 1.3 });
  });

  const [foot, middle, top] = [faceColor(0), faceColor(P.bendHeight / P.height), faceColor(1)];
  translucentFaces(
    shell,
    base.flatMap((a, i) => {
      const j = (i + 1) % 4;
      return [
        [
          { p: a, c: foot },
          { p: base[j], c: foot },
          { p: bend[i], c: middle },
        ],
        [
          { p: base[j], c: foot },
          { p: bend[j], c: middle },
          { p: bend[i], c: middle },
        ],
        [
          { p: bend[i], c: middle },
          { p: bend[j], c: middle },
          { p: apex, c: top },
        ],
      ];
    }),
  );

  const levels = [
    ...evenLevels(0, P.bendHeight, S.pyramid.courseHeight),
    ...evenLevels(P.bendHeight, P.height, S.pyramid.courseHeight),
  ];
  // Every fifth course shows in the overview, the rest only close up, as on the Great Pyramid.
  levels.forEach((y, i) => {
    const fifth = (i + 1) % 5 === 0;
    courses.poly(ring(P.halfAt(y), y), true, { fine: !fifth, k: fifth ? 0.14 : 0.3 });
  });
}

/** The north entrance, its descending passage, the level part, the vestibule and the lower chamber. */
function buildNorth({ passages, chambers }, S) {
  const N = computeNorth(S);
  const profile = rect(S.northSystem.passage.width, S.northSystem.passage.height);
  const run = (a, b, ring) => tube(passages, at(a), at(b), profile, { ring, k: 1.3 });
  run(N.entrance, N.bend, 2);
  run(N.bend, N.levelStart, 4);
  run(N.levelStart, N.levelEnd, 3);

  const v = S.northSystem.vestibule;
  box(
    chambers,
    V(-v.width / 2, N.vestibule.floor, N.vestibule.zMin),
    V(v.width / 2, N.vestibule.floor + v.height, N.vestibule.zMax),
    {
      k: 1.6,
    },
  );
  const c = S.lowerChamber;
  corbelledRoom(chambers, {
    x: N.chamber.x,
    z: N.chamber.z,
    floor: N.chamber.floor,
    ew: c.ew,
    ns: c.ns,
    height: c.peak,
    courses: c.courses,
    top: c.top,
    k: 2,
  });
}

/** The west entrance and passage, the gallery with its portcullis blocks, the upper chamber and the link down. */
function buildWest({ passages, chambers, fittings }, S) {
  const W = computeWest(S);
  const w = S.westSystem;
  const profile = rect(w.passage.width, w.passage.height);
  const run = (a, b, ring) => tube(passages, at(a), at(b), profile, { ring, k: 1.3 });
  run(W.entrance, W.bend, 3);
  run(W.bend, W.foot, 4);
  run(W.foot, W.galleryEnd, 2);

  // The pit at the foot of the descent.
  box(
    passages,
    V(W.foot.x, W.foot.y - w.pit.depth, -w.passage.width / 2),
    V(W.foot.x + w.pit.length, W.foot.y, w.passage.width / 2),
    { k: 1 },
  );

  // Two portcullis slabs slide down ramps. The first came down and blocks the gallery; the second never did and
  // stays in its recess above the passage, held by a cedar beam.
  const { thickness, slab } = w.portcullis;
  const half = w.passage.width / 2;
  const floor = W.foot.y;
  const [outer, inner] = W.slabs;
  box(fittings, V(outer - thickness / 2, floor, -half), V(outer + thickness / 2, floor + w.passage.height, half), {
    k: 1.6,
  });
  box(
    fittings,
    V(inner - thickness / 2, floor + w.passage.height, -half),
    V(inner + thickness / 2, floor + w.passage.height + slab, half),
    { k: 1.6 },
  );
  fittings.seg(V(inner, floor, 0), V(inner, floor + w.passage.height, 0), { fine: true, k: 1.2 });

  const u = S.upperChamber;
  corbelledRoom(chambers, {
    x: W.upper.x,
    z: W.upper.z,
    floor: W.upper.floor,
    ew: u.ew,
    ns: u.ns,
    height: u.peak,
    courses: u.courses,
    top: u.top,
    k: 2,
  });

  const link = computeConnecting(S);
  tube(passages, at(link.from), at(link.to), rect(S.connecting.width, S.connecting.height), { ring: 1.5, k: 1.4 });
}

/** The small satellite pyramid: its base and edges. */
function buildSatellite({ satellite }, S) {
  const s = computeSatellite(S);
  const base = squareRing(s.half, s.half, 0).map((p) => p.add(V(s.x, 0, s.z)));
  const apex = V(s.x, s.height, s.z);
  satellite.poly(base, true, { k: 1 });
  for (const c of base) satellite.seg(c, apex, { k: 1.2 });
}

/** The places the panel and the labels offer, each on the geometry it names. */
function buildPois(S) {
  const P = computeProfile(S);
  const N = computeNorth(S);
  const W = computeWest(S);
  const L = computeConnecting(S);
  const sat = computeSatellite(S);
  const mid = (a, b) => V((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return [
    { id: 'bend', name: 'The Bend', pos: V(0, P.bendHeight, -P.halfBend), dist: 150, major: true, layer: 'shell' },
    { id: 'north-entrance', name: 'North Entrance', pos: at(N.entrance), dist: 30, major: true, layer: 'passages' },
    { id: 'north-passage', name: 'North Passage', pos: mid(N.bend, N.levelStart), dist: 45, layer: 'passages' },
    {
      id: 'vestibule',
      name: 'Vestibule',
      pos: V(0, N.vestibule.floor + 5, (N.vestibule.zMin + N.vestibule.zMax) / 2),
      dist: 22,
      layer: 'chambers',
    },
    {
      id: 'lower-chamber',
      name: 'Lower Chamber',
      pos: V(N.chamber.x, N.chamber.floor + S.lowerChamber.peak / 3, N.chamber.z),
      dist: 30,
      major: true,
      layer: 'chambers',
    },
    { id: 'west-entrance', name: 'West Entrance', pos: at(W.entrance), dist: 32, major: true, layer: 'passages' },
    { id: 'west-passage', name: 'West Passage', pos: mid(W.bend, W.foot), dist: 50, layer: 'passages' },
    { id: 'portcullis', name: 'Portcullis Blocks', pos: V(W.slabs[0], W.foot.y + 0.5, 0), dist: 12, layer: 'fittings' },
    { id: 'connecting', name: 'Connecting Passage', pos: mid(L.from, L.to), dist: 12, layer: 'passages' },
    {
      id: 'upper-chamber',
      name: 'Upper Chamber',
      pos: V(W.upper.x, W.upper.floor + S.upperChamber.peak / 3, W.upper.z),
      dist: 32,
      major: true,
      layer: 'chambers',
    },
    {
      id: 'satellite',
      name: 'Satellite Pyramid',
      pos: V(sat.x, sat.height / 2, sat.z - sat.half / 2),
      dist: 90,
      major: true,
      layer: 'satellite',
    },
  ];
}

/**
 * Assemble the Bent Pyramid from its survey data.
 * @returns {import('../types.js').PyramidModel}
 */
export function buildBent(survey = SURVEY) {
  const layers = LAYERS.map((def) => new Layer(def));
  const byId = Object.fromEntries(layers.map((l) => [l.id, l]));

  buildShell(byId, survey);
  buildNorth(byId, survey);
  buildWest(byId, survey);
  buildSatellite(byId, survey);
  plateauGrid(byId.bedrock, GROUND);

  return {
    layers,
    materials: layers.flatMap((l) => l.build()),
    pois: buildPois(survey),
    dispose: () => layers.forEach((l) => l.dispose()),
  };
}
