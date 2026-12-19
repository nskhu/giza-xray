import { Plane } from 'three';
import { V } from '../../geometry/frames.js';

// Keep the negative side of each plane. Offsets are in metres in the same frame as the survey.
export const cuts = {
  whole: { label: 'Whole model' },
  longitudinal: { label: 'Vertical · along body', axis: V(0, 0, -1), min: -18, max: 35 },
  transverse: { label: 'Vertical · across body', axis: V(-1, 0, 0), min: -42, max: 47 },
  horizontal: { label: 'Horizontal · elevation', axis: V(0, -1, 0), min: -8, max: 21 },
  underground: { label: 'Underground', axis: V(0, -1, 0) },
};
export function sectionPlane(mode, value = 0) {
  const { axis } = cuts[mode];
  return axis ? new Plane(axis.clone(), mode === 'underground' ? 0 : value) : null;
}

export const presets = {
  overview: { label: 'Overview', layers: null },
  rock: { label: 'Rock & weathering', layers: ['shell', 'head', 'face', 'strata', 'fissures', 'bedrock', 'enclosure'] },
  inside: { label: 'Passages & drillings', layers: ['passages', 'shafts', 'fissures', 'bedrock'] },
  sections: { label: 'Recorded sections only', layers: ['passages', 'shafts', 'fissures'] },
  repairs: { label: 'Compare repair eras', layers: ['shell', 'head', 'face', 'ancient', 'roman', 'modern'] },
  below: { label: 'Underground survey', layers: ['bedrock', 'passages', 'shafts', 'water', 'fissures'] },
  seismic: {
    label: 'Seismic & radar signals',
    layers: ['anomalies', 'radar', 'bedrock', 'shafts', 'passages', 'water', 'stele', 'shell', 'head', 'face'],
  },
};
const separation = { ancient: 5, roman: 10, modern: 15 };

export function createExplorer(model, stage) {
  let plane = null;
  const anchors = model.pois.map((p) => p.pos.clone());
  return {
    showTracks(show) {
      for (const layer of model.layers) if (layer.track) layer.track.group.visible = show;
      stage.invalidate();
    },
    slice(mode, offset) {
      plane = sectionPlane(mode, offset);
      stage.setSection(plane);
    },
    includes(point) {
      return !plane || plane.distanceToPoint(point) >= -1e-6;
    },
    separate(amount) {
      for (const layer of model.layers) layer.group.position.y = (separation[layer.id] ?? 0) * amount;
      model.pois.forEach((p, i) => {
        p.pos.y = anchors[i].y + (separation[p.layer] ?? 0) * amount;
      });
      stage.invalidate();
    },
    applyLod(lod, weight, point) {
      const portrait = point?.layer === 'face' || point?.layer === 'head';
      for (const layer of model.layers) {
        const facial = layer.id === 'face' || layer.id === 'head';
        let opacity = layer.id === 'head' ? 0.48 : 1;
        if (portrait && !facial) opacity = 0.045;
        else if (point && !portrait && layer.id !== point.layer) opacity *= 0.24;
        const brightness = { main: lod.main * opacity, fine: lod.fine * opacity };
        layer.applyLod(brightness, weight);
        layer.track?.applyLod(brightness, weight);
        for (const child of layer.group.children) {
          if (child.isMesh && !child.isLineSegments2) child.material.opacity = opacity;
        }
      }
    },
    clear() {
      stage.setSection(null);
    },
  };
}
