import { box, tube } from '../../geometry/builders.js';
import { V, centred, corbelProfile, rect } from '../../geometry/frames.js';
import {
  chamber,
  chamberLength,
  chamberWidth,
  corbelLaps,
  corridorHeight,
  corridorWidth,
  crown,
  entrance,
  foot,
  inches,
  niches,
  shaftLength,
  shaftNorth,
  shaftWidth,
} from './survey.js';

const approachRoof = foot.y + corridorHeight;
const shaftX = chamber.x + chamberWidth / 2 - shaftWidth / 2;
const shaftZ = shaftNorth + shaftLength / 2;

function buildPassages(layer) {
  const trapezoid = [
    [-inches(34.3) / 2, 0],
    [inches(34.3) / 2, 0],
    [inches(32.2) / 2, inches(62.5)],
    [-inches(32.2) / 2, inches(62.5)],
  ];
  tube(layer, entrance, foot, trapezoid, { ring: 1.3, k: 1.35 });

  let z = foot.z;
  for (const { x0, width, z0, length } of niches) {
    tube(layer, V(foot.x, foot.y, z), V(foot.x, foot.y, z0), rect(corridorWidth, corridorHeight), { k: 1.08 });
    tube(layer, V(x0 + width / 2, foot.y, z0), V(x0 + width / 2, foot.y, z0 + length), rect(width, corridorHeight), {
      ring: 0.64,
      k: 1.3,
    });
    z = z0 + length;
  }
  tube(layer, V(foot.x, foot.y, z), V(foot.x, foot.y, shaftNorth), rect(corridorWidth, corridorHeight), { k: 1.14 });

  // The rough lower rock-cut shaft broadens into masonry near the burial floor.
  const lowerZ = shaftNorth + inches(36.3) / 2;
  const ledge = chamber.y - 1.25;
  tube(layer, V(foot.x, foot.y, lowerZ), V(foot.x, ledge, lowerZ), centred(inches(30.5), inches(36.3)), {
    ring: 1.25,
    k: 1.09,
  });
  tube(layer, V(shaftX, ledge, shaftZ), V(shaftX, chamber.y, shaftZ), centred(shaftWidth, shaftLength), {
    ring: 0.45,
    k: 1.35,
  });
}

function buildChamber(layer) {
  const halfWidths = corbelLaps.map(([height, width]) => [inches(height), inches(width) / 2]);
  const wall = [halfWidths[0]];
  for (let i = 1; i < halfWidths.length; i++) {
    const [height, width] = halfWidths[i];
    wall.push([height, halfWidths[i - 1][1]], [height, width]);
  }
  wall.push([crown, wall.at(-1)[1]]);
  const east = wall.map(([y, x]) => [x, y]);
  const section = [
    ...east,
    ...east
      .slice()
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
  const from = V(chamber.x, chamber.y, chamber.z);
  const to = from.clone().add(V(0, 0, chamberLength));
  tube(layer, from, to, section, { ring: chamberLength + 1, k: 1.6 });

  // Trace the measured lips at the scale used to inspect the room.
  wall.slice(2).forEach(([y, half], index) => {
    const k = index % 2 === 0 ? 0.76 : 0.95;
    for (const sign of [-1, 1]) {
      const offset = V(sign * half, y, 0);
      layer.seg(from.clone().add(offset), to.clone().add(offset), { k });
    }
  });

  const eastWall = chamber.x + chamberWidth / 2;
  const westWall = chamber.x - chamberWidth / 2;
  for (let i = 1; i <= 7; i++) {
    const z = chamber.z + (i * chamberLength) / 8;
    const stop = z < shaftNorth + shaftLength ? eastWall - shaftWidth : eastWall;
    layer.seg(V(westWall, chamber.y, z), V(stop, chamber.y, z), { fine: true, k: 0.71 });
  }
  layer.poly(
    [
      V(eastWall - shaftWidth, chamber.y, shaftNorth),
      V(eastWall - shaftWidth, chamber.y, shaftNorth + shaftLength),
      V(eastWall, chamber.y, shaftNorth + shaftLength),
    ],
    false,
    { k: 1.13 },
  );

  const top = chamber.y - 0.42;
  // Petrie reports wooden wall plates supporting the upper shaft lining.
  for (const wallX of [eastWall - shaftWidth - 0.12, eastWall]) {
    box(layer, V(wallX, top - 0.22, shaftNorth - 0.13), V(wallX + 0.12, top, shaftNorth + shaftLength + 0.12), {
      k: 1.46,
    });
  }
}

function buildRelieving(layer) {
  // Reader, figs. 13–14. Outline and dimensions are approximate readings of published sections.
  const floor = approachRoof + 0.43;
  for (const { x0, width, z0, length } of niches) {
    const center = x0 + width / 2;
    const section = corbelProfile({ floorWidth: width, height: 1.54, start: 0.2, courses: 5, topWidth: 0.15 });
    tube(layer, V(center, floor, z0 + 0.07), V(center, floor, z0 + length - 0.07), section, { ring: 0.8, k: 1.24 });
  }
  const section = corbelProfile({ floorWidth: 0.78, height: 1.03, start: 0.15, courses: 4, topWidth: 0.15 });
  const from = foot
    .clone()
    .lerp(entrance, 0.17)
    .add(V(0, 2.28, 0));
  const to = foot
    .clone()
    .lerp(entrance, 0.015)
    .add(V(0, 2.28, 0));
  tube(layer, from, to, section, { ring: 1.16, k: 1.07 });

  // The survey also identifies a separate relieving corridor extending north of the shaft.
  tube(layer, V(shaftX, floor, shaftNorth - 3.7), V(shaftX, floor, shaftNorth), section, { ring: 0.83, k: 1.07 });
}

export function buildInterior({ passages, chambers, relieving }) {
  buildPassages(passages);
  buildChamber(chambers);
  buildRelieving(relieving);
}
