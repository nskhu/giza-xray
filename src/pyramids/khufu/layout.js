import { V } from '../../geometry/frames.js';

const rad = (deg) => (deg * Math.PI) / 180;

/**
 * Resolve every key point of the interior from the survey figures.
 * Pure function: no scene objects, so it can be unit-tested.
 *
 * @param {typeof import('./survey.js').SURVEY} S
 */
export function computeLayout(S) {
  const { halfBase, height } = S.pyramid;
  const faceZ = (y) => -halfBase * (1 - y / height); // north face at height y
  const axisX = S.entrance.eastOffset;

  // ---- entrance, descending passage, subterranean chamber ----------------
  const aD = rad(S.descending.angle);
  const down = V(0, -Math.sin(aD), Math.cos(aD));
  const entrance = V(axisX, S.entrance.height, faceZ(S.entrance.height));
  const junction = entrance.clone().addScaledVector(down, S.descending.toJunction);
  const pitchEnd = junction.clone().addScaledVector(down, S.descending.bedrockRun);
  const levelEnd = pitchEnd.clone().add(V(0, 0, S.descending.horizontalRun));

  const sub = S.subterranean;
  const subMax = V(axisX + sub.eastOverhang, levelEnd.y + sub.height, levelEnd.z + sub.northSouth);
  const subMin = V(subMax.x - sub.eastWest, levelEnd.y, levelEnd.z);

  // ---- ascending passage and Grand Gallery --------------------------------
  const aA = rad(S.ascending.angle);
  const up = V(0, Math.sin(aA), Math.cos(aA));
  const galleryFoot = junction.clone().addScaledVector(up, S.ascending.length);

  const aG = rad(S.gallery.angle);
  const along = V(0, Math.sin(aG), Math.cos(aG));
  const galleryTop = galleryFoot.clone().addScaledVector(along, S.gallery.length);
  const stepFront = galleryFoot.clone().addScaledVector(along, S.gallery.floorLength);

  // ---- Queen's Chamber ----------------------------------------------------
  const q = S.queens;
  const queensFloor = galleryFoot.y - S.horizontalPassage.stepDrop;
  // [E] Align the east edge of the doorway with the east wall. The ridge remains at z = 0.
  const eastWall = axisX + S.passage.width / 2;
  const queens = {
    floor: queensFloor,
    centerX: eastWall - q.eastWest / 2,
    min: V(eastWall - q.eastWest, queensFloor, -q.northSouth / 2),
    max: V(eastWall, queensFloor + q.wallHeight, q.northSouth / 2),
  };
  // High section of the passage at gallery level, then a step down to the chamber floor.
  const stepStart = V(axisX, galleryFoot.y, galleryFoot.z + S.horizontalPassage.stepAt);
  const horizontalPath = [V(axisX, queensFloor, stepStart.z), V(axisX, queensFloor, queens.min.z)];

  // ---- antechamber and King's Chamber -------------------------------------
  const k = S.kings;
  const a = S.antechamber;
  const kingsNorth = k.northWallZ;
  const kingsEast = k.eastWallX;
  const kings = {
    coffer: V(
      kingsEast - k.length + k.cofferWestOffset + k.coffer.outer[1] / 2,
      k.floorLevel,
      kingsNorth + k.cofferNorthOffset + k.coffer.outer[0] / 2,
    ),
    min: V(kingsEast - k.length, k.floorLevel, kingsNorth),
    max: V(kingsEast, k.floorLevel + k.height, kingsNorth + k.width),
  };
  const anteStart = a.northEndZ;
  const anteEnd = anteStart + a.length;
  const greatStepHeight = k.floorLevel - stepFront.y;

  // ---- relieving chambers (stacked above the roof beams) ------------------
  const r = S.relieving;
  const relieving = [];
  const pad = (r.eastWest - k.length) / 2; // relieving chambers are slightly wider than the King's Chamber
  let floor = kings.max.y + r.slab;
  for (const h of r.heights) {
    relieving.push({ floor, ceiling: floor + h, pad });
    floor += h + r.slab;
  }

  return {
    halfBase,
    height,
    axisX,
    faceZ,
    entrance,
    junction,
    pitchEnd,
    levelEnd,
    down,
    up,
    along,
    sub: { min: subMin, max: subMax },
    blindStart: V(axisX + sub.blindOffsetX, subMin.y, subMax.z),
    galleryFoot,
    galleryTop,
    stepFront,
    greatStepHeight,
    queens,
    stepStart,
    horizontalPath,
    kings,
    anteStart,
    anteEnd,
    relieving,
  };
}
