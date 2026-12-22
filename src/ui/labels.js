import { Vector3 } from 'three';
import { smoothstep } from '../render/lod.js';
import { h } from './dom.js';

/**
 * Screen-space labels anchored to 3D points. They are decorative duplicates of
 * the "Go to" list, so they are hidden from assistive tech and the tab order.
 *
 * @param {HTMLElement} container element that holds the label buttons
 * @param {import('../pyramids/types.js').PyramidModel['pois']} pois
 * @param {(id: string) => void} onSelect called when a label is clicked
 * @param {(layerId: string, poi: typeof pois[number]) => boolean} [isLayerVisible] labels of hidden layers are not shown
 * @returns {{ setVisible: (visible: boolean) => void, destroy: () => void, update: (camera: import('three').Camera, width: number, height: number, focus: Vector3) => void }}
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
    const far = poi.labelRange ?? Math.max(poi.dist * 7, 80);
    return { poi, el, far, distance: 0, x: 0, y: 0, halfWidth: 11 + poi.name.length * 3.65 };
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
    update(camera, width, height, focus) {
      if (container.hidden) return;
      // Give the landmark nearest the orbit target priority when projected labels overlap.
      const placed = [];
      const range = camera.position.distanceTo(focus);
      // Match the extra viewing distance used for portrait fly-to views.
      const portraitScale = Math.max(1, 0.95 * height / width);
      for (const item of items) item.distance = focus.distanceTo(item.poi.pos);
      items.sort((a, b) => a.distance - b.distance);
      for (const item of items) {
        const { poi, el } = item;
        if (!isLayerVisible(poi.layer, poi)) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        ndc.copy(poi.pos).project(camera);
        const onScreen = ndc.z >= -1 && ndc.z < 1 && Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1;
        if (!onScreen) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        const d = camera.position.distanceTo(poi.pos) / portraitScale;
        const fadeOut = poi.major ? 1 : 1 - smoothstep(item.far * 0.8, item.far, d);
        const depth = 1 - smoothstep(range * 0.65, range * 1.05, item.distance);
        let opacity = fadeOut * depth;
        const margin = Math.min(width / 2, item.halfWidth + 5);
        const x = Math.max(margin, Math.min(width - margin, (ndc.x * 0.5 + 0.5) * width));
        const y = Math.max(34, (-ndc.y * 0.5 + 0.5) * height - (poi.labelLift ?? 0));
        if (opacity > 0.05) {
          const overlaps = placed.some(
            (other) => Math.abs(other.y - y) < 24 && Math.abs(other.x - x) < other.halfWidth + item.halfWidth,
          );
          if (overlaps) opacity = 0;
          else {
            item.x = x;
            item.y = y;
            placed.push(item);
          }
        }
        el.style.opacity = opacity.toFixed(2);
        el.style.pointerEvents = opacity > 0.3 ? 'auto' : 'none';
        if (!opacity) continue;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -140%)`;
      }
    },
  };
}
