import { V } from '../../geometry/frames.js';
import { crownElevation, crownFront, crownRear } from './head.js';

const survey = 'https://artiraq.org/static/opencontext/giza-sphinx/full/Archaeology-of-an-Image.pdf';

// Surveyed sections have solid rims. Dashes connect them where the path is inferred.
function dashed(layer, a, b, brightness = 1) {
  const count = Math.ceil(a.distanceTo(b) / 0.48);
  for (let i = 0; i < count; i++) {
    layer.track.seg(a.clone().lerp(b, i / count), a.clone().lerp(b, (i + 0.55) / count), { k: brightness });
  }
}

function rim(layer, centre, width, depth = width) {
  const points = Array.from({ length: 24 }, (_, i) => {
    const angle = (i * Math.PI) / 12;
    return V(centre.x + (width / 2) * Math.cos(angle), centre.y, centre.z + (depth / 2) * Math.sin(angle));
  });
  layer.poly(points, true, { k: 1.25 });
  return points;
}

function sections(layer, rings, inferred = false) {
  for (let i = 1; i < rings.length; i++) {
    for (let j = 0; j < 24; j += 4) {
      const a = rings[i - 1][j];
      const b = rings[i][j];
      if (inferred) dashed(layer, a, b);
      else layer.seg(a, b);
    }
  }
}

// Hawass & Lehner, pp. 202, 208-210. Heights and widths in metres.
// [E] Centreline offsets at the north rump, with ~4 m of travel to the NE.
function rearCut(layer) {
  const entry = V(-34, 0, -4);
  const niche = V(-32.6, 4, -3);
  const pit = V(-31.2, -2.76 - 2.26, -6.85);
  sections(
    layer,
    [
      rim(layer, niche, 1, 0.9),
      rim(layer, V(niche.x, 4 - 1.8, niche.z), 1, 0.9),
      rim(layer, V(-32.9, 2.2, -3.25), 1.8, 1.1),
      rim(layer, entry, 1.3),
      rim(layer, V(-33.8, -0.64, -4.1), 1, 0.9),
      rim(layer, V(-31.6, -2.76, -6.55), 1.22),
      rim(layer, V(pit.x, -2.76, pit.z), 1.52),
      rim(layer, pit, 0.6),
    ],
    true,
  );
  return { entry, pit };
}

// Lehner pp. 187, 204, 216-217. [E] Crown dimensions are photographic estimates.
function openings(layer) {
  const crown = V((crownFront + crownRear) / 2, crownElevation, 0);
  const paw = V(19.34 + 2.8, 3.4, -5.1);
  const back = V(3, 12.23, 0);
  const below = (p, depth) => V(p.x, p.y - depth, p.z);
  sections(layer, [rim(layer, crown, 1.7, 1.55), rim(layer, below(crown, 1.75), 1.7, 1.55)], true);
  sections(layer, [rim(layer, paw, 1.3, 1.27), rim(layer, below(paw, 0.9), 1.3, 1.27)]);
  const crater = below(back, 1);
  sections(layer, [rim(layer, back, 3.1, 2), rim(layer, crater, 0.7, 0.6)], true);
  // Vyse's 27 feet are relative to the back before blasting.
  const end = below(back, 27 * 0.3048);
  dashed(layer, crater, end, 1.6);
  layer.seg(V(end.x - 0.14, end.y, 0), V(end.x + 0.14, end.y, 0));
  return { crown, paw, back };
}

