import { Vector3 } from 'three';
import { smoothstep } from '../render/lod.js';
import { h } from './dom.js';

/**
 * Screen-space labels anchored to 3D points. They are decorative duplicates of
 * the "Go to" list, so they are hidden from assistive tech and the tab order.
 *
 * @param {HTMLElement} container element that holds the label buttons
 * @param {{ id: string, name: string, pos: import('three').Vector3, dist: number, major?: boolean, layer: string }[]} pois
 * @param {(id: string) => void} onSelect called when a label is clicked
 * @param {(layerId: string) => boolean} [isLayerVisible] labels of hidden layers are not shown
 * @returns {{ setVisible: (visible: boolean) => void, destroy: () => void, update: (camera: import('three').Camera, width: number, height: number) => void }}
 */
export function createLabels(container, pois, onSelect, isLayerVisible = () => true) {
  const ndc = new Vector3();
  const items = pois.map((poi) => {
    const el = h(
      'button',
      { class: 'label', type: 'button', tabindex: '-1', 'aria-hidden': 'true', onclick: () => onSelect(poi.id) },
      poi.name,
    );
    container.append(el);
    return { poi, el };
  });

  return {
    setVisible(visible) {
      container.hidden = !visible;
    },
    /** Remove every label, so the next pyramid starts with a clean overlay. */
    destroy() {
      for (const { el } of items) el.remove();
    },
    /** @param {import('three').Camera} camera */
    update(camera, width, height) {
      if (container.hidden) return;
      for (const { poi, el } of items) {
        if (!isLayerVisible(poi.layer)) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        ndc.copy(poi.pos).project(camera);
        const onScreen = ndc.z < 1 && Math.abs(ndc.x) < 1.1 && Math.abs(ndc.y) < 1.1;
        if (!onScreen) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        const d = camera.position.distanceTo(poi.pos);
        const far = poi.major ? Infinity : Math.max(poi.dist * 7, 80);
        const fadeIn = smoothstep(poi.dist * 0.2, poi.dist * 0.7, d);
        const fadeOut = 1 - smoothstep(far * 0.8, far, d);
        const opacity = fadeIn * (Number.isFinite(far) ? fadeOut : 1);
        el.style.opacity = opacity.toFixed(2);
        el.style.pointerEvents = opacity > 0.3 ? 'auto' : 'none';
        const x = (ndc.x * 0.5 + 0.5) * width;
        const y = (-ndc.y * 0.5 + 0.5) * height;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -140%)`;
      }
    },
  };
}
