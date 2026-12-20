import { buildSerapeum, LAYERS } from './build.js';
import { createExplorer } from './explore.js';

export const serapeum = Object.freeze({
  id: 'serapeum',
  name: 'Serapeum of Saqqara',
  subtitle: 'X-ray cutaway / Apis bull burials / Saqqara',
  layers: LAYERS,
  home: { target: [0, -8, 0], distance: 266, direction: [0.19, 1, 0.7] },
  build: buildSerapeum,
  createExplorer,
});
