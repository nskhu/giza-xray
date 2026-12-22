export const MINISTRY = 'https://egymonuments.gov.eg/monuments/serapeum/';
export const DODSON =
  'https://wunderkammer.inselmann.net/wp-content/uploads/2022/01/WK.LI_2022_MMM1_Das-Serapeum-von-Sakkara.pdf#page=';
export const MARIETTE = 'https://petrieproject.com/book/the-serapeum-of-memphis-english-translation';
export const ISIDA = 'https://isida-project.org/egypt_2012/saqqara_serapeum.htm';

// Y=0 is an illustrative surface datum. X increases east, Z increases south.
// The historical plans establish adjacency, orientation and approximate scale.
// Rounded coordinates and the absolute gallery floor elevations are illustrative.
export const FLOOR = -12;
export const LESSER_FLOOR = -10;
export const GALLERY_HEIGHT = 4.8;
export const PIT_DEPTH = 1.0;
export const MAIN_WEST = -108;
export const MAIN_EAST = 88;
export const LESSER_X = 99;

// Chamber floors generally drop 2–3 m below the gallery (Mariette 1882,
// scan 65). Room-specific floor drops, widths and wall outlines are estimates.
// The prime separates Greater Vault names from the earlier chambers.
const chamber = (name, x, side, width, depth, drop, stone = true) => ({
  name,
  x,
  side,
  width,
  depth,
  drop,
  stone,
  z: side * (2.5 + depth / 2),
  floor: FLOOR - drop,
});
export const GREATER_CHAMBERS = [
  chamber('W′', -103, 1, 6.4, 8.5, 2.5),
  chamber('V′', -96, -1, 6.3, 8, 2.5),
  chamber('U′', -91, 1, 6.6, 8.2, 2.4),
  chamber('T′', -84, -1, 6.5, 8.8, 2.4),
  chamber('S′', -78, 1, 6.4, 8.4, 2.6),
  chamber('R′', -71, -1, 6.8, 8.5, 2.5),
  chamber('Q′', -66, 1, 6.7, 9.0, 2.4),
  chamber('P′', -59, -1, 6.7, 8.4, 2.6),
  chamber('O′', -53, 1, 6.8, 8.6, 2.5),
  chamber('N′', -46, -1, 6.3, 8.8, 2.4),
  chamber('M′', -41, 1, 6.4, 8.1, 2.5),
  chamber('L′', -34, -1, 6.6, 8.6, 2.6),
  chamber('K′', -28, 1, 6.8, 8.8, 2.4),
  chamber('J′', -9, 1, 6.5, 8.2, 2.5),
  chamber('I′', -3, -1, 6.3, 7.5, 2.4),
  chamber('H′', 1, 1, 6.6, 8.6, 2.5),
  chamber('G′', 7, -1, 6.4, 8.1, 2.5),
  chamber('F′', 11, 1, 6.8, 8.7, 2.6),
  chamber('E′', 17, -1, 6.1, 8.3, 2.4),
  chamber('D′', 23, 1, 5.9, 8.5, 2.4),
  chamber('C′', 32, 1, 6.2, 8.5, 2.5),
  chamber('B′', 41, 1, 6.8, 8.2, 2.6, false),
  chamber('A′', 50, 1, 6.4, 7.9, 2.3, false),
  chamber('Y', 60, 1, 7.2, 9.3, 2.8),
  chamber('W', 70, 1, 5.8, 6.5, 0.4, false),
  chamber('X', 74.5, -1, 5.8, 6.3, 0.3, false),
  chamber('V', 82, 1, 5.5, 6, 0.5, false),
  chamber('U', 82.5, -1, 5.8, 6.8, 0.4, false),
];

// The Lesser Vaults predate the stone coffins. No surviving coffin inventory is
// implied by the chamber outlines. Individual shapes and depths are schematic.
export const LESSER_CHAMBERS = [
  ['I', -20, -1, 5.6, 5.2],
  ['J', -16, 1, 4.4, 5],
  ['K', -12, -1, 6.8, 6.6],
  ['L', -7, 1, 4.5, 5.2],
  ['M', -3, -1, 4.6, 5.8],
  ['N', 2, 1, 5.6, 4.1],
  ['O', 6.5, -1, 4.5, 5.6],
  ['P', 10, 1, 5.4, 5.8],
  ['Q', 15, -1, 5.3, 5.5],
  ['R', 18, 1, 5.6, 5],
  ['S', 24, -1, 6.4, 4.5],
  ['T', 26, 1, 5.6, 6.5],
  ['1', 32, -1, 5.6, 5.8],
  ['2', 35, 1, 5.2, 4.7],
  ['3', 40, -1, 5.2, 5.5],
  ['4', 43, 1, 5.2, 5.3],
  ['5', 49, -1, 4.4, 5.7],
];

export const EARLY_TOMBS = [
  ['A', 124, -33, 5.5, 4.4, -1],
  ['B', 118, -18, 4.7, 3.6, 1],
  ['C', 132, -13, 5.4, 4.4, -1],
  ['D', 122, 0, 5.8, 4.8, -1],
  ['E', 134, 9, 5.5, 4.8, -1],
  ['F', 118, 20, 5.7, 4.3, 1],
  ['G', 133, 26, 6.2, 5.8, -1],
];

