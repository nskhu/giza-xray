import { buildRed } from './build.js';
import { createExplorer } from './explore.js';
import { LAYERS } from './layers.js';

/** The Red Pyramid of Sneferu at Dahshur. @type {import('../types.js').PyramidModule} */
export const red = Object.freeze({
  id: 'red',
  name: 'Red Pyramid',
  subtitle: 'X-ray cutaway / Sneferu / Dahshur',
  layers: LAYERS,
  home: Object.freeze({ target: [0, 33, 0], distance: 410, direction: [0.56, 0.31, -0.77] }),
  build: () => buildRed(),
  createExplorer,
});
