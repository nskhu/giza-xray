import { box } from '../../geometry/builders.js';
import { translucentFaces } from '../../geometry/faces.js';
import { V, squareRing } from '../../geometry/frames.js';
import { bodyHalfWidth, bodySection } from './body.js';
import { profile } from './head.js';

// Lehner pp. 169-170 [M]. The reef surface rises 3.70 m at the rump,
// falling to 0.65-1.09 m at the paws. Interpolate the dip and flatten toward the forepaws.
export function reefHeight(x, z) {
  const t = Math.max(0, Math.min(1, (x + 35) / (15.6 + 35)));
  const paw = 0.87 - 0.22 * Math.max(-1, Math.min(1, z / 7.1));
  return (1 - t) * (3.7 - 0.043 * z) + t * paw;
}
// Gauri 1984, figs. 3A-C. Six beds, about 10 m total. Individual splits [E].
const bedBoundaries = [0, 1.95, 3.75, 5.4, 6.9, 8.6, 9.9];
const waterLevel = (15 + 15.5) / 2 - 20; // Sharafeldin et al. 2019 [D]
const angles = (count) => Array.from({ length: count }, (_, i) => (i * Math.PI * 2) / count);

function buildContacts(strata) {
  for (const offset of bedBoundaries) {
    // Upper contacts dip more gently. Intersect each with the sculpted body.
    const elevation = (x, z) => 1.7 + offset + (reefHeight(x, z) - 1.7) * (1 - 0.035 * offset);
    const north = [];
    const south = [];
    function closeContact() {
      if (north.length > 1) strata.poly([...north, ...south.reverse()], true, { k: offset === 0 ? 0.66 : 0.32 });
      north.length = 0;
      south.length = 0;
    }
    for (let x = -35; x <= 19; x += 0.25) {
      const { height } = bodySection(x);
      if (elevation(x, 0) >= height) {
        closeContact();
        continue;
      }
      for (const sign of [-1, 1]) {
        let z = 0;
        for (let pass = 0; pass < 3; pass++) {
          z = sign * bodyHalfWidth(x, Math.min(height, elevation(x, z))) * 0.94;
        }
        (sign < 0 ? north : south).push(V(x, Math.min(height, elevation(x, z)), z));
      }
      if (x % 4 === 0) strata.seg(north.at(-1), south.at(-1), { k: 0.15, fine: true });
    }
    closeContact();
  }
  for (const center of [-5.1, 5.1]) {
    const paw = angles(64).map((angle) => {
      const x = 26 + 10.4 * Math.cos(angle);
      const z = center + 2 * Math.sin(angle);
      return V(x, reefHeight(x, z), z);
    });
    strata.poly(paw, true, { k: 0.45 });
  }

  // Akhet base, neck transition and four softer partings [E] inside the head.
  for (const y of [11.6, 14.4, 15.4, 16.3, 17.3, 18.3]) {
    const [, west, east, width] = profile(y);
    const contact = angles(48).map((angle) => {
      const x = (west + east) / 2 + (east - west) * 0.45 * Math.cos(angle);
      const z = width * 0.9 * Math.sin(angle);
      return V(x, y - 0.02 * (x - 10 + z), z);
    });
    strata.poly(contact, true, { k: 0.17 });
  }
}

function buildSubsurface(bedrock, water) {
  // Display bounds of the cutaway, independent of geological contacts.
  box(bedrock, V(-39, -8, -12.5), V(39, 0, 12.5), { k: 0.36 });
  for (let x = -36; x <= 36; x += 4) {
    for (const z of [-12.5, 12.5]) {
      bedrock.seg(V(x, 0, z), V(x - 2, -8, z), { k: 0.17, fine: true });
    }
  }
  const corners = squareRing(39, 12.5, waterLevel);
  water.poly(corners, true, { k: 0.7 });
  for (let z = -10; z <= 10; z += 2) {
    water.seg(V(-39, waterLevel, z), V(39, waterLevel, z), { k: 0.17 });
  }
  const vertices = corners.map((p) => ({ p, c: [0.001, 0.016, 0.025] }));
  const [a, b, c, d] = vertices;
  translucentFaces(water, [
    [a, b, c],
    [a, c, d],
  ]);
}

function surveyMarker(anomalies, center) {
  // An uncertainty halo on the floor avoids assigning a void depth or volume.
  const arc = angles(48);
  const ring = arc.map((angle) => center.clone().add(V(2 * Math.cos(angle), 0, 2 * Math.sin(angle))));
  const triangles = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    if (i % 2 === 0) anomalies.seg(a, b, { k: 1.6 });
    triangles.push([
      { p: center, c: [0.18, 0.04, 0.16] },
      { p: a, c: [0, 0, 0] },
      { p: b, c: [0, 0, 0] },
    ]);
  }
  translucentFaces(anomalies, triangles);
}

