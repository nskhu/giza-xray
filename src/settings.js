import { BLOOM, SLIDERS, STORAGE_KEY } from './config.js';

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
  layers: {}, // per pyramid: { [pyramidId]: { [layerId]: visible } }
});

const booleans = (map) =>
  Object.fromEntries(Object.entries(map ?? {}).filter(([, value]) => typeof value === 'boolean'));

/** Layer toggles are stored per pyramid. The older flat map (layer id to boolean) belonged to Khufu. */
function readLayers(raw) {
  if (!raw || typeof raw !== 'object') return {};
  if (Object.values(raw).some((value) => typeof value === 'boolean')) return { khufu: booleans(raw) };
  return Object.fromEntries(
    Object.entries(raw)
      .filter(([, map]) => map && typeof map === 'object')
      .map(([id, map]) => [id, booleans(map)]),
  );
}

/**
 * The visibility of every layer of a pyramid: saved choices, everything else on. The returned map is the one
 * kept in the settings, so changing it changes what gets saved.
 * @param {{ layers: Record<string, Record<string, boolean>> }} settings
 * @param {{ id: string, layers: readonly { id: string }[] }} pyramid
 */
export function layerVisibility(settings, pyramid) {
  const saved = settings.layers[pyramid.id] ?? {};
  const visible = Object.fromEntries(pyramid.layers.map((l) => [l.id, saved[l.id] ?? l.defaultOn ?? true]));
  settings.layers[pyramid.id] = visible;
  return visible;
}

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
      layers: readLayers(saved.layers),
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
