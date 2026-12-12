import { LAYERS } from './layers.js';
import { Layer } from '../../geometry/Layer.js';
import { SURVEY } from './survey.js';
import { buildChambers } from './chambers.js';
import { buildDetails } from './details.js';
import { buildDiscoveries, buildWell } from './extras.js';
import { plateauGrid } from '../../geometry/ground.js';
import { computeLayout } from './layout.js';
import { buildPassages } from './passages.js';
import { buildPois } from './pois.js';
import { buildShafts } from './shafts.js';
import { buildShell } from './shell.js';

/** Size of the ground grid and the bedrock block under it, in metres: a drawing choice, not a survey figure. */
const GROUND = { radius: 190, cell: 19, depth: 50 };

/**
 * Assemble the Great Pyramid from its survey data.
 * @returns {import('../types.js').PyramidModel & { layout: ReturnType<typeof computeLayout> }}
 */
export function buildKhufu(survey = SURVEY) {
  const layers = LAYERS.map((def) => new Layer(def));
  const byId = Object.fromEntries(layers.map((l) => [l.id, l]));
  const layout = computeLayout(survey);

  buildShell(byId, survey);
  plateauGrid(byId.bedrock, GROUND);
  buildPassages(byId, survey, layout);
  buildChambers(byId, survey, layout);
  buildShafts(byId, survey, layout);
  buildDetails(byId, survey, layout);
  buildWell(byId, survey, layout);
  buildDiscoveries(byId, survey, layout);

  const materials = layers.flatMap((l) => l.build());
  return {
    layers,
    materials,
    pois: buildPois(survey, layout),
    layout,
    dispose: () => layers.forEach((l) => l.dispose()),
  };
}
