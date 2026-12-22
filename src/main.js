import './styles/main.css';
import { Flight } from './camera/flight.js';
import { CAMERA } from './config.js';
import { DEFAULT_PYRAMID, getPyramid, PYRAMIDS } from './pyramids/index.js';
import { lodAt } from './render/lod.js';
import { createStage } from './render/stage.js';
import { parseRoute, routeUrl } from './route.js';
import { mountPyramid } from './session.js';
import { loadSettings, saveSettings } from './settings.js';
import { h } from './ui/dom.js';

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

/** The stage of the running viewer, kept so a fatal error can stop it. */
let activeStage = null;

function main() {
  const settings = loadSettings();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stage = (activeStage = createStage(document.getElementById('stage')));
  const flight = new Flight(stage.camera, stage.controls, { duration: CAMERA.flightMs, reducedMotion });
  stage.bloom.strength = settings.glow;

  // Every setting change is saved and triggers a redraw (the scene is only drawn when something changed).
  const persist = () => {
    saveSettings(settings);
    stage.invalidate();
  };

  const env = {
    stage,
    flight,
    settings,
    persist,
    reducedMotion,
    panelRoot: document.getElementById('panel'),
    labelsRoot: document.getElementById('labels'),
    onSwitch: switchTo,
  };
  let session = null;

  function show(pyramid, place) {
    session?.dispose();
    session = null; // nothing is mounted until the new pyramid is built, so a failure leaves no stale session
    session = mountPyramid(env, pyramid, { place });
  }

  function failSession(error) {
    session?.dispose();
    session = null;
    showFailure(error);
  }

  function switchTo(id) {
    const pyramid = getPyramid(id);
    if (pyramid === session.pyramid) return;
    history.replaceState(null, '', routeUrl(location.pathname, location.search, pyramid.id, '', DEFAULT_PYRAMID.id));
    try {
      show(pyramid, '');
    } catch (error) {
      failSession(error);
      return;
    }
    document.getElementById('pyramid-select')?.focus(); // the old select is gone; keep the keyboard where it was
  }

  // Deep links: ?pyramid=djoser picks the pyramid, and #kings opens the scene already at that place.
  const route = parseRoute(
    location.search,
    location.hash,
    PYRAMIDS.map((p) => p.id),
    DEFAULT_PYRAMID.id,
  );
  show(getPyramid(route.pyramid), route.place);

  addEventListener('hashchange', () => session?.followHash(parseRoute(location.search, location.hash, [], '').place));

  // Escape or Home returns to the overview, unless the key belongs to a focused control.
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' && e.key !== 'Home') return;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (e.target instanceof Element && e.target.closest('input, select, textarea')) return;
    session?.goto(null);
  });

  const distanceEl = document.getElementById('distance');
  // What the last frame was drawn for: while none of it changes, an idle page does no work and no DOM writes.
  let drawn = { session: null, distance: NaN, weight: NaN, glow: NaN };
  let aspect = stage.camera.aspect;
  stage.start(
    (now) => {
      try {
        if (aspect !== stage.camera.aspect) {
          aspect = stage.camera.aspect;
          session?.resize();
        }
        flight.update(now);
        const distance = stage.distance;
        const { weight, glow } = settings;
        if (drawn.session === session && drawn.distance === distance && drawn.weight === weight && drawn.glow === glow)
          return;
        drawn = { session, distance, weight, glow };
        const lod = lodAt(distance * (session?.pyramid.detailScale ?? 1));
        session?.applyLod(lod);
        stage.bloom.strength = glow * lod.glow;
        distanceEl.textContent = distance < 10 ? distance.toFixed(1) : String(Math.round(distance));
        stage.invalidate(); // the camera moves after this runs, so the new detail level must be drawn
      } catch (error) {
        failSession(error);
      }
    },
    // Runs after the camera has moved this frame so labels never lag the scene.
    () => session?.updateLabels(),
  );
}

/** Replace the viewer with the fallback screen after an unexpected error. */
function showFailure(error) {
  console.error(error);
  activeStage?.dispose(); // stop the frame loop and release the GPU
  activeStage = null;
  document.getElementById('stage')?.replaceChildren();
  document.getElementById('panel')?.replaceChildren();
  document.getElementById('labels')?.replaceChildren();
  showError('Something went wrong while building the model. Please reload the page.');
}

if (!webglAvailable()) {
  showError('This viewer needs WebGL 2, which is unavailable or disabled in this browser.');
} else {
  try {
    main();
  } catch (error) {
    showFailure(error);
  }
}
