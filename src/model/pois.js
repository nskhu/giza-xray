import { Vector3 } from 'three';
import { doorSpec, inscriptionPlacement } from './details.js';
import { wellRoute } from './extras.js';
import { shaftRoutes } from './shafts.js';

const V = (x, y, z) => new Vector3(x, y, z);
const mid = (a, b, t = 0.5) => a.clone().lerp(b, t);

/** The layer each place belongs to, so its label can hide when that layer is switched off. */
const LAYER_OF = Object.freeze({
  entrance: 'passages',
  descending: 'passages',
  plugs: 'passages',
  robbers: 'passages',
  ascending: 'passages',
  gallery: 'chambers',
  queens: 'chambers',
  door: 'shafts',
  behindDoor: 'details',
  antechamber: 'chambers',
  kings: 'chambers',
  kingsShaft: 'shafts',
  relieving: 'relieving',
  cartouches: 'details',
  friends: 'details',
  well: 'well',
  corridor: 'discoveries',
  subterranean: 'chambers',
  bigVoid: 'discoveries',
  apex: 'shell',
});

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
    { id: 'queens', name: "Queen's Chamber", pos: V(0, L.queens.floor + 2.5, 0), dist: 11 },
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
      pos: V(insc.x + insc.width / 2, insc.y, insc.z - insc.height / 2),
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
  return places.map((p) => ({ ...p, layer: LAYER_OF[p.id] }));
}
