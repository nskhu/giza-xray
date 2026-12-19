import { bent } from './bent/index.js';
import { sphinx } from './sphinx/index.js';
import { djoser } from './djoser/index.js';
import { khufu } from './khufu/index.js';

/** Every pyramid the viewer can show. The first one is the default. */
export const PYRAMIDS = Object.freeze([khufu, djoser, bent, sphinx]);
export const DEFAULT_PYRAMID = PYRAMIDS[0];

/** @param {string} id */
export const getPyramid = (id) => PYRAMIDS.find((p) => p.id === id) ?? DEFAULT_PYRAMID;
