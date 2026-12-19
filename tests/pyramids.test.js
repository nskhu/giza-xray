import { CAMERA } from '../src/config.js';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_PYRAMID, getPyramid, PYRAMIDS } from '../src/pyramids/index.js';
import { parseRoute, routeUrl } from '../src/route.js';
import { layerVisibility, loadSettings, saveSettings } from '../src/settings.js';

const ids = PYRAMIDS.map((p) => p.id);
const memoryStorage = (initial) => {
  let value = initial ?? null;
  return { getItem: () => value, setItem: (_key, v) => void (value = v) };
};

describe('pyramid registry', () => {
  it('lists each pyramid once and defaults to Khufu', () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect(DEFAULT_PYRAMID.id).toBe('khufu');
    expect(getPyramid('nonsense')).toBe(DEFAULT_PYRAMID);
  });
});

describe.each(PYRAMIDS.map((p) => [p.id, p]))('pyramid module: %s', (_id, pyramid) => {
  it('describes itself', () => {
    expect(pyramid.name).toBeTruthy();
    expect(pyramid.subtitle).toBeTruthy();
    expect(new Set(pyramid.layers.map((l) => l.id)).size).toBe(pyramid.layers.length);
    expect(pyramid.home.distance).toBeGreaterThan(0);
    expect(pyramid.home.target).toHaveLength(3);
    expect(pyramid.home.direction).toHaveLength(3);
  });

  it('starts the camera above ground and keeps every place within the zoom limit', () => {
    const { target, direction, distance } = pyramid.home;
    const camera = target.map((v, i) => v + direction[i] * distance);
    expect(camera.every(Number.isFinite)).toBe(true);
    expect(camera[1]).toBeGreaterThan(0);
    const model = pyramid.build();
    for (const poi of model.pois) expect(poi.dist).toBeLessThanOrEqual(distance * CAMERA.zoomOut);
    model.dispose();
  });

  it('draws only finite, non-degenerate geometry', () => {
    const model = pyramid.build();
    let segments = 0;
    for (const layer of model.layers) {
      for (const { lines } of layer.parts) {
        const pos = lines.geometry.attributes.instanceStart?.data.array ?? lines.geometry.attributes.position?.array;
        expect(pos.every(Number.isFinite)).toBe(true);
        for (let i = 0; i < pos.length; i += 6) {
          expect(Math.hypot(pos[i + 3] - pos[i], pos[i + 4] - pos[i + 1], pos[i + 5] - pos[i + 2])).toBeGreaterThan(0);
        }
        segments += pos.length / 6;
      }
    }
    expect(segments).toBeGreaterThan(0);
    model.dispose();
  });

  it('builds a model with the shape the viewer expects', () => {
    const model = pyramid.build();
    expect(model.layers.map((l) => l.id)).toEqual(pyramid.layers.map((l) => l.id));
    expect(model.materials.length).toBeGreaterThan(0);
    expect(typeof model.dispose).toBe('function');
    model.dispose();
  });

  it('has unique places, each on one of its own layers', () => {
    const model = pyramid.build();
    const layerIds = new Set(pyramid.layers.map((l) => l.id));
    expect(new Set(model.pois.map((p) => p.id)).size).toBe(model.pois.length);
    for (const poi of model.pois) {
      expect(layerIds.has(poi.layer), poi.id).toBe(true);
      expect([poi.pos.x, poi.pos.y, poi.pos.z].every(Number.isFinite), poi.id).toBe(true);
      expect(poi.dist).toBeGreaterThan(0);
      expect(poi.note, poi.id).toBeTruthy();
      expect(poi.confidence, poi.id).toBeTruthy();
      expect(new URL(poi.source).protocol, poi.id).toBe('https:');
    }
    model.dispose();
  });

  it('releases its geometry and materials on dispose, and can be disposed twice', () => {
    const model = pyramid.build();
    const spies = [];
    for (const layer of model.layers) {
      layer.group.traverse((o) => {
        if (o.geometry) spies.push(vi.spyOn(o.geometry, 'dispose'));
        if (o.material) spies.push(vi.spyOn(o.material, 'dispose'));
      });
    }
    expect(spies.length).toBeGreaterThan(0);
    model.dispose();
    for (const spy of spies) expect(spy).toHaveBeenCalled();
    expect(() => model.dispose()).not.toThrow();
  });

  it('builds the same places every time', () => {
    const a = pyramid.build();
    const b = pyramid.build();
    expect(b.pois.map((p) => p.id)).toEqual(a.pois.map((p) => p.id));
    a.dispose();
    b.dispose();
  });
});

describe('routing', () => {
  it('reads the pyramid and the place from the URL', () => {
    expect(parseRoute('', '#kings', ids, 'khufu')).toEqual({ pyramid: 'khufu', place: 'kings' });
    expect(parseRoute('?pyramid=khufu', '', ids, 'khufu').pyramid).toBe('khufu');
  });

  it('falls back to the default for unknown pyramids and malformed hashes', () => {
    expect(parseRoute('?pyramid=nonsense', '', ids, 'khufu').pyramid).toBe('khufu');
    expect(parseRoute('', '#%E0%A4%A', ids, 'khufu').place).toBe('');
  });

  it('keeps clean links for the default pyramid and adds the parameter for the others', () => {
    expect(routeUrl('/x/', '?pyramid=djoser', 'khufu', 'kings', 'khufu')).toBe('/x/#kings');
    expect(routeUrl('/x/', '', 'djoser', 'burial', 'khufu')).toBe('/x/?pyramid=djoser#burial');
    expect(routeUrl('/x/', '?a=1', 'djoser', '', 'khufu')).toBe('/x/?a=1&pyramid=djoser');
    expect(routeUrl('/x/', '', 'khufu', '', 'khufu')).toBe('/x/');
  });
});

describe('per-pyramid settings', () => {
  const one = { id: 'one', layers: [{ id: 'a' }, { id: 'b' }] };
  const two = { id: 'two', layers: [{ id: 'a' }, { id: 'c' }] };

  it('keeps the layer toggles of each pyramid apart', () => {
    const storage = memoryStorage();
    const s = loadSettings(storage);
    layerVisibility(s, one).a = false;
    expect(layerVisibility(s, two).a).toBe(true);
    saveSettings(s, storage);
    const again = loadSettings(storage);
    expect(layerVisibility(again, one)).toEqual({ a: false, b: true });
    expect(layerVisibility(again, two)).toEqual({ a: true, c: true });
  });

  it('reads the older flat layer map as the Khufu toggles', () => {
    const old = memoryStorage(JSON.stringify({ glow: 1, layers: { shafts: false, shell: true } }));
    const s = loadSettings(old);
    expect(layerVisibility(s, { id: 'khufu', layers: [{ id: 'shafts' }, { id: 'shell' }] })).toEqual({
      shafts: false,
      shell: true,
    });
  });

  it('ignores layer entries that are not toggles, and cannot be used to pollute objects', () => {
    const raw = JSON.stringify({
      layers: { khufu: { shafts: false, junk: 'yes', n: 1 }, djoser: 5, __proto__: { polluted: true } },
    });
    const s = loadSettings(memoryStorage(raw));
    expect(layerVisibility(s, { id: 'khufu', layers: [{ id: 'shafts' }, { id: 'shell' }] })).toEqual({
      shafts: false,
      shell: true,
    });
    expect(layerVisibility(s, { id: 'djoser', layers: [{ id: 'shell' }] })).toEqual({ shell: true });
    expect({}.polluted).toBeUndefined();
  });
});