function fractures(layer) {
  // [M] Offsets behind the head, Lehner pp. 203-204. [E] Trace and section profiles.
  const neck = 4.2;
  const waist = neck - 17.5;
  const roof = V(waist, 12.23, 0);
  sections(
    layer,
    [
      rim(layer, roof, 2.15, 2.6),
      rim(layer, V(waist - 0.2, 6.3, 0), 1.1, 1.8),
      rim(layer, V(waist, roof.y - 11.5, 0), 0.55, 0.95),
    ],
    true,
  );
  // A narrow joint continues across the enclosure floor below the accessible shaft.
  const trace = [V(-21, 0, -14), V(-16, 0, -6), V(waist, 0, 0), V(-9, 0, 7), V(-6, 0, 14)];
  for (let i = 1; i < trace.length; i++) dashed(layer, trace[i - 1], trace[i]);
  for (const side of [-1, 1]) {
    const flank = V(waist + side * 2.8, 8, side * 5);
    dashed(layer, V(waist, roof.y, side * 1.3), flank);
    dashed(layer, flank, trace[2 + side]);
  }
  for (const x of [neck - 0.45, neck - 0.45 - 9.4]) {
    const ridge = V(x, 11.9, 0);
    for (const side of [-1, 1]) {
      const edge = V(x + side * 0.55, 10.7, side * 3.9);
      dashed(layer, ridge, edge, 0.65);
      dashed(layer, edge, V(x, 3.5, side * 5.2), 0.65);
    }
  }
  return roof;
}

export function buildPassages({ passages, shafts, fissures }) {
  const { entry, pit } = rearCut(passages);
  const { crown, paw, back } = openings(shafts);
  const roof = fractures(fissures);
  return [
    {
      id: 'rear-passage',
      name: 'Rear passage',
      layer: passages.id,
      pos: entry,
      dist: 16,
      major: true,
      direction: V(-1, 0.23, -1).normalize(),
      note: 'A cut beside the tail rises behind the casing to a sealed niche 4 m above the floor. Its date and purpose remain uncertain.',
      source: survey + '#page=275',
      confidence: 'Measured sections, estimated route',
    },
    {
      id: 'rear-pit',
      name: 'Blind pit',
      layer: passages.id,
      pos: pit,
      dist: 9,
      direction: V(-0.8, 0.1, -1).normalize(),
      note: 'The northeast branch drops 2.26 m beyond a ledge at 2.76 m depth. The pit narrows to 0.60 m and ends in bedrock.',
      source: survey + '#page=280',
      confidence: 'Measured sections, derived depth',
    },
    {
      id: 'back-bore',
      name: 'Vyse bore',
      layer: shafts.id,
      pos: back,
      dist: 16,
      direction: V(-0.5, 0.47, 1).normalize(),
      note: 'In 1837 drill rods broke 27 ft (8.23 m) down. Attempts to free them left a 3.10 × 2 m crater. The dashed line shows the estimated bore axis.',
      source: survey + '#page=242',
      confidence: 'Historical record and survey',
    },
    {
      id: 'crown-opening',
      name: 'Crown opening',
      layer: shafts.id,
      pos: crown,
      dist: 7,
      direction: V(-0.5, 1, -0.7).normalize(),
      note: 'A 1925 photograph suggests a hole about 1.75 m deep and 1.50 to 1.60 m wide. Baraize covered it with a trapdoor in 1926.',
      source: survey + '#page=225',
      confidence: 'Photographic estimate',
    },
    {
      id: 'paw-opening',
      name: 'North paw opening',
      layer: shafts.id,
      pos: paw,
      dist: 6,
      direction: V(0.3, 1, -0.8).normalize(),
      note: 'This 1.30 × 1.27 m opening cuts through the facing into bedrock. It reaches 0.90 m deep. Its origin is uncertain.',
      source: survey + '#page=254',
      confidence: 'Measured, approximate placement',
    },
    {
      id: 'waist-fissure',
      name: 'Major fissure',
      layer: fissures.id,
      pos: roof,
      dist: 25,
      major: true,
      direction: V(-0.2, 0.35, 1).normalize(),
      note: 'A natural fracture opens over 2 m wide on the back. Below the 1926 roof, the shaft descends about 11.5 m to a narrow crack in bedrock.',
      source: survey + '#page=241',
      confidence: 'Measured depth, estimated trace',
    },
  ];
}
