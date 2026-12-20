import { Layer } from '../../geometry/Layer.js';
import { sarcophagus } from '../../geometry/sarcophagus.js';
import { box, tube } from '../../geometry/builders.js';
import { evenLevels } from '../../geometry/courses.js';
import { V, centred, squareRing } from '../../geometry/frames.js';
import { plateauGrid } from '../../geometry/ground.js';
import { computePhases, computePlug, computeTiers, computeUnderground } from './layout.js';
import { LAYERS } from './layers.js';
import { SURVEY } from './survey.js';

/** Size of the ground grid and the bedrock block under it, in metres: a drawing choice, not a survey figure. */
const GROUND = { radius: 170, cell: 17, depth: 50 };

function buildShell({ shell }, tiers) {
  for (const t of tiers) box(shell, V(-t.halfX, t.y0, -t.halfZ), V(t.halfX, t.y1, t.halfZ), { k: 1.2 });
}

/** One course line per block height on every face of every step. */
function buildCourses({ courses }, tiers, courseHeight) {
  for (const t of tiers) {
    for (const y of evenLevels(t.y0, t.y1, courseHeight)) {
      courses.poly(squareRing(t.halfX, t.halfZ, y), true, { fine: true, k: 0.5 });
    }
  }
}

function buildPhases({ phases }, S) {
  for (const p of computePhases(S)) {
    box(phases, V(p.min.x, 0, p.min.z), V(p.max.x, p.height, p.max.z), { k: 1.1 });
  }
}

/** A circle in the horizontal plane, as a closed polyline. */
function circle(layer, centre, radius, opts, segments = 20) {
  const points = Array.from({ length: segments }, (_, i) => {
    const a = (i / segments) * Math.PI * 2;
    return V(centre.x + radius * Math.cos(a), centre.y, centre.z + radius * Math.sin(a));
  });
  layer.poly(points, true, opts);
}

function buildShaftAndEntrance({ passages, chambers }, S, U) {
  const { section, depth } = S.centralShaft;
  const half = section / 2;
  box(passages, V(-half, -depth, -half), V(half, 0, half), { k: 1.6 });

  const e = S.entrance;
  const profile = centred(e.tunnelWidth, e.tunnelHeight);
  const at = ({ y, z }) => V(0, y, z);
  tube(passages, at(U.stairTop), at(U.stairFoot), profile, { ring: 2, k: 1.4 });
  tube(passages, at(U.stairFoot), at(U.tunnelEnd), profile, { ring: 4, k: 1.4 });

  const c = S.burialChamber;
  const floor = -depth;
  const roof = floor + c.height;
  box(chambers, V(-c.length / 2, floor, -c.width / 2), V(c.length / 2, roof, c.width / 2), { k: 2.2 });

  // The vault is four granite courses: draw the three joints between them.
  for (let i = 1; i < c.courses; i++) {
    const y = floor + (c.height * i) / c.courses;
    chambers.poly(
      [
        V(-c.length / 2, y, -c.width / 2),
        V(c.length / 2, y, -c.width / 2),
        V(c.length / 2, y, c.width / 2),
        V(-c.length / 2, y, c.width / 2),
      ],
      true,
      { fine: true, k: 1.2 },
    );
  }

  // The ceiling hole, and the single block that closes it (its length follows from its mass).
  const plug = computePlug(S);
  const top = V(0, roof + plug.length, 0);
  circle(chambers, V(0, roof, 0), plug.radius, { k: 2.4 });
  circle(chambers, top, plug.radius, { fine: true, k: 1.6 });
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    chambers.seg(V(dx * plug.radius, roof, dz * plug.radius), V(dx * plug.radius, top.y, dz * plug.radius), {
      fine: true,
      k: 1.6,
    });
  }
}

