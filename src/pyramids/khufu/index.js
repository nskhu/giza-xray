import { buildKhufu } from './build.js';
import { LAYERS } from './layers.js';

/** The Great Pyramid of Khufu at Giza: the main model, and the default one. @type {import('../types.js').PyramidModule} */
export const khufu = Object.freeze({
  id: 'khufu',
  name: 'Great Pyramid',
  subtitle: 'X-ray cutaway / Khufu / Giza',
  layers: LAYERS,
  home: Object.freeze({ target: [0, 40, 0], distance: 520, direction: [0.62, 0.32, -0.72] }),
  build: () => buildKhufu(),
});
