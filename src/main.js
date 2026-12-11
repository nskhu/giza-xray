import { Vector3 } from 'three';
import './styles/main.css';
import { Flight } from './camera/flight.js';
import { CAMERA, HOME_VIEW, LAYERS } from './config.js';
import { buildPyramid } from './model/index.js';
import { lodAt } from './render/lod.js';
import { createStage } from './render/stage.js';
import { loadSettings, saveSettings } from './settings.js';
import { h } from './ui/dom.js';
import { createLabels } from './ui/labels.js';
import { createPanel } from './ui/panel.js';

/** Place id from the URL hash; a malformed escape sequence reads as "no place". */
function readHash() {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return '';
  }
}

function webglAvailable() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // release the probe context straight away
    return Boolean(gl);
  } catch {
    return false;
  }
}

/** Shown instead of the viewer when it cannot run: a screenshot, the reason and a link to the project. */
function showError(message) {
  document.body.append(
    h(
      'main',
      { class: 'fatal', role: 'alert' },
      h('img', {
        src: `${import.meta.env.BASE_URL}fallback.jpg`,
        alt: 'Screenshot of the X-ray model of the Great Pyramid',
        width: '1280',
        height: '720',
      }),
      h('p', {}, message),
      h('a', { href: 'https://github.com/nskhu/giza-xray' }, 'View the project on GitHub'),
    ),
  );
}

function main() {
  const settings = loadSettings();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Reduced motion overrides the saved preference for this visit without overwriting it.
  const autoRotate = settings.autoRotate && !reducedMotion;

  const stage = createStage(document.getElementById('stage'));
  const model = buildPyramid();
  for (const layer of model.layers) {
    layer.group.visible = settings.layers[layer.id] !== false;
    stage.scene.add(layer.group);
  }
  stage.registerLineMaterials(model.materials);

  const home = {
    target: new Vector3(...HOME_VIEW.target),
    distance: HOME_VIEW.distance,
    direction: new Vector3(...HOME_VIEW.direction).normalize(),
  };
  const places = new Map(model.pois.map((p) => [p.id, p]));

  const flight = new Flight(stage.camera, stage.controls, { duration: CAMERA.flightMs, reducedMotion });
  stage.controls.autoRotate = autoRotate;
  stage.bloom.strength = settings.glow;
  stage.camera.position.copy(home.target).addScaledVector(home.direction, home.distance);
  stage.controls.target.copy(home.target);

  // Every setting change is saved and triggers a redraw (the scene is only drawn when something changed).
  const persist = () => {
    saveSettings(settings);
    stage.invalidate();
  };
  let currentPlace = null;

  function goto(id, { instant = false } = {}) {
    const place = id ? places.get(id) : null;
    if (id && !place) return;
    currentPlace = id;
    if (place) flight.to(place.pos, place.dist, undefined, { instant });
    else flight.to(home.target, home.distance, home.direction, { instant });
    panel.setCurrent(id);
    history.replaceState(null, '', id ? `#${id}` : location.pathname + location.search);
  }

  const labels = createLabels(
    document.getElementById('labels'),
    model.pois,
    goto,
    (id) => settings.layers[id] !== false,
  );
  labels.setVisible(settings.labels);

  const panel = createPanel(document.getElementById('panel'), {
    layers: LAYERS,
    pois: model.pois,
    settings: { ...settings, autoRotate },
    on: {
      layer(id, visible) {
        settings.layers[id] = visible;
        model.layers.find((l) => l.id === id).group.visible = visible;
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

  // Deep link: #kings opens the scene already at the King's Chamber.
  const initial = readHash();
  if (places.has(initial)) goto(initial, { instant: true });
  else panel.setCurrent(null);

  addEventListener('hashchange', () => {
    const id = readHash();
    if (id !== (currentPlace ?? '') && (places.has(id) || id === '')) goto(id || null);
  });

  // Escape or Home returns to the overview, unless the key belongs to a focused control.
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' && e.key !== 'Home') return;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (e.target instanceof Element && e.target.closest('input, select, textarea')) return;
    goto(null);
  });

  const distanceEl = document.getElementById('distance');
  stage.start(
    (now) => {
      flight.update(now);
      const distance = stage.distance;
      const lod = lodAt(distance);
      for (const layer of model.layers) layer.applyLod(lod, settings.weight);
      stage.bloom.strength = settings.glow * lod.glow;
      distanceEl.textContent = distance < 10 ? distance.toFixed(1) : String(Math.round(distance));
    },
    // Runs after the camera has moved this frame so labels never lag the scene.
    () => labels.update(stage.camera, stage.size.width, stage.size.height),
  );
}

if (!webglAvailable()) {
  showError('This viewer needs WebGL 2, which is unavailable or disabled in this browser.');
} else {
  try {
    main();
  } catch (error) {
    console.error(error);
    document.getElementById('stage')?.replaceChildren();
    document.getElementById('panel')?.replaceChildren();
    showError('Something went wrong while building the model. Please reload the page.');
  }
}
