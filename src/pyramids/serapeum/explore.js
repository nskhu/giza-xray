import { V } from '../../geometry/frames.js';
import { createSectionExplorer } from '../sections.js';

export const createExplorer = createSectionExplorer({
  whole: { label: 'Whole model' },
  horizontal: { label: 'Horizontal · below ground', axis: V(0, -1, 0), min: -20, max: 3, value: -4 },
  longitudinal: { label: 'Vertical · east-west', axis: V(0, 0, -1), min: -65, max: 65, value: 0 },
  transverse: { label: 'Vertical · north-south', axis: V(-1, 0, 0), min: -130, max: 145, value: 0 },
});
