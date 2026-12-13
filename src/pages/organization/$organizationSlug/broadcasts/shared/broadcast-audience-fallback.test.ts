import { describe, expect, it } from 'vitest';

import {
  fixtureSegmentIdOf,
  fixtureSegments,
  fixtureSegmentTree,
  tagsFromContacts,
} from './broadcast-audience-fallback.ts';
import { tagsTree } from './broadcast-status.ts';

describe('broadcast-audience-fallback', () => {
  it('names three fixture segments with their trees', () => {
    const segments = fixtureSegments();
    expect(segments).toHaveLength(3);
    for (const segment of segments) {
      expect(segment.name).not.toBe('');
      expect(fixtureSegmentTree(segment.id)).toEqual(segment.conditions);
    }
  });

  it('maps a fixture tree back to its id, and nothing else', () => {
    const [first] = fixtureSegments();
    expect(fixtureSegmentIdOf(first?.conditions ?? null)).toBe(first?.id);
    expect(fixtureSegmentTree('seg_real')).toBeNull();
    expect(fixtureSegmentIdOf(null)).toBeNull();
    // A plain tag pick is not mistaken for the VIP segment.
    expect(fixtureSegmentIdOf(tagsTree(['vip']))).toBeNull();
  });

  it('counts the tags on contacts, most used first', () => {
    expect(
      tagsFromContacts([{ tags: ['vip', 'launch'] }, { tags: ['launch', 'launch'] }, {}]),
    ).toEqual([
      { tag: 'launch', contact_count: 2 },
      { tag: 'vip', contact_count: 1 },
    ]);
  });
});
