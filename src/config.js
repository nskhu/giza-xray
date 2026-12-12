// Central place for tunable constants so behaviour can be adjusted without
// touching the rendering or UI code.

/** Fat-line widths in CSS pixels. */
export const LINE_WIDTH = Object.freeze({ main: 1.3, fine: 0.85 });

/** Distances (metres, camera to orbit target) that drive level of detail. */
export const LOD = Object.freeze({
  detailNear: 70, // fine lines fully visible below this
  detailFar: 300, // fine lines fully hidden above this
  glowFar: 520, // distance at which glow reaches its overview value
  glowFarFactor: 0.6, // glow multiplier in the overview, where many lines overlap
  mainFadeRange: 200, // distance over which the main lines dim towards the overview
  mainFadeAmount: 0.45, // how much dimmer they get at that distance
});

export const BLOOM = Object.freeze({ strength: 0.55, radius: 0.55, threshold: 0.08 });

export const CAMERA = Object.freeze({
  fov: 45,
  near: 0.05,
  far: 6000,
  minDistance: 0.4,
  /** How far out you can zoom, as a multiple of a pyramid's home distance. */
  zoomOut: 2.7,
  autoRotateSpeed: 0.6,
  flightMs: 1700,
});

/** Ranges of the display sliders; stored values are clamped to these. */
export const SLIDERS = Object.freeze({
  glow: { min: 0, max: 2.5, step: 0.05 },
  weight: { min: 0.5, max: 2.5, step: 0.05 },
});

export const STORAGE_KEY = 'giza-xray:v1';
