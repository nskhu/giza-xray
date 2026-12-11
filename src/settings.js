import { BLOOM, LAYERS, SLIDERS, STORAGE_KEY } from './config.js';

const clamp = (value, { min, max }) => Math.min(max, Math.max(min, value));

/** Browsers throw on merely touching localStorage when it is blocked, so read it defensively. */
const store = () => {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
};

const defaults = () => ({
  glow: BLOOM.strength,
  weight: 1,
  autoRotate: false,
  labels: true,
  layers: Object.fromEntries(LAYERS.map((l) => [l.id, true])),
});

/** Load persisted settings, falling back to defaults on any problem. */
export function loadSettings(storage = store()) {
  const base = defaults();
  try {
    const saved = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null');
    if (!saved || typeof saved !== 'object') return base;
    return {
      glow: Number.isFinite(saved.glow) ? clamp(saved.glow, SLIDERS.glow) : base.glow,
      weight: Number.isFinite(saved.weight) ? clamp(saved.weight, SLIDERS.weight) : base.weight,
      autoRotate: saved.autoRotate === true,
      labels: saved.labels !== false,
      layers: Object.fromEntries(
        LAYERS.map((l) => [l.id, saved.layers?.[l.id] === undefined ? true : saved.layers[l.id] === true]),
      ),
    };
  } catch {
    return base;
  }
}

export function saveSettings(settings, storage = store()) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* storage may be unavailable (private mode, quota); settings are optional */
  }
}