// 2001 north forepaw radar profiles, figs. 2-3. Two distinct reflectors.
// [E] Along-paw registration and interpolation. End the surfaces at the survey edge.
function radarProfiles(radar) {
  for (const lower of [false, true]) {
    const outer = lower ? -3 : -2;
    const inner = lower ? -4.1 : -3.5;
    const points = [V(28.5, outer, -14), V(31.5, outer, -14), V(31.5, inner, -8), V(28.5, inner, -8)];
    const [a, b, c, d] = points.map((p) => ({ p, c: [0.074, 0.012, 0.13] }));
    translucentFaces(radar, [
      [a, b, c],
      [a, c, d],
    ]);
    for (let i = 0; i <= 6; i++) {
      radar.seg(points[0].clone().lerp(points[3], i / 6), points[1].clone().lerp(points[2], i / 6), { k: 0.64 });
    }
  }
}

export function buildGeology({ strata, bedrock, water, anomalies, shafts, radar }) {
  radarProfiles(radar);
  buildContacts(strata);
  buildSubsurface(bedrock, water);
  const marker = V(28, 0.05, 0);
  surveyMarker(anomalies, marker);

  // The published account gives direction but no precise dip or endpoint.
  const collar = V(34, 0, 8.1);
  const end = V(32, -3.6, 4.6);
  const radius = 0.0508; // [M] four-inch diameter, Dolphin
  const axis = end.clone().sub(collar).normalize();
  const side = axis
    .clone()
    .cross(V(0, 1, 0))
    .normalize();
  const up = axis.clone().cross(side);
  shafts.poly(
    angles(20).map((angle) =>
      collar
        .clone()
        .addScaledVector(side, radius * Math.cos(angle))
        .addScaledVector(up, radius * Math.sin(angle)),
    ),
    true,
    { k: 1.4 },
  );
  for (let i = 0; i < 20; i += 2) {
    shafts.track.seg(collar.clone().lerp(end, i / 20), collar.clone().lerp(end, (i + 1) / 20), { k: 1.7 });
  }
  return [
    {
      id: 'reef',
      name: 'Reef limestone',
      layer: 'bedrock',
      pos: V(-31, 0, 6),
      dist: 34,
      direction: V(-0.55, 0.14, 1).normalize(),
      confidence: 'Measured heights',
      note: 'Member I forms the enclosure floor and rises about 3.70 m at the rump and 0.65 to 1.09 m near the paws. The block edges mark the cutaway limits.',
      source: 'https://aeraweb.org/geology-of-the-sphinx/',
    },
    {
      id: 'strata',
      name: 'Limestone beds',
      layer: 'strata',
      pos: V(-6, 6, 4),
      dist: 44,
      direction: V(0.1, 0.06, 1).normalize(),
      confidence: 'Estimated contacts',
      note: 'Six beds of Member II span about 10 m. Clay-rich bands weather faster. The neck and head occupy Member III, with four softer seams in the upper stone. Contact lines are interpolated.',
      source: 'https://www.hallofmaat.com/sphinx/geologic-study-of-the-sphinx/',
    },
    {
      id: 'groundwater',
      name: 'Water table',
      layer: 'water',
      pos: V(14, waterLevel, 10),
      dist: 44,
      direction: V(0.68, 0.19, 1).normalize(),
      confidence: 'Derived reference level',
      note: 'A 2019 study placed local groundwater 4.5 to 5 m below the base. The plane marks the midpoint in porous rock. Pumping and recharge shift this level.',
      source: 'https://gi.copernicus.org/articles/8/29/2019/gi-8-29-2019.html',
    },
    {
      id: 'paw-bore',
      name: '1978 test bore',
      layer: 'shafts',
      pos: collar.clone().lerp(end, 0.5),
      dist: 14,
      direction: V(1, 0.18, 0.1).normalize(),
      confidence: 'Estimated track',
      note: 'One of five 10.16 cm test bores ran diagonally beneath the south paw. Camera inspection found minor natural cracks. The path and depth are illustrative.',
      source: 'https://www.ldolphin.org/egypt/sphinx.html',
    },
    {
      id: 'radar',
      name: 'North paw radar',
      layer: 'radar',
      pos: V(30, -2.75, -11),
      dist: 14,
      direction: V(1, 0.36, -0.42).normalize(),
      confidence: 'Radar echoes, uncertain origin',
      note: 'A 2001 survey mapped two sloping reflectors north of the paw. The upper echo deepens from about 2 to 3.5 m. Apparent separation depends on radar velocity. The cause is unresolved.',
      citation: 'Oristaglio et al. (2005), Ground-penetrating radar surveys on the Giza Plateau. DOI 10.1190/1.2147873',
      source: 'https://www.growkudos.com/publications/10.1190%252F1.2147873/reader',
    },
    {
      id: 'seismic',
      name: 'Seismic signal',
      layer: 'anomalies',
      pos: marker,
      dist: 18,
      direction: V(0.48, 1, 0.13).normalize(),
      confidence: 'Unverified interpretation',
      note: 'A 1992 seismic study reported an anomaly between the paws. The halo marks the general area only. Its cause, depth and extent remain unconfirmed.',
      citation: 'Dobecki & Schoch (1992), Geoarchaeology 7, pp. 527-544. DOI 10.1002/gea.3340070603',
      source: 'https://www.robertschoch.com/sphinx.html',
    },
  ];
}
