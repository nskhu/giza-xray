import { Vector3 } from 'three';
import { centred, rect } from '../../geometry/frames.js';
import { tube, tubePath } from '../../geometry/builders.js';

const V = (x, y, z) => new Vector3(x, y, z);

/** Entrance, descending and ascending passages, the level passage to the Queen's Chamber and the robbers' tunnel. */
export function buildPassages({ passages }, S, L) {
  const { width, height } = S.passage;
  const section = rect(width, height);

  tube(passages, L.entrance, L.pitchEnd, section);
  tube(passages, L.pitchEnd, L.levelEnd, rect(...S.descending.horizontalSection));

  // Blind passage leaving the south wall of the subterranean chamber.
  const blindStart = L.blindStart;
  tube(
    passages,
    blindStart,
    blindStart.clone().add(V(0, 0, S.subterranean.blindPassage)),
    rect(S.subterranean.blindSection, S.subterranean.blindSection),
    { ring: 2 },
  );

  // Ascending passage with the three granite plugs highlighted at its foot.
  tube(passages, L.junction, L.galleryFoot, section);
  let from = L.junction.clone();
  for (const plug of S.junction.plugs) {
    const to = from.clone().addScaledVector(L.up, plug);
    tube(passages, from, to, section, { ring: plug, k: 2.4 });
    from = to;
  }

  // Level passage to the Queen's Chamber: the floor steps down 0.6 m at 33 m, so the roof stays level.
  tube(passages, L.galleryFoot, L.stepStart, rect(width, S.horizontalPassage.heightLow));
  tubePath(passages, L.horizontalPath, rect(width, S.horizontalPassage.heightHigh));
  passages.seg(L.stepStart, L.horizontalPath[0], { k: 1.8 });

  // Al-Mamun's forced tunnel: straight south, then diagonally east (and very slightly down) to meet the ascending passage above the plugs.
  const rt = S.robbersTunnel;
  const t0 = V(rt.eastOffset, rt.height, L.faceZ(rt.height + rt.section));
  const t1 = t0.clone().add(V(0, 0, rt.straightRun));
  const t2 = L.junction.clone().addScaledVector(L.up, S.junction.plugs.reduce((a, b) => a + b, 0) + 0.5);
  tubePath(
    passages,
    [t0, t1, t2],
    centred(rt.section, rt.section).map(([a, b]) => [a, b + rt.section / 2]),
    { ring: 2.5, k: 0.7 },
  );
}
