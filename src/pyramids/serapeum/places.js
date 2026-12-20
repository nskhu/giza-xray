import { V } from '../../geometry/frames.js';
import {
  CHAMBER_COFFINS,
  PASSAGE_COFFINS,
  DETACHED_LIDS,
  MINISTRY,
  MARIETTE,
  DODSON,
  FLOOR,
  LESSER_FLOOR,
  LESSER_X,
} from './survey.js';

export function places() {
  const view = (id, name, layer, pos, dist, direction, note, source = MINISTRY, major = false) => ({
    id,
    name,
    layer,
    pos,
    dist,
    direction: direction.normalize(),
    note,
    source,
    major,
    labelRange: Math.min(95, dist * 2),
    confidence: 'Documented layout, schematic coordinates and depths',
  });
  const objects = [...CHAMBER_COFFINS, ...PASSAGE_COFFINS, ...DETACHED_LIDS].sort(
    (a, b) => Number(a.source === MARIETTE) - Number(b.source === MARIETTE),
  );
  return [
    view(
      'plan',
      'Gallery Plan',
      'greater',
      V(12, FLOOR, 0),
      243,
      V(0, 1, 0.001),
      'The sacred Apis bulls of Memphis were buried here over many centuries. Follow the violet Lesser Vaults and the longer blue Greater Vaults. North is up in this view.',
    ),
    view(
      'greater',
      'Greater Vaults',
      'greater',
      V(-34, FLOOR + 2, 0),
      33,
      V(1, 0.36, 0.16),
      'Burial chambers open off both sides of this long passage. In many chambers the floor drops below the gallery, with a deeper recess for a stone sarcophagus.',
      MARIETTE,
      true,
    ),
    view(
      'lesser',
      'Lesser Vaults',
      'lesser',
      V(LESSER_X, LESSER_FLOOR + 1, 15),
      80,
      V(0.85, 1, 0.18),
      'This earlier gallery brought successive Apis burials together underground. The model outlines the side chambers without assigning the later monumental stone coffins to them.',
      MARIETTE,
      true,
    ),
    view(
      'early',
      'Isolated Tombs',
      'early',
      V(122, -4, 0),
      66,
      V(1, 1, 0.2),
      'Before the shared galleries, individual tombs held Apis burials. These separate chambers illustrate that early phase. Their spacing is approximate.',
      MARIETTE,
    ),
    view(
      'approach',
      'Entrance Ramp',
      'entrances',
      V(77, -4.6, -38),
      54,
      V(0.4, 1, 0.85),
      'Ramps and passages linked the burial galleries to the surface. The reconstructed slopes illustrate changes of level. The individual steps are schematic.',
      MARIETTE,
      true,
    ),
    view(
      'service',
      'Service Passage',
      'entrances',
      V(8, FLOOR + 1, -22),
      42,
      V(-1, 0.65, 0.28),
      'This passage runs beside the main gallery. Look near the turn for the unfinished granite chest. Its separate lid may have remained near the entrance.',
      DODSON + 19,
    ),
    ...objects.map((o) => ({
      id: o.id,
      name: o.name,
      layer: 'sarcophagi',
      pos: V(o.x, o.floor + (o.height + (o.lidHeight || 0)) / 2, o.z),
      dist: Math.max(o.length * 2.55, 7),
      direction: V(1, 1.1, o.room ? -0.72 * o.room.side : 0.7).normalize(),
      labelRange: 41,
      labelLift: 48,
      note: o.note,
      source: o.source,
      confidence: o.confidence ?? 'Recorded lid, schematic size and position',
      citation:
        o.source === MARIETTE
          ? 'Auguste Mariette, The Serapeum of Memphis, appendix F. English machine translation.'
          : undefined,
    })),
  ];
}