// Lauer, La pyramide à degrés I, pp. 57–58, fig. 38. Only the east half of the passage lid survives in place.
function galleryFive(S, U) {
  const { depth, galleryLength } = S.easternShafts;
  const shaft = U.eastShafts[4];
  const end = V(shaft.x - galleryLength, -depth, shaft.z);
  return [
    {
      id: 'passage-coffer',
      name: 'Gallery V · Passage Sarcophagus',
      origin: end.clone().add(V(2.35, 0, 0.115)),
      spec: {
        length: 1.8,
        width: 0.765,
        height: 0.735,
        wall: 0.115,
        base: 0.12,
        lidHeight: 0.12,
        lidLength: 0.9,
        lidShift: 0.45,
        alongX: true,
      },
      note: 'An alabaster chest about 1.80 m long stood against the south side of Gallery V. Excavators found the eastern half of its lid still in place. The western part had broken away.',
    },
    {
      id: 'west-coffer',
      name: 'Gallery V · Western Sarcophagus',
      origin: end.clone().add(V(0.55, 0.12, 0)),
      spec: { length: 1.76, width: 0.75, height: 0.85, wall: 0.115, base: 0.12 },
      note: 'At the wider west end of Gallery V, this 1.76 m alabaster chest lay across the passage on a limestone base. Its lid was broken. Excavators recorded a wooden coffin inside.',
    },
  ];
}

function buildEasternShafts({ shafts, sarcophagi }, S, U) {
  const { depth, section, galleryLength, galleryHeight } = S.easternShafts;
  const gallery = centred(section, galleryHeight);
  for (const { x, z } of U.eastShafts) {
    const half = section / 2;
    box(shafts, V(x - half, -depth, z - half), V(x + half, 0, z + half), { k: 1.2 });
    const floor = V(x, -depth + galleryHeight / 2, z);
    const fifth = z === U.eastShafts[4].z;
    const end = V(x - galleryLength, floor.y, z);
    if (fifth) {
      const junction = end.clone().add(V(1.25, 0, 0));
      tube(shafts, floor, junction, gallery, { ring: 5 });
      tube(shafts, junction, end, centred(2.15, galleryHeight), { ring: 5 });
    } else tube(shafts, floor, end, gallery, { ring: 5, k: 1 });
  }
  for (const { origin, spec, id } of galleryFive(S, U)) {
    if (id === 'west-coffer')
      box(sarcophagi, origin.clone().add(V(-0.43, -0.12, -0.94)), origin.clone().add(V(0.43, 0, 0.94)), { k: 0.65 });
    sarcophagus(sarcophagi, origin, spec);
  }
}

