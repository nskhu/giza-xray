import { buildBent } from './build.js';
import { LAYERS } from './layers.js';

/** The Bent Pyramid of Sneferu at Dahshur. @type {import('../types.js').PyramidModule} */
export const bent = Object.freeze({
  id: 'bent',
  name: 'Bent Pyramid',
  subtitle: 'X-ray cutaway / Sneferu / Dahshur',
  layers: LAYERS,
  home: Object.freeze({ target: [0, 30, 0], distance: 430, direction: [0.62, 0.32, -0.72] }),
  build: () => buildBent(),
});
