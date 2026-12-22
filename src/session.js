import { Vector3 } from 'three';
import { CAMERA } from './config.js';

import { DEFAULT_PYRAMID, PYRAMIDS } from './pyramids/index.js';
import { routeUrl } from './route.js';
import { layerVisibility } from './settings.js';
import { createLabels } from './ui/labels.js';
import { createPanel } from './ui/panel.js';

/** Tell the page, and screen-reader users, which pyramid is now shown. */
function announce(pyramid) {
  document.title = `${pyramid.name} X-Ray`;
  document
    .getElementById('stage')
    ?.setAttribute(
      'aria-label',
      `Interactive 3D X-ray model of the ${pyramid.name}. Use the controls panel to explore.`,
    );
  const status = document.getElementById('status');
  if (status) status.textContent = `Showing the ${pyramid.name}`;
}

/**
 * One pyramid on the shared stage: builds its model, labels and panel, and takes every one of them away again
 * on `dispose`, so switching pyramids leaves nothing of the old one behind.
 *
 * @param {{
 *   stage: ReturnType<typeof import('./render/stage.js').createStage>,
 *   flight: import('./camera/flight.js').Flight,
 *   settings: ReturnType<typeof import('./settings.js').loadSettings>,
 *   persist: () => void,
 *   reducedMotion: boolean,
 *   panelRoot: HTMLElement,
 *   labelsRoot: HTMLElement,
 *   onSwitch: (id: string) => void,
 * }} env what the viewer provides
 * @param {import('./pyramids/types.js').PyramidModule} pyramid
 * @param {{ place?: string }} [start] place to open straight away (a deep link)
 */
