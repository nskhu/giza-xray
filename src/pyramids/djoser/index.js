import { buildDjoser } from './build.js';
import { LAYERS } from './layers.js';

/** The Step Pyramid of Djoser at Saqqara. @type {import('../types.js').PyramidModule} */
export const djoser = Object.freeze({
  id: 'djoser',
  name: 'Step Pyramid',
  subtitle: 'X-ray cutaway / Djoser / Saqqara',
  layers: LAYERS,
  home: Object.freeze({ target: [0, 8, 0], distance: 300, direction: [0.62, 0.32, -0.72] }),
  build: () => buildDjoser(),
});
