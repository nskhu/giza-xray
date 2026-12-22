import { expect, it } from 'vitest';
import { DEFAULT_PYRAMID, PYRAMIDS } from '../src/pyramids/index.js';
import { CHAMBER_COFFINS, DETACHED_LIDS, GREATER_CHAMBERS, PASSAGE_COFFINS } from '../src/pyramids/serapeum/survey.js';

it('keeps the north chambers clear of the entrances and the rough coffer before the bend', () => {
  for (const room of GREATER_CHAMBERS.filter((r) => r.side < 0)) {
    for (const [x, width] of [
      [55, 4],
      [70, 2.7],
      [87, 2.65],
    ]) {
      expect(Math.abs(room.x - x)).toBeGreaterThan((room.width + width) / 2);
    }
  }
  const chest = PASSAGE_COFFINS.find((c) => c.id === 'unfinished-coffer');
  expect(chest.x - chest.length / 2).toBeGreaterThan(-16);
  expect(Math.abs(chest.z + 22) + chest.width / 2).toBeLessThan(3.45 / 2);
});

it('keeps Khufu as the default and the Serapeum sixth', () => {
  expect(DEFAULT_PYRAMID.id).toBe('khufu');
  expect(PYRAMIDS.slice(0, 6).map((p) => p.id)).toEqual(['khufu', 'sphinx', 'bent', 'djoser', 'red', 'serapeum']);
});

it('provides individual destinations for the chests and detached lids', () => {
  const model = PYRAMIDS[5].build();
  try {
    const objects = [...CHAMBER_COFFINS, ...PASSAGE_COFFINS, ...DETACHED_LIDS];
    const cards = model.pois.filter((p) => p.layer === 'sarcophagi');
    expect(cards).toHaveLength(26);
    for (const o of objects) {
      const card = cards.find((p) => p.id === o.id);
      expect(card.pos.x).toBe(o.x);
      expect(card.pos.z).toBe(o.z);
      expect(card.pos.y).toBeGreaterThan(o.floor);
      expect(card.source).toBe(o.source);
    }
    expect(CHAMBER_COFFINS.find((o) => o.id === 'amasis')).toMatchObject({
      length: 3.8,
      width: 2.5,
      height: 2.4,
      lidHeight: 0,
      room: { name: 'Y' },
    });
  } finally {
    model.dispose();
  }
});
