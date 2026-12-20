import { Plane } from 'three';

export function createSectionExplorer(cuts) {
  return (model, stage) => ({
    ...createSections(stage, cuts),
    applyLod(lod, weight, point) {
      for (const layer of model.layers) {
        const scale = point && point.layer !== layer.id ? 0.32 : 1;
        layer.applyLod({ main: lod.main * scale, fine: lod.fine * scale }, weight);
      }
    },
  });
}

export function makePlane({ axis, fixed }, offset = 0) {
  return axis ? new Plane(axis.clone(), fixed ?? offset) : null;
}

// Labels and the renderer must use the same plane, including when switching monuments.
export function createSections(stage, cuts) {
  let plane = null;
  return {
    cuts,
    slice(mode, offset) {
      plane = makePlane(cuts[mode], offset);
      stage.setSection(plane);
    },
    includes(point) {
      return !plane || plane.distanceToPoint(point) >= -1e-6;
    },
    clear() {
      plane = null;
      stage.setSection(null);
    },
  };
}
