import { V } from '../../geometry/frames.js';
import { doorSpec, inscriptionPlacement } from './details.js';
import { wellRoute } from './extras.js';
import { shaftRoutes } from './shafts.js';

const mid = (a, b, t = 0.5) => a.clone().lerp(b, t);

const library = 'https://www.gizapyramids.org/pdf_library/';
const petrie = (page) =>
  'https://d1g9lvwdq3dcse.cloudfront.net/images/MFA-images/Giza/GizaImage/full/library/petrie_gizeh.pdf#page=' + page;
const djedi =
  'https://eps.leeds.ac.uk/research-innovation/news/article/5619/the-robot-opening-a-window-on-an-ancient-civilisation';

const details = {
  entrance: {
    layer: 'passages',
    note: 'The original doorway sits about 17 m above the base on the north face, east of the pyramid’s centre line. The descending passage begins here.',
    confidence: 'Surveyed position',
    source: petrie(29),
  },
  descending: {
    layer: 'passages',
    note: 'This passage slopes down about 26° through masonry and then bedrock. A short level passage at the bottom leads to the underground chamber.',
    confidence: 'Surveyed slope',
    source: petrie(31),
  },
  plugs: {
    layer: 'passages',
    note: 'Three granite blocks seal the lower end of the Ascending Passage. The bypass runs through softer limestone alongside them.',
    confidence: 'Documented blocking stones',
    source: petrie(34),
  },
  robbers: {
    layer: 'passages',
    note: 'This rough tunnel enters below the original doorway and bends around the granite plugs. Its traditional name links it to the caliph al-Mamun. The date of the first breach is uncertain.',
    confidence: 'Approximate route, disputed attribution',
    source: petrie(105),
  },
  ascending: {
    layer: 'passages',
    note: 'From the fork in the Descending Passage, this corridor rises for about 39 m to the foot of the Grand Gallery. A level passage branches off there.',
    confidence: 'Surveyed length and slope',
    source: petrie(34),
  },
  gallery: {
    layer: 'chambers',
    note: 'The Grand Gallery rises for nearly 47 m. Seven courses of stone step inward on each side, narrowing the span that the ceiling slabs must bridge.',
    confidence: 'Surveyed profile',
    source: petrie(37),
  },
  queens: {
    layer: 'chambers',
    note: 'A tall niche steps inward in the east wall beneath a pitched ceiling. The room’s traditional name gives no evidence of a queen’s burial here.',
    confidence: 'Surveyed chamber, uncertain purpose',
    source: petrie(36),
  },
  door: {
    layer: 'shafts',
    note: 'A limestone slab with two copper fittings blocks the southern shaft from the Queen’s Chamber. Its nickname leaves open how the fittings were used.',
    confidence: 'Robot observation, estimated fittings',
    source: djedi,
  },
  behindDoor: {
    layer: 'details',
    note: 'The Djedi robot threaded a camera through a small hole in the slab. It recorded coloured marks on the floor and the backs of the copper fittings.',
    confidence: 'Camera observations, schematic markings',
    source: djedi,
  },
  antechamber: {
    layer: 'chambers',
    note: 'The granite leaf rests in short recesses above the passage. Farther south, three pairs of vertical grooves could guide blocking slabs down across the passage to the King’s Chamber.',
    confidence: 'Surveyed grooves, reconstructed mechanism',
    source: petrie(39),
  },
  kings: {
    layer: 'chambers',
    note: 'Nine granite beams span the ceiling. A granite sarcophagus stands near the west wall of this rectangular chamber, about 43 m above the base.',
    confidence: 'Surveyed room and sarcophagus',
    source: petrie(41),
  },
  coffer: {
    layer: 'coffer',
    note: 'The open granite chest measures about 2.28 × 0.98 × 1.05 m. The missing lid slid over the lowered west rim. Three holes there received locking pins.',
    confidence: 'Measured chest and ledge, approximate pin positions',
    source: petrie(43),
    citation: 'W. M. F. Petrie, The Pyramids and Temples of Gizeh, pp. 29–30',
  },
  kingsShaft: {
    layer: 'shafts',
    note: 'The shaft begins in the north wall of the King’s Chamber. It bends around the Grand Gallery on its way toward the north face. The model simplifies those turns.',
    confidence: 'Documented shaft, approximate bends',
    source: library + 'sakovich_jarce_42_2005-6.pdf',
  },
  relieving: {
    layer: 'relieving',
    note: 'Five low spaces sit above the King’s Chamber. Granite beams divide them, and paired slopes of limestone form a pitched roof over the highest space.',
    confidence: 'Documented structure, approximate clearances',
    source: petrie(44),
  },
  cartouches: {
    layer: 'details',
    note: 'Builders left painted marks on blocks above the King’s Chamber. Some include Khufu’s royal name in an oval frame called a cartouche. The model illustrates their distribution.',
    confidence: 'Recorded inscriptions, illustrative placement',
    source: library + 'lehner_aeragram7_1_2004.pdf#page=6',
  },
  friends: {
    layer: 'details',
    note: '“Friends of Khufu” is a translation of a work crew’s name. Marks like this help researchers identify the teams that placed the masonry.',
    confidence: 'Recorded name, schematic signs',
    source: 'https://isac.uchicago.edu/publications/egyptian-phyles-old-kingdom-evolution-system-social-organization',
  },
  well: {
    layer: 'well',
    note: 'An irregular shaft links the lower end of the Grand Gallery with the Descending Passage. It passes through a wider cavity known as the Grotto.',
    confidence: 'Known endpoints, simplified path',
    source: library + 'haase_sokar_9_2004.pdf',
  },
  corridor: {
    layer: 'discoveries',
    note: 'Behind the chevron-shaped stones on the north face, muon imaging mapped a corridor roughly 9 m long and 2 m across. Its purpose remains uncertain.',
    confidence: 'Muon imaging, approximate dimensions',
    source: 'https://www.nature.com/articles/s41467-023-36351-0',
  },
  subterranean: {
    layer: 'chambers',
    note: 'Workers cut this unfinished room about 30 m into the bedrock. A narrow passage leaves its south wall and ends in solid rock.',
    confidence: 'Surveyed chamber, schematic floor',
    source: petrie(33),
  },
  bigVoid: {
    layer: 'discoveries',
    note: 'Three detector systems found a low-density region at least 30 m long above the Grand Gallery. The outline here illustrates a possible shape. Its exact cross-section and purpose remain unknown.',
    confidence: 'Muon detection, illustrative geometry',
    source: 'https://arxiv.org/abs/1711.01576',
  },
  apex: {
    layer: 'shell',
    note: 'The model extends the original slopes to their meeting point about 146.5 m above the base. The uppermost courses are missing today.',
    confidence: 'Reconstructed original summit',
    source: 'https://egymonuments.gov.eg/monuments/the-great-pyramid/',
  },
};

