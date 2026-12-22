import { bent } from './bent/index.js';
import { sphinx } from './sphinx/index.js';
import { djoser } from './djoser/index.js';
import { khufu } from './khufu/index.js';
import { red } from './red/index.js';
import { serapeum } from './serapeum/index.js';
import { osireion } from './osireion/index.js';
import { meidum } from './meidum/index.js';

/** Every pyramid the viewer can show. The first one is the default. */
export const PYRAMIDS = Object.freeze([khufu, sphinx, bent, djoser, red, serapeum, osireion, meidum]);
export const DEFAULT_PYRAMID = PYRAMIDS[0];

/** @param {string} id */
export const getPyramid = (id) => PYRAMIDS.find((p) => p.id === id) ?? DEFAULT_PYRAMID;
