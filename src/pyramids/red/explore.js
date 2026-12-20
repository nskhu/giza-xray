import { V } from '../../geometry/frames.js';
import { createSectionExplorer } from '../sections.js';
import { SURVEY } from './survey.js';

const extent = Math.ceil(SURVEY.pyramid.base / 2);
const cuts = {
  whole: { label: 'Whole model' },
  longitudinal: {
    label: 'Vertical · north-south',
    axis: V(-1, 0, 0),
    min: -extent,
    max: extent,
    value: Math.ceil(SURVEY.descent.east * 10) / 10,
  },
  transverse: { label: 'Vertical · east-west', axis: V(0, 0, 1), min: -extent, max: extent },
  horizontal: {
    label: 'Horizontal · elevation',
    axis: V(0, -1, 0),
    min: -3,
    max: Math.ceil(SURVEY.pyramid.height),
    value: 10,
  },
};

export const createExplorer = createSectionExplorer(cuts);