/**
 * Named places for the "Go to" list and the in-scene labels.
 * `dist` is the camera distance used when flying to the place; `major`
 * places keep their label visible from the overview.
 */
export function buildPois(S, L) {
  const routes = shaftRoutes(S, L);
  const { kings } = L;
  const kingsMid = V((kings.min.x + kings.max.x) / 2, kings.min.y + 2.8, (kings.min.z + kings.max.z) / 2);
  const insc = inscriptionPlacement(S, L);
  const doorAt = routes.queensSouth[2];
  const doorDir = doorAt.clone().sub(routes.queensSouth[1]).normalize();
  const gap = doorSpec(S);
  const voidCentre = mid(L.galleryFoot, L.galleryTop).add(V(0, S.gallery.height + S.scanPyramids.bigVoid.above, 0));

  const places = [
    { id: 'entrance', name: 'Entrance', pos: L.entrance, dist: 12, major: true },
    { id: 'descending', name: 'Descending Passage', pos: mid(L.entrance, L.pitchEnd, 0.55), dist: 26 },
    { id: 'plugs', name: 'Granite Plugs', pos: L.junction.clone().addScaledVector(L.up, 2.5), dist: 9 },
    {
      id: 'robbers',
      name: "Al-Mamun's Tunnel",
      pos: V(S.robbersTunnel.eastOffset, S.robbersTunnel.height, L.faceZ(S.robbersTunnel.height) + 14),
      dist: 18,
    },
    { id: 'ascending', name: 'Ascending Passage', pos: mid(L.junction, L.galleryFoot), dist: 20 },
    { id: 'gallery', name: 'Grand Gallery', pos: mid(L.galleryFoot, L.galleryTop).add(V(0, 4, 0)), dist: 30 },
    { id: 'queens', name: "Queen's Chamber", pos: V(L.queens.centerX, L.queens.floor + 2.5, 0), dist: 11, major: true },
    { id: 'door', name: "Gantenbrink's Door", pos: doorAt, dist: 0.8 },
    {
      id: 'behindDoor',
      name: 'Behind the Door (Djedi)',
      pos: doorAt.clone().addScaledVector(doorDir, (gap.back + gap.secondStone) / 2),
      dist: 0.6,
    },
    {
      id: 'antechamber',
      name: 'Antechamber',
      pos: V(L.axisX, kings.min.y + 1.8, (L.anteStart + L.anteEnd) / 2),
      dist: 7,
    },
    { id: 'kings', name: "King's Chamber", pos: kingsMid, dist: 13, major: true },
    {
      id: 'coffer',
      name: 'Granite Sarcophagus',
      pos: kings.coffer.clone().add(V(0, S.kings.coffer.outer[2] / 2, 0)),
      dist: 4,
      direction: V(-1, 0.95, 0.58).normalize(),
      labelRange: 22,
      labelLift: 45,
    },
    { id: 'kingsShaft', name: "King's North Shaft", pos: routes.kingsNorth[3], dist: 10 },
    { id: 'relieving', name: 'Relieving Chambers', pos: V(kingsMid.x, L.relieving[2].floor, kingsMid.z), dist: 16 },
    {
      id: 'cartouches',
      name: 'Khufu Cartouches',
      pos: V(kingsMid.x, L.relieving.at(-1).floor + 0.5, kingsMid.z),
      dist: 2.5,
    },
    {
      id: 'friends',
      name: 'Friends of Khufu',
      pos: insc.center,
      dist: 1.6,
    },
    { id: 'well', name: 'Well Shaft', pos: wellRoute(S, L).grotto, dist: 14 },
    {
      id: 'corridor',
      name: 'North Face Corridor',
      pos: V(L.axisX, S.scanPyramids.northFaceCorridor.height, L.faceZ(S.scanPyramids.northFaceCorridor.height) + 5),
      dist: 12,
    },
    {
      id: 'subterranean',
      name: 'Subterranean Chamber',
      pos: V((L.sub.min.x + L.sub.max.x) / 2, L.sub.min.y + 2, (L.sub.min.z + L.sub.max.z) / 2),
      dist: 30,
      major: true,
    },
    { id: 'bigVoid', name: 'Big Void (ScanPyramids)', pos: voidCentre, dist: 26 },
    { id: 'apex', name: 'Apex', pos: V(0, L.height, 0), dist: 40, major: true },
  ];
  return places.map((p) => ({ ...p, ...details[p.id] }));
}
