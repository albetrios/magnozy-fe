import { describe, expect, it } from 'vitest';

import { recentPicksFor, withRecentPick } from './picker-recent.ts';

describe('recentPicksFor', () => {
  it("reads one picker's ids, newest first", () => {
    expect(recentPicksFor(['room:o5', 'team:o1', 'room:o2'], 'room')).toEqual([
      'o5',
      'o2',
    ]);
  });
});

describe('withRecentPick', () => {
  it('puts the pick first and drops its older copy', () => {
    expect(withRecentPick(['room:o2', 'room:o5'], 'room', 'o5')).toEqual([
      'room:o5',
      'room:o2',
    ]);
  });

  it('keeps 3 per picker and leaves other pickers alone', () => {
    expect(
      withRecentPick(['room:o1', 'team:o9', 'room:o2', 'room:o3'], 'room', 'o4'),
    ).toEqual(['room:o4', 'room:o1', 'team:o9', 'room:o2']);
  });

  it('keeps 60 in all', () => {
    const many = Array.from({ length: 60 }, (_, index) => `p${index}:x`);
    expect(withRecentPick(many, 'room', 'o1')).toHaveLength(60);
  });
});
