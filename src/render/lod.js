import { LOD } from '../config.js';

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

/** Hermite smoothstep from 0 at `a` to 1 at `b`. */
export function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Level-of-detail factors for a given camera distance.
 * @param {number} distance camera to orbit target, metres
 */
export function lodAt(distance) {
  const near = 1 - smoothstep(LOD.detailNear, LOD.detailFar, distance);
  const far = smoothstep(0, LOD.mainFadeRange, distance);
  return {
    /** opacity of the fine (close-up) line buckets */
    fine: near,
    /** opacity of the main line buckets: slightly dimmer in the overview */
    main: 1 - LOD.mainFadeAmount * far,
    /** multiplier applied to the user's glow setting */
    glow: LOD.glowFarFactor + (1 - LOD.glowFarFactor) * (1 - smoothstep(0, LOD.glowFar, distance)),
  };
}
