import { Layer } from '../../geometry/Layer.js';
import { V } from '../../geometry/frames.js';
import { plateauGrid } from '../../geometry/ground.js';
import { createSectionExplorer } from '../sections.js';
import { buildExterior } from './exterior.js';
import { buildInterior } from './interior.js';
import { meidumPlaces } from './places.js';
import { entrance } from './survey.js';

const phaseIds = Object.freeze(['e1', 'e2', 'e3', 'ruins']);
const layers = Object.freeze([
  { id: 'e1', name: 'E1 · Seven steps', color: '#ffba77', defaultOn: false },
  { id: 'e2', name: 'E2 · Eight steps', color: '#ef9f68', defaultOn: false },
  { id: 'e3', name: 'E3 · Smooth casing', color: '#ffe1ab', defaultOn: false },
  { id: 'ruins', name: 'Present-day ruins', color: '#dda36e' },
  { id: 'passages', name: 'Passages and niches', color: '#ffd064' },
  { id: 'chambers', name: 'Burial chamber', color: '#65eaff' },
  { id: 'relieving', name: 'Relieving spaces', color: '#e29dff', defaultOn: false },
  { id: 'bedrock', name: 'Bedrock and grid', color: '#439ba3' },
]);

const createExplorer = createSectionExplorer({
  whole: { label: 'Whole model' },
  longitudinal: { label: 'Vertical · north-south', axis: V(-1, 0, 0), min: -88, max: 88, value: entrance.x + 0.51 },
  transverse: { label: 'Vertical · east-west', axis: V(0, 0, 1), min: -88, max: 88, value: 8 },
  horizontal: { label: 'Horizontal · elevation', axis: V(0, -1, 0), min: -10, max: 92, value: 2 },
});

export const meidum = Object.freeze({
  id: 'meidum',
  name: 'Meidum Pyramid',
  subtitle: 'X-ray cutaway / Sneferu / Meidum',
  phaseIds,
  layers,
  home: Object.freeze({ target: [0, 21, 0], distance: 250, direction: [0.59, 0.4, -0.74] }),
  detailScale: 0.75,
  createExplorer,
  build() {
    const built = layers.map((definition) => new Layer(definition));
    const byId = Object.fromEntries(built.map((layer) => [layer.id, layer]));
    buildExterior(byId);
    buildInterior(byId);
    plateauGrid(byId.bedrock, { radius: 190, cell: 20, depth: 17 });
    return {
      layers: built,
      materials: built.flatMap((layer) => layer.build()),
      pois: meidumPlaces(),
      dispose: () => built.forEach((layer) => layer.dispose()),
    };
  },
});
