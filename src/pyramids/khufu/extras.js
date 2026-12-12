import { Vector3 } from 'three';
import { centred } from '../../geometry/frames.js';
import { box, tube, tubePath } from '../../geometry/builders.js';

const V = (x, y, z) => new Vector3(x, y, z);

/**
 * Waypoints of the well shaft: from the foot of the Grand Gallery down to the
 * descending passage, passing the grotto. Shared by drawing and the places list.
 */
export function wellRoute(S, L) {
  const w = S.well;
  const mouth = V(L.axisX - 0.9, L.galleryFoot.y, L.galleryFoot.z + 0.5);
  const verticalEnd = mouth.clone().add(V(0, -w.verticalDrop, 0));
  const grotto = V(mouth.x - 0.3, w.grottoHeight, verticalEnd.z - 3.5);
  const join = L.entrance.clone().addScaledVector(L.down, w.meetsDescendingAt);
  const bend = grotto.clone().lerp(join, 0.55);
  return { mouth, verticalEnd, grotto, bend, join };
}

export function buildWell({ well }, S, L) {
  const { mouth, verticalEnd, grotto, bend, join } = wellRoute(S, L);
  tubePath(well, [mouth, verticalEnd, grotto, bend, join], centred(S.well.section, S.well.section), { ring: 1.2 });
  box(well, V(grotto.x - 1.1, grotto.y - 0.6, grotto.z - 1.0), V(grotto.x + 1.1, grotto.y + 0.9, grotto.z + 1.0), {
    fine: true,
    k: 0.8,
  });
}

/** Cavities detected by muon imaging; positions are approximate by nature. */
export function buildDiscoveries({ discoveries }, S, L) {
  const { bigVoid, northFaceCorridor } = S.scanPyramids;

  const lift = V(0, S.gallery.height + bigVoid.above, 0);
  const mid = L.galleryFoot.clone().lerp(L.galleryTop, 0.5).add(lift);
  const half = L.along.clone().multiplyScalar(bigVoid.length / 2);
  tube(discoveries, mid.clone().sub(half), mid.clone().add(half), centred(bigVoid.width, bigVoid.height), { ring: 3 });

  const c0 = V(L.axisX, northFaceCorridor.height, L.faceZ(northFaceCorridor.height) + northFaceCorridor.behindFace);
  tube(
    discoveries,
    c0,
    c0.clone().add(V(0, 0, northFaceCorridor.length)),
    centred(northFaceCorridor.section, northFaceCorridor.section),
    { ring: 1.5 },
  );
}
