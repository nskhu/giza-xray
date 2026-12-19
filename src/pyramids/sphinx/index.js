import { Layer } from '../../geometry/Layer.js';
import { V } from '../../geometry/frames.js';
import { buildBody } from './body.js';
import { buildHead } from './head.js';
import { buildPassages } from './passages.js';
import { buildGeology } from './geology.js';
import { buildEnclosure } from './enclosure.js';
import { createExplorer } from './explore.js';

const layers = [
  ['shell', 'Lion body', '#83c6f5'],
  ['head', 'Head & headdress', '#84c6ef'],
  ['face', 'Facial relief', '#e7fcff'],
  ['passages', 'Rear passage', '#45ffed'],
  ['shafts', 'Openings & drillings', '#ff9f50'],
  ['fissures', 'Natural fractures', '#ff536a'],
  ['strata', 'Limestone beds', '#e7ae54', false],
  ['ancient', 'Early casing', '#ffdb99'],
  ['roman', 'Roman repairs', '#df976b', false],
  ['modern', 'Modern facing', '#ffe9c7'],
  ['stele', 'Dream Stela', '#ffd257'],
  ['enclosure', 'Quarry enclosure', '#6189b7', false],
  ['bedrock', 'Bedrock section', '#628fba'],
  ['water', 'Groundwater (2019)', '#3baff0', false],
  ['anomalies', 'Seismic target (uncertain)', '#ff80df', false],
  ['radar', 'Radar echoes (2001)', '#cb96ff', false],
].map(([id, name, color, defaultOn = true]) => ({ id, name, color, defaultOn }));

const study = 'https://artiraq.org/static/opencontext/giza-sphinx/full/Archaeology-of-an-Image.pdf#page=';
function landmarks() {
  const points = [];
  function add(
    id,
    name,
    layer,
    pos,
    dist,
    view,
    note,
    page,
    confidence = 'Survey dimensions, estimated contours',
    major = false,
  ) {
    points.push({
      id,
      name,
      layer,
      pos,
      dist,
      direction: V(...view).normalize(),
      major,
      note,
      confidence,
      source: study + page,
    });
  }
  add(
    'face',
    'Face',
    'face',
    V(14, 17, 0),
    13,
    [1, 0.07, 0.14],
    'Across the temples the face measures 4.45 m. The north eye is slightly higher and longer (1.56 m versus 1.50 m). The mouth spans 1.90 m.',
    231,
    undefined,
    true,
  );
  points[0].labelLift = 40;
  add(
    'nose',
    'Broken nose',
    'face',
    V(14.55, 16.74, 0),
    4.6,
    [1, 0.08, 0.4],
    'A rough break remains below the bridge. Lehner estimated the original nose at about 2.20 m high and 1.20 m across the base.',
    232,
    'Estimated original dimensions',
  );
  add(
    'nemes',
    'Nemes headdress',
    'head',
    V(10, 16.2, 0),
    21,
    [0.81, 0.32, 1],
    'The striped headdress spans 10.30 m. The mouth and the broken rear knot are 9.78 m apart. The remnant of the cobra reaches 20.22 m above the floor.',
    224,
  );
  add(
    'chest',
    'Chest',
    'shell',
    V(18.5, 6, 0),
    27,
    [1, 0.1, 0.6],
    'The chest spans 12.70 m. The carved core broadens at the elbows to 18.50 m.',
    224,
  );
  add(
    'paws',
    'Forepaws',
    'shell',
    V(30, 1.6, 0),
    30,
    [1, 0.7, 0.55],
    'The southern forepaw extends 0.26 m farther east. Across the front toes the paws measure 5.70 m south and 5.35 m north.',
    249,
    undefined,
    true,
  );
  add(
    'stela',
    'Dream Stela',
    'stele',
    V(20.6, 1.8, 0),
    7.8,
    [1, 0.08, 0.05],
    'Thutmose IV placed this 3.60 m granite stela between the forepaws. The inscription recounts a dream promising kingship. Lines indicate text registers.',
    372,
    'Measured height, estimated outline',
  );
  add(
    'tail',
    'Tail',
    'shell',
    V(-25, 1.5, 9.4),
    22,
    [-0.5, 0.32, 1],
    'The tail wraps toward the south hind leg. The south paw tip to the back of the tail measures 72.55 m. The original tip is uncertain.',
    223,
  );
  add(
    'quarry',
    'Quarry enclosure',
    'enclosure',
    V(-38.15, 2, 0),
    46,
    [-0.6, 1, 0.45],
    'The western rock face stands about 4.5 m high, just 2.60 m behind the rump. The south wall follows the causeway at 13°41′ to the statue axis.',
    193,
  );
  add(
    'boxes',
    'Masonry projections',
    'ancient',
    V(3, 1.65, 8.5),
    13,
    [0.2, 0.95, 1],
    'Four structures project from the flanks. The large south box measures 5.26 × 4 × 3.29 m. Inside, a 1.85 × 2.60 m opening reaches the bedrock floor.',
    314,
  );
  const repairs = [
    [
      'ancient',
      'Early casing',
      V(-21, 4, 8),
      [0, 0.3, 1],
      'Large limestone blocks support and cover the weathered core. Dating the earliest phase remains disputed.',
    ],
    [
      'roman',
      'Roman repairs',
      V(-21, 2, -9),
      [0, 0.3, -1],
      'Small brick-sized stones covered earlier repairs. Much of this facing was removed in the 1980s.',
    ],
    [
      'modern',
      'Modern facing',
      V(31, 2, 7.4),
      [0.6, 0.3, 1],
      'Successive campaigns replaced damaged masonry. Blocks show representative joints and scale.',
    ],
  ];
  for (const [layer, name, pos, view, note] of repairs) {
    add(layer, name, layer, pos, 22, view, note, 263, 'Schematic repair sample');
    points.at(-1).source = 'https://aeraweb.org/mapping-the-sphinx/';
  }
  return points;
}

function build() {
  const groups = layers.map((def) => new Layer(def));
  const byId = Object.fromEntries(groups.map((l) => [l.id, l]));
  // Parent the estimated tracks to their original category so both filters apply.
  const tracks = ['passages', 'shafts', 'fissures'].map((id) => {
    const parent = byId[id];
    const track = new Layer({ id: id + '-track', name: parent.name, color: parent.color });
    parent.track = track;
    parent.group.add(track.group);
    return track;
  });
  buildBody(byId);
  buildHead(byId);
  buildEnclosure(byId);
  const pois = [...landmarks(), ...buildPassages(byId), ...buildGeology(byId)];
  for (const poi of pois) poi.labelRange = Math.min(52, poi.dist * 3);
  return {
    layers: groups,
    pois,
    materials: [...groups, ...tracks].flatMap((l) => l.build()),
    dispose: () => groups.forEach((l) => l.dispose()),
  };
}
export const sphinx = Object.freeze({
  id: 'sphinx',
  name: 'Great Sphinx',
  subtitle: 'X-ray cutaway / Giza',
  layers,
  build,
  home: { target: [-3, 6, 0], direction: [0.71, 0.29, 1], distance: 85 },
  detailScale: 4,
  createExplorer,
});
