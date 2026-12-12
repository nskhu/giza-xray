import { Layer } from '../../geometry/Layer.js';
import { box, tube } from '../../geometry/builders.js';
import { V, centred } from '../../geometry/frames.js';
import { plateauGrid } from '../../geometry/ground.js';
import { computeTiers, computeUnderground } from './layout.js';
import { LAYERS } from './layers.js';
import { SURVEY } from './survey.js';

/** Size of the ground grid and the bedrock block under it, in metres: a drawing choice, not a survey figure. */
const GROUND = { radius: 170, cell: 17, depth: 50 };

function buildShell({ shell }, tiers) {
  for (const t of tiers) box(shell, V(-t.halfX, t.y0, -t.halfZ), V(t.halfX, t.y1, t.halfZ), { k: 1.2 });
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
  box(chambers, V(-c.length / 2, -depth, -c.width / 2), V(c.length / 2, -depth + c.height, c.width / 2), { k: 2.2 });
}

function buildEasternShafts({ shafts }, S, U) {
  const { depth, section, galleryLength, galleryHeight } = S.easternShafts;
  const gallery = centred(section, galleryHeight);
  for (const { x, z } of U.eastShafts) {
    const half = section / 2;
    box(shafts, V(x - half, -depth, z - half), V(x + half, 0, z + half), { k: 1.2 });
    const floor = V(x, -depth + galleryHeight / 2, z);
    tube(shafts, floor, V(x - galleryLength, floor.y, z), gallery, { ring: 5, k: 1 });
  }
}

function buildPois(S, tiers, U) {
  const top = tiers.at(-1);
  const d = S.centralShaft.depth;
  const east = S.easternShafts;
  // Put the label on the stone: the north face at this height belongs to the tier that contains it.
  const stepsY = top.y1 * 0.6;
  const faceAt = (y) => tiers.find((t) => t.y1 >= y) ?? top;
  return [
    {
      id: 'steps',
      name: 'The Six Steps',
      pos: V(0, stepsY, -faceAt(stepsY).halfZ),
      dist: 120,
      major: true,
      layer: 'shell',
    },
    {
      id: 'entrance',
      name: 'Entrance Stair',
      pos: V(0, -S.entrance.drop / 2, (U.stairTop.z + U.stairFoot.z) / 2),
      dist: 22,
      major: true,
      layer: 'passages',
    },
    {
      id: 'tunnel',
      name: 'Entrance Tunnel',
      pos: V(0, -S.entrance.drop, (U.stairFoot.z + U.tunnelEnd.z) / 2),
      dist: 18,
      layer: 'passages',
    },
    { id: 'shaft', name: 'Central Shaft', pos: V(0, -d / 2, 0), dist: 30, major: true, layer: 'passages' },
    {
      id: 'burial',
      name: 'Burial Chamber',
      pos: V(0, -d + S.burialChamber.height / 2, 0),
      dist: 6,
      major: true,
      layer: 'chambers',
    },
    { id: 'east-shafts', name: 'Eastern Shafts', pos: V(east.x, -east.depth / 2, 0), dist: 55, layer: 'shafts' },
    {
      id: 'galleries',
      name: 'Eastern Galleries',
      pos: V(east.x - east.galleryLength / 2, -east.depth, 0),
      dist: 32,
      layer: 'shafts',
    },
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
