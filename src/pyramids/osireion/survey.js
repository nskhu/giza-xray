export const SOURCES = Object.freeze({
  excavation: 'https://osireion.info/research/frankfort/',
  plan: 'https://osireion.info/uploads/Osireion-Reconstruction-241217.pdf#page=4',
  photos: 'https://isida-project.org/egypt_april_2018/osirion_en.htm',
  water: 'https://isida-project.org/jameswesterman/20912/2010_Report_004.pdf',
});

// Local survey axes, metres. East is +X, south is +Z. Island paving is Y=0.
export const HALL = { length: 30.5, width: 20, height: 5.8 };
export const ISLAND = { length: 23.3, width: 13.2, channelExtent: -7.5 };
export const PIERS = { size: 2.45, height: 3.55, rows: [-4.85, 4.85], stations: [-9.8, -4.9, 0, 4.9, 9.8] };
export const CUTTINGS = [
  { x: -0.65, length: 4.27, width: 2.23 },
  { x: 4.95, length: 2.13, width: 2.13 },
];
export const PASSAGE = {
  x: -42.8,
  north: -69 - 2.375,
  south: -2.375,
  startY: 7.4,
  turnY: 3,
  width: 2.7,
  height: 2.85,
};
export const WEST_ROOM = { x: -21.15, width: 6.25, length: 27.15, floor: 0.2, height: 4.65 };
export const EAST_ROOM = { x: 21.05, width: 4.75, length: 27.15, floor: 0.2, height: 4.45 };
