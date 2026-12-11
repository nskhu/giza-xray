import { Vector3 } from 'three';
import { centred } from '../geometry/frames.js';
import { runFrame, shaftToShell, tubePath } from '../geometry/builders.js';

const V = (x, y, z) => new Vector3(x, y, z);
const rad = (deg) => (deg * Math.PI) / 180;
const dirOf = (deg, zSign) => V(0, Math.sin(rad(deg)), zSign * Math.cos(rad(deg)));

/**
 * Compute the waypoints of the four air shafts.
 * Exposed separately from drawing so routes can be tested.
 */
export function shaftRoutes(S, L) {
  const kq = S.shafts.kings;
  const qq = S.shafts.queens;
  const shell = { halfBase: L.halfBase, height: L.height };

  // King's Chamber: both shafts start 2.5 m in from the east wall, 0.91 m above the floor.
  const kx = L.kings.max.x - S.kings.shaftsFromEastWall;
  const ky = L.kings.min.y + S.kings.shaftHeight;

  const kn0 = V(kx, ky, L.kings.min.z);
  const kn1 = kn0.clone().add(V(0, 0, -kq.horizontalNorth));
  const kn2 = kn1.clone().addScaledVector(dirOf(kq.northLowerAngle, -1), kq.northLowerLength);
  const kn3 = kn2.clone().add(V(-kq.northShift, 0, 0)); // shifts west around the Grand Gallery
  const kn4 = shaftToShell(kn3, dirOf(kq.northUpperAngle, -1), shell);

  const ks0 = V(kx, ky, L.kings.max.z);
  const ks1 = ks0.clone().add(V(0, 0, kq.horizontalSouth));
  const ks2 = shaftToShell(ks1, dirOf(kq.southAngle, 1), shell);

  // Queen's Chamber: blocked shafts that never reach the outside.
  const qy = L.queens.floor + qq.startHeight;
  const qn0 = V(0, qy, L.queens.min.z);
  const qn1 = qn0.clone().add(V(0, 0, -qq.horizontalNorth));
  const qn2 = qn1.clone().addScaledVector(dirOf(qq.northAngle, -1), qq.northBendAt);
  const qn3 = qn2.clone().add(V(-qq.northBendShift, 0, 0));
  const qn4 = qn3
    .clone()
    .addScaledVector(dirOf(qq.northAngle, -1), qq.northLength - qq.horizontalNorth - qq.northBendAt);

  const qs0 = V(0, qy, L.queens.max.z);
  const qs1 = qs0.clone().add(V(0, 0, qq.horizontalSouth));
  const qs2 = qs1.clone().addScaledVector(dirOf(qq.southAngle, 1), qq.southLength);

  return {
    kingsNorth: [kn0, kn1, kn2, kn3, kn4],
    kingsSouth: [ks0, ks1, ks2],
    queensNorth: [qn0, qn1, qn2, qn3, qn4],
    queensSouth: [qs0, qs1, qs2],
  };
}

export function buildShafts({ shafts }, S, L) {
  const routes = shaftRoutes(S, L);
  const queensSection = centred(S.shafts.queens.section, S.shafts.queens.section);
  const kingsSection = centred(...S.shafts.kings.section);

  tubePath(shafts, routes.kingsNorth, kingsSection, { ring: 2.5 });
  tubePath(shafts, routes.kingsSouth, kingsSection, { ring: 2.5 });
  tubePath(shafts, routes.queensNorth, queensSection, { ring: 2.5 });
  tubePath(shafts, routes.queensSouth, queensSection, { ring: 2.5 });

  // Gantenbrink's door at the end of the south shaft, with the second stone found by Djedi behind it.
  const [from, to] = routes.queensSouth.slice(1);
  const run = runFrame(from, to);
  for (const [t, k] of [
    [run.length, 3.2],
    [run.length + 0.25, 1.6],
  ]) {
    shafts.poly(
      centred(0.22, 0.22).map(([s, u]) => run.at(t, s, u)),
      true,
      { k },
    );
  }
}
