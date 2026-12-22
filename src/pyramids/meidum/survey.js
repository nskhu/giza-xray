import { V } from '../../geometry/frames.js';

export const SOURCES = Object.freeze({
  ministry: 'https://egymonuments.gov.eg/monuments/the-pyramid-of-meidum/',
  petrie: 'https://oi-idb-static.uchicago.edu/multimedia/189628/Petrie%2C%20W.%20F.%20-%20Medum%20%281862%29.pdf',
  reader: 'https://www.giftofgeology.co.uk/files/2016-Reader-JARCE-Meidum.pdf',
  relieving: 'https://www.segweb.ch/CSEG/g.-dormion%2C-j.-y.-verd%27hurt-',
});

export const inches = (value) => value * 0.0254;

// Petrie, Medum (1892), §§10–11 and 19–20. Elevations use the ancient north pavement.
export const BASE = inches(5682);
export const HEIGHT = inches(3619);
export const E1_BASE = inches(4267);
export const E2_BASE = 120.75;
export const chamber = { x: inches(-10), y: inches(-119), z: -BASE / 2 + inches(2918) };
export const chamberWidth = inches(104);
export const chamberLength = inches(233);
export const corbelLaps = [
  [0, 104],
  [41, 91],
  [63, 80],
  [86, 64],
  [107, 53],
  [131, 36],
  [155, 20],
  [180, 4],
];
export const crown = inches(225);

// North is -Z, east +X. Align the shaft's east jamb with the burial chamber's east wall.
const passageX = inches(42 - 40.5 / 2);
export const entrance = V(passageX, inches(720.7), -BASE / 2 + inches(574.8));
export const foot = V(passageX, inches(-362.1), -BASE / 2 + inches(2544.4));
export const corridorWidth = inches(30.7);
export const corridorHeight = inches(69.5);
export const shaftNorth = chamber.z;
export const shaftLength = inches(46);
export const shaftWidth = inches(40.5);
export const niches = [
  { x0: passageX - corridorWidth / 2, width: inches(82.7), z0: foot.z, length: inches(103.3) },
  {
    x0: passageX + corridorWidth / 2 - inches(83.6),
    width: inches(83.6),
    z0: foot.z + inches(103.3 + 21.5),
    length: inches(103.8),
  },
];
