import { LAYERS } from '../config.js';
import { Layer } from '../geometry/Layer.js';
import { SURVEY } from '../data/survey.js';
import { buildChambers } from './chambers.js';
import { buildDetails } from './details.js';
import { buildDiscoveries, buildWell } from './extras.js';
import { buildGround } from './ground.js';
import { computeLayout } from './layout.js';
import { buildPassages } from './passages.js';
import { buildPois } from './pois.js';
import { buildShafts } from './shafts.js';
import { buildShell } from './shell.js';

/**
 * Assemble the whole pyramid from the survey data.
 * @returns {{ layers: Layer[], materials: import('three/examples/jsm/lines/LineMaterial.js').LineMaterial[], pois: object[], layout: object, dispose: () => void }}
 */
export function buildPyramid(survey = SURVEY) {
  const layers = LAYERS.map((def) => new Layer(def));
  const byId = Object.fromEntries(layers.map((l) => [l.id, l]));
  const layout = computeLayout(survey);

  buildShell(byId, survey);
  buildGround(byId);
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
