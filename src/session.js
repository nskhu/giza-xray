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
  const visible = layerVisibility(settings, pyramid);

  for (const layer of model.layers) {
    layer.group.visible = visible[layer.id] !== false;
    stage.scene.add(layer.group);
  }
  stage.registerLineMaterials(model.materials);

  const home = {
    target: new Vector3(...pyramid.home.target),
    distance: pyramid.home.distance,
    direction: new Vector3(...pyramid.home.direction).normalize(),
  };
  const places = new Map(model.pois.map((p) => [p.id, p]));
  let currentPlace = null;

  announce(pyramid);
  // Reduced motion overrides the saved preference for this visit without overwriting it.
  const autoRotate = settings.autoRotate && !reducedMotion;
  stage.controls.autoRotate = autoRotate;
  stage.camera.position.copy(home.target).addScaledVector(home.direction, home.distance);
  stage.controls.target.copy(home.target);
  // Zoom-out limit follows the model's size, so a small pyramid cannot be lost in the distance.
  stage.controls.maxDistance = pyramid.home.distance * CAMERA.zoomOut;
  stage.invalidate();

  function goto(id, { instant = false } = {}) {
    const target = id ? places.get(id) : null;
    if (id && !target) return;
    currentPlace = id;
    if (target) flight.to(target.pos, target.dist, undefined, { instant });
    else flight.to(home.target, home.distance, home.direction, { instant });
    panel.setCurrent(id);
    history.replaceState(
      null,
      '',
      routeUrl(location.pathname, location.search, pyramid.id, id ?? '', DEFAULT_PYRAMID.id),
    );
  }

  const labels = createLabels(labelsRoot, model.pois, goto, (id) => visible[id] !== false);
  labels.setVisible(settings.labels);

  const panel = createPanel(panelRoot, {
    pyramid,
    pyramids: PYRAMIDS,
    layers: pyramid.layers,
    pois: model.pois,
    settings: { ...settings, autoRotate, layers: visible },
    on: {
      pyramid: onSwitch,
      layer(id, on) {
        visible[id] = on;
        model.layers.find((l) => l.id === id).group.visible = on;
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
    if (place)
      history.replaceState(null, '', routeUrl(location.pathname, location.search, pyramid.id, '', DEFAULT_PYRAMID.id));
  }

  return {
    pyramid,
    goto,
    /** Follow the URL hash when it changes (an edit in the address bar or a pasted link). */
    followHash(id) {
      if (id !== (currentPlace ?? '') && (places.has(id) || id === '')) goto(id || null);
    },
    /** Set each layer's line opacity from the current camera distance. */
    applyLod(lod) {
      for (const layer of model.layers) layer.applyLod(lod, settings.weight);
    },
    updateLabels() {
      labels.update(stage.camera, stage.size.width, stage.size.height);
    },
    dispose() {
      flight.cancel();
      for (const layer of model.layers) stage.scene.remove(layer.group);
      stage.unregisterLineMaterials(model.materials);
      labels.destroy();
      panel.destroy();
      model.dispose();
    },
  };
}
