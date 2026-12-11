// Central place for tunable constants so behaviour can be adjusted without
// touching the rendering or UI code.

/** Layer definitions: order here is the order shown in the panel. */
export const LAYERS = Object.freeze([
  { id: 'shell', name: 'Pyramid shell', color: '#7fb4ff' },
  { id: 'courses', name: 'Masonry courses', color: '#4d86c9' },
  { id: 'passages', name: 'Passages', color: '#ffc864' },
  { id: 'chambers', name: 'Chambers', color: '#4df0ff' },
  { id: 'relieving', name: 'Relieving chambers', color: '#b794ff' },
  { id: 'shafts', name: 'Air shafts', color: '#ff5fcf' },
  { id: 'details', name: 'Fittings and marks', color: '#ff6a4d' },
  { id: 'well', name: 'Well shaft', color: '#ff8a3d' },
  { id: 'discoveries', name: 'ScanPyramids detections', color: '#8cff9e' },
  { id: 'bedrock', name: 'Bedrock and grid', color: '#2fb7c4' },
]);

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
  maxDistance: 1400,
  autoRotateSpeed: 0.6,
  flightMs: 1700,
});

export const HOME_VIEW = Object.freeze({
  target: [0, 40, 0],
  distance: 520,
  direction: [0.62, 0.32, -0.72],
});

/** Ranges of the display sliders; stored values are clamped to these. */
export const SLIDERS = Object.freeze({
  glow: { min: 0, max: 2.5, step: 0.05 },
  weight: { min: 0.5, max: 2.5, step: 0.05 },
});

export const STORAGE_KEY = 'giza-xray:v1';