// Body and cavity dimensions, Mariette 1882, Appendix F, pp. 112–113.
// Appendix F does not identify the chamber of the measured object. Dimensions
// are used as a template, with its 0.92 m lid and a schematic displaced pose.
export const REFERENCE_COFFIN = {
  length: 3.85,
  width: 2.32,
  height: 2.32,
  wall: 0.4,
  base: 0.59,
  innerWidth: 1.46,
  innerLength: 3.17,
  lidHeight: 0.92,
};

const amasis = {
  id: 'amasis',
  name: 'Amasis II sarcophagus',
  length: 3.8,
  width: 2.5,
  height: 2.4,
  wall: 0.39,
  base: 0.58,
  lidHeight: 0,
  lidOffset: 0,
  source: ISIDA,
  confidence: 'Published exterior dimensions. Estimated cavity and position.',
  note: 'The rose-granite coffer in Y was dedicated for an Apis buried in year 23 of Amasis II. Its body measures 3.80 × 2.50 × 2.40 m. The inscribed lid was moved to the entrance.',
};
const khabash = {
  id: 'khabash',
  name: 'Khabash sarcophagus',
  length: 2.35,
  width: 1.42,
  height: 1.33,
  wall: 0.25,
  base: 0.32,
  lidHeight: 0.45,
  lidOffset: 0,
  source: DODSON + 20,
  confidence: 'Documented chamber and lid. Estimated dimensions.',
  note: 'The smaller gray granite coffer in D′ has a lid inscribed with year 2 of Khabash. The lid was found on the floor and placed on the coffer in restoration.',
};
const inscribed = {
  id: 'inscribed-ptolemaic',
  name: 'Inscribed Ptolemaic sarcophagus',
  length: 3.8,
  width: 2.17,
  height: 2.3,
  wall: 0.36,
  base: 0.58,
  lidHeight: 0.85,
  lidOffset: 0.62,
  source: ISIDA,
  confidence: 'Published exterior dimensions. Room assignment and lid pose approximate.',
  note: 'The ISIDA survey lists this polished, inscribed coffer as object 17 and describes its stone as syenite porphyry. The coffer measures 3.80 × 2.17 × 2.30 m. The royal cartouches were left blank.',
};

export const CHAMBER_COFFINS = GREATER_CHAMBERS.filter((room) => room.stone).map((room) => {
  const specific = { Y: amasis, 'D′': khabash, 'U′': inscribed }[room.name];
  const ref = room.name === 'O′';
  const coffin = specific ?? {
    ...REFERENCE_COFFIN,
    id: 'coffin-' + room.name.replace('′', '').toLowerCase(),
    name: 'Sarcophagus · ' + room.name,
    lidOffset: ref ? 1.04 : 0.36,
    source: MARIETTE,
    confidence: 'Schematic placement and lid pose. Published reference dimensions.',
    note: 'This model uses Mariette’s reference coffer dimensions. The excavation account does not match those dimensions to this room. Stone type and exact lid position are unassigned.',
  };
  return { ...coffin, room, x: room.x, z: room.z, floor: room.floor - (specific === khabash ? 0 : PIT_DEPTH) };
});

export const PASSAGE_COFFINS = [
  {
    ...REFERENCE_COFFIN,
    id: 'cambyses',
    name: 'Cambyses II sarcophagus',
    x: 87,
    z: -3.6,
    floor: FLOOR,
    lidOffset: 0,
    source: DODSON + 19,
    confidence: 'Documented location and material. Estimated dimensions.',
    note: 'This gray granite sarcophagus obstructs the original entrance. Its lid carries Cambyses II’s dedication to Apis-Osiris. The blockage preceded the construction of two Darius-era approaches.',
  },
  {
    ...REFERENCE_COFFIN,
    id: 'unfinished-coffer',
    name: 'Unfinished passage sarcophagus',
    x: -13.5,
    z: -22,
    floor: FLOOR,
    alongX: true,
    lidHeight: 0,
    source: ISIDA,
    confidence: 'Documented object. Schematic position and dimensions.',
    note: 'This rough gray granite coffer remained in the service tunnel. A separate rough lid near the entrance may have been intended for it.',
  },
];

export const DETACHED_LIDS = [
  {
    id: 'amasis-lid',
    name: 'Amasis II lid',
    x: 77,
    z: -37,
    floor: -4.6,
    length: 3.8,
    width: 2.5,
    height: 0.9,
    source: ISIDA,
    note: 'The inscription on this rose-granite lid records Amasis II’s dedication. The lid was moved from chamber Y to the entrance area.',
  },
  {
    id: 'rough-lid',
    name: 'Rough entrance lid',
    x: 97,
    z: -38,
    floor: -1.35,
    length: 3.85,
    width: 2.32,
    height: 0.92,
    source: ISIDA,
    note: 'The ISIDA survey lists this separate rough gray granite lid as object 27. Its association with the unfinished passage coffer is uncertain.',
  },
];