function buildPois(S, tiers, U) {
  const ministry = 'https://egymonuments.gov.eg/monuments/the-step-pyramid-complex-of-djoser/';
  const plan = 'https://www.odysseyadventures.ca/articles/saqqara/saqqara_text02pyramid.html';
  const top = tiers.at(-1);
  const d = S.centralShaft.depth;
  const east = S.easternShafts;
  // Put the label on the stone: the north face at this height belongs to the tier that contains it.
  const stepsY = top.y1 * 0.6;
  const phase = computePhases(S).at(-1);
  const faceAt = (y) => tiers.find((t) => t.y1 >= y) ?? top;
  return [
    {
      id: 'steps',
      note: 'Six receding tiers give Djoser’s tomb its stepped outline. The builders enlarged an earlier four-tier design.',
      confidence: 'Documented stages, estimated setbacks',
      source: plan,
      name: 'The Six Steps',
      pos: V(0, stepsY, -faceAt(stepsY).halfZ),
      dist: 120,
      major: true,
      layer: 'shell',
    },
    {
      id: 'entrance',
      note: 'From the mortuary temple courtyard, an open staircase descends through a trench to the tunnel entrance about 10 m below ground.',
      confidence: 'Approximate depth and stair length',
      source: plan,
      name: 'Entrance Stair',
      pos: V(0, -S.entrance.drop / 2, (U.stairTop.z + U.stairFoot.z) / 2),
      dist: 22,
      major: true,
      layer: 'passages',
    },
    {
      id: 'tunnel',
      note: 'The narrow approach turns underground to meet an older sloping corridor. The model simplifies these turns into a direct route to the central shaft.',
      confidence: 'Schematic route',
      source: plan,
      name: 'Entrance Tunnel',
      pos: V(0, -S.entrance.drop, (U.stairFoot.z + U.tunnelEnd.z) / 2),
      dist: 18,
      layer: 'passages',
    },
    {
      id: 'phases',
      note: 'The builders expanded a low, flat-roofed tomb called a mastaba several times. The final pyramid encloses these earlier stages.',
      confidence: 'Reconstructed construction phases',
      source: ministry,
      name: 'Earlier Mastabas',
      pos: V(phase.min.x + (phase.max.x - phase.min.x) / 2, phase.height / 2, phase.min.z),
      dist: 70,
      layer: 'phases',
    },
    {
      id: 'shaft',
      note: 'A square opening about 7 m on each side descends 28 m through the rock. The granite burial vault sits at its foot.',
      confidence: 'Reported dimensions',
      source: 'https://egymonuments.gov.eg/en/news/a-virtual-tour-through-the-step-pyramid-complex-of-djoser',
      name: 'Central Shaft',
      pos: V(0, -d / 2, 0),
      dist: 30,
      major: true,
      layer: 'passages',
    },
    {
      id: 'burial',
      note: 'This pink granite vault is about 3 m long. A roof opening provided access to the chamber, and a heavy granite plug sealed it.',
      confidence: 'Approximate vault dimensions',
      source: plan,
      name: 'Burial Chamber',
      pos: V(0, -d + S.burialChamber.height / 2, 0),
      dist: 6,
      major: true,
      layer: 'chambers',
    },
    {
      id: 'east-shafts',
      note: 'Eleven shafts descend along the east side of the earlier tomb. Each reaches a gallery roughly 32 m underground.',
      confidence: 'Reported count, approximate depth',
      source: plan,
      name: 'Eastern Shafts',
      pos: V(east.x, -east.depth / 2, 0),
      dist: 55,
      layer: 'shafts',
    },
    {
      id: 'galleries',
      note: 'The galleries extend west beneath the early tomb. Excavators found thousands of stone vessels here. Some galleries intersect, although the model shows parallel runs.',
      confidence: 'Simplified gallery layout',
      source: plan,
      name: 'Eastern Galleries',
      pos: V(east.x - east.galleryLength / 2, -east.depth, 0),
      dist: 32,
      layer: 'shafts',
    },
    ...galleryFive(S, U).map(({ id, name, origin, spec, note }) => ({
      id,
      name,
      note,
      source: plan,
      layer: 'sarcophagi',
      pos: origin.clone().add(V(0, spec.height / 2, 0)),
      dist: 3.65,
      labelRange: 18,
      labelLift: 44,
      direction: V(0.65, 1, 0.8).normalize(),
      confidence: 'Recorded dimensions and orientation, estimated placement and lid thickness',
      citation: 'J.-P. Lauer, La pyramide à degrés I, pp. 57–58, fig. 38. Linked overview covers Gallery V.',
    })),
  ];
}

/**
 * Assemble the Step Pyramid of Djoser from its survey data.
 * @returns {import('../types.js').PyramidModel}
 */
export function buildDjoser(survey = SURVEY) {
  const layers = LAYERS.map((def) => new Layer(def));
  const byId = Object.fromEntries(layers.map((l) => [l.id, l]));
  const tiers = computeTiers(survey);
  const underground = computeUnderground(survey);

  buildShell(byId, tiers);
  buildCourses(byId, tiers, survey.pyramid.courseHeight);
  buildPhases(byId, survey);
  buildShaftAndEntrance(byId, survey, underground);
  buildEasternShafts(byId, survey, underground);
  plateauGrid(byId.bedrock, GROUND);

  return {
    layers,
    materials: layers.flatMap((l) => l.build()),
    pois: buildPois(survey, tiers, underground),
    dispose: () => layers.forEach((l) => l.dispose()),
  };
}
