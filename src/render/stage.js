import { Color, HalfFloatType, PerspectiveCamera, Scene, Vector2, WebGLRenderTarget, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { BLOOM, CAMERA } from '../config.js';

/**
 * Owns the renderer, camera, controls and post-processing chain.
 * Everything else talks to the GPU only through this object.
 */
export function createStage(container) {
  const renderer = new WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  container.append(renderer.domElement);

  const scene = new Scene();
  scene.background = new Color(0x03050a);

  const camera = new PerspectiveCamera(CAMERA.fov, 1, CAMERA.near, CAMERA.far);

  // Multisampled float target: smooth fat-line edges and HDR headroom for bloom.
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(1, 1), BLOOM.strength, BLOOM.radius, BLOOM.threshold);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, {
    enableDamping: true,
    dampingFactor: 0.07,
    zoomToCursor: true,
    minDistance: CAMERA.minDistance,
    autoRotateSpeed: CAMERA.autoRotateSpeed,
  });

  // The scene is drawn only when something changed, so an idle page costs no GPU time.
  let dirty = true;
  const invalidate = () => {
    dirty = true;
  };
  controls.addEventListener('change', invalidate);
  // After a lost GPU context three.js restores itself but does not redraw, so ask for a frame.
  renderer.domElement.addEventListener('webglcontextrestored', invalidate);

  /** Fat-line materials need the viewport size to keep widths in pixels. */
  const lineMaterials = new Set();
  const size = { width: 1, height: 1 };

  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    size.width = Math.max(1, w);
    size.height = Math.max(1, h);
    camera.aspect = size.width / size.height;
    camera.updateProjectionMatrix();
    // Re-read the pixel ratio so browser zoom stays sharp.
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    composer.setPixelRatio(pixelRatio);
    renderer.setSize(size.width, size.height);
    composer.setSize(size.width, size.height);
    for (const m of lineMaterials) m.resolution.set(size.width, size.height);
    invalidate();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  let frameId = 0;
  let disposed = false;
  let last = performance.now();

  /**
   * @param {(now: number, dt: number) => void} update called once per frame before the camera moves
   * @param {(now: number) => void} [beforeRender] called after the camera has moved, with fresh matrices
   */
  function start(update, beforeRender) {
    const tick = (now) => {
      if (disposed) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      update(now, dt);
      if (disposed) return; // the update hit a fatal error and stopped the stage
      controls.update(dt);
      if (dirty) {
        dirty = false;
        camera.updateMatrixWorld();
        beforeRender?.(now);
        composer.render(dt);
      }
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
  }

  function registerLineMaterials(materials) {
    for (const m of materials) {
      lineMaterials.add(m);
      m.resolution.set(size.width, size.height);
    }
  }

  function unregisterLineMaterials(materials) {
    for (const m of materials) lineMaterials.delete(m);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frameId);
    observer.disconnect();
    renderer.domElement.removeEventListener('webglcontextrestored', invalidate);
    controls.removeEventListener('change', invalidate);
    controls.dispose();
    for (const pass of composer.passes) pass.dispose();
    composer.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return {
    scene,
    camera,
    controls,
    bloom,
    size,
    start,
    invalidate,
    setSection(plane) {
      renderer.clippingPlanes = plane ? [plane] : [];
      invalidate();
    },
    registerLineMaterials,
    unregisterLineMaterials,
    dispose,
    get distance() {
      return camera.position.distanceTo(controls.target);
    },
  };
}