export function mountPyramid(env, pyramid, { place = '' } = {}) {
  const { stage, flight, settings, persist, reducedMotion, panelRoot, labelsRoot, onSwitch } = env;
  const model = pyramid.build();
  const explorer = pyramid.createExplorer?.(model, stage);
  const phases = pyramid.phaseIds ?? [];
  // Historical states belong to the URL. Only independent layer toggles are preferences.
  const layers = pyramid.layers.filter((layer) => !phases.includes(layer.id));
  const preferences = layerVisibility(settings, { id: pyramid.id, layers });
  const visible = { ...preferences };
  const requested = new URLSearchParams(location.search).get('phase');
  const defaultPhase = pyramid.layers.find((layer) => phases.includes(layer.id) && layer.defaultOn !== false);
  let phase = phases.includes(requested) ? requested : defaultPhase?.id;
  for (const id of phases) visible[id] = id === phase;

  for (const layer of model.layers) {
    layer.group.visible = visible[layer.id] !== false;
    stage.scene.add(layer.group);
  }
  stage.registerLineMaterials(model.materials);

  const overviewDistance = () => pyramid.home.distance * Math.max(1, 1.28 / stage.camera.aspect);
  const home = {
    target: new Vector3(...pyramid.home.target),
    distance: overviewDistance(),
    direction: new Vector3(...pyramid.home.direction).normalize(),
  };
  const places = new Map(model.pois.map((p) => [p.id, p]));
  let currentPlace = null;
  let currentLod;

  announce(pyramid);
  // Reduced motion overrides the saved preference for this visit without overwriting it.
  const autoRotate = settings.autoRotate && !reducedMotion;
  stage.controls.autoRotate = autoRotate;
  stage.camera.position.copy(home.target).addScaledVector(home.direction, home.distance);
  stage.controls.target.copy(home.target);
  // Zoom-out limit follows the model's size, so a small pyramid cannot be lost in the distance.
  stage.controls.maxDistance = home.distance * CAMERA.zoomOut;
  stage.invalidate();

  function updateRoute() {
    history.replaceState(
      null,
      '',
      routeUrl(location.pathname, location.search, pyramid.id, currentPlace ?? '', DEFAULT_PYRAMID.id, phase),
    );
  }

  // Hiding an inspected feature dismisses its card without moving the camera.
  function clearHiddenPlace(layerId) {
    if (places.get(currentPlace)?.layer !== layerId) return false;
    currentPlace = null;
    panel.setCurrent(null);
    flight.cancel();
    if (currentLod) explorer?.applyLod(currentLod, settings.weight);
    return true;
  }

  function selectPhase(id) {
    if (!phases.includes(id) || id === phase) return;
    const previous = phase;
    phase = id;
    for (const layer of model.layers) {
      if (phases.includes(layer.id)) layer.group.visible = visible[layer.id] = layer.id === phase;
    }
    clearHiddenPlace(previous);
    updateRoute();
    stage.invalidate();
  }

  function goto(id, { instant = false } = {}) {
    const target = id ? places.get(id) : null;
    if (id && !target) return;
    currentPlace = id;
    if (target) {
      panel.reveal(target);
      const scale = Math.max(1, 0.95 / stage.camera.aspect);
      flight.to(target.pos, target.dist * scale, target.direction, { instant });
    } else flight.to(home.target, home.distance, home.direction, { instant });
    if (currentLod) explorer?.applyLod(currentLod, settings.weight, target);
    stage.invalidate();
    panel.setCurrent(id);
    updateRoute();
  }

  const labels = createLabels(
    labelsRoot,
    model.pois,
    goto,
    (id, poi) => visible[id] !== false && (!explorer || explorer.includes(poi.pos)),
  );
  labels.setVisible(settings.labels);

  // A label can slide under the cursor during zoom. Keep delivering wheel input to OrbitControls.
  function zoomOverLabel(event) {
    const canvas = stage.controls.domElement;
    if (!canvas.dispatchEvent(new WheelEvent('wheel', event))) event.preventDefault();
  }
  labelsRoot.addEventListener('wheel', zoomOverLabel, { passive: false });

  const panel = createPanel(panelRoot, {
    pyramid,
    pyramids: PYRAMIDS,
    layers,
    pois: model.pois,
    settings: { ...settings, autoRotate, layers: visible },
    explorer,
    on: {
      pyramid: onSwitch,
      phase: selectPhase,
      layer(id, on) {
        preferences[id] = visible[id] = on;
        model.layers.find((l) => l.id === id).group.visible = on;
        if (!on && clearHiddenPlace(id)) updateRoute();
        persist();
      },
      goto,
      glow(value) {
        settings.glow = value;
        persist();
      },
      weight(value) {
        settings.weight = value;
        persist();
      },
      autoRotate(on) {
        settings.autoRotate = on;
        stage.controls.autoRotate = on;
        persist();
      },
      labels(on) {
        settings.labels = on;
        labels.setVisible(on);
        persist();
      },
    },
  });

  if (places.has(place)) goto(place, { instant: true });
  else {
    panel.setCurrent(null);
    // A place that belongs to another pyramid: drop it from the address instead of leaving a dead link.
    if (place || requested) updateRoute();
  }

  return {
    pyramid,
    goto,
    resize() {
      // Reframe an untouched overview, preserving manual zoom, orbit and inspection views.
      const atHome = !currentPlace && !flight.active && Math.abs(stage.distance - home.distance) < 0.001;
      home.distance = overviewDistance();
      stage.controls.maxDistance = home.distance * CAMERA.zoomOut;
      if (atHome) {
        const offset = stage.camera.position.sub(stage.controls.target);
        offset.setLength(home.distance).add(stage.controls.target);
      }
    },
    /** Follow the URL hash when it changes (an edit in the address bar or a pasted link). */
    followHash(id) {
      if (id !== (currentPlace ?? '') && (places.has(id) || id === '')) goto(id || null);
    },
    /** Set each layer's line opacity from the current camera distance. */
    applyLod(lod) {
      currentLod = lod;
      if (explorer) explorer.applyLod(lod, settings.weight, places.get(currentPlace));
      else for (const layer of model.layers) layer.applyLod(lod, settings.weight);
    },
    updateLabels() {
      labels.update(stage.camera, stage.size.width, stage.size.height, stage.controls.target);
    },
    dispose() {
      flight.cancel();
      explorer?.clear();
      for (const layer of model.layers) stage.scene.remove(layer.group);
      stage.unregisterLineMaterials(model.materials);
      labelsRoot.removeEventListener('wheel', zoomOverLabel);
      labels.destroy();
      panel.destroy();
      model.dispose();
    },
  };
}
