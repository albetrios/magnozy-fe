import { describe, expect, it } from 'vitest';

import { START_OPTIONS } from '../../start-catalog.ts';
import {
  groupByPlace,
  nextRowIndex,
  placeOfKey,
  scratchCount,
  searchOptions,
} from './start-picker.model.ts';

describe('start picker model', () => {
  it('maps keys 1–7 to places', () => {
    expect(placeOfKey('1')).toBe('post');
    expect(placeOfKey('7')).toBe('other');
    expect(placeOfKey('8')).toBeNull();
    expect(placeOfKey('a')).toBeNull();
  });

  it('searches the row text, case-blind', () => {
    const found = searchOptions('  STORY ', (option) => option.id);
    expect(found.map((option) => option.id)).toContain('story_reply');
    expect(searchOptions('', (option) => option.id)).toEqual([]);
  });

  it('groups results by place in tab order', () => {
    const groups = groupByPlace(
      START_OPTIONS.filter((option) => option.id.startsWith('tag')),
    );
    expect(groups.map((group) => group.place)).toEqual(['other']);
  });

  it('counts the from-scratch rows of a place', () => {
    expect(scratchCount('post')).toBe(2);
    expect(scratchCount('dms')).toBe(6);
    expect(scratchCount('other')).toBe(2);
  });

  it('moves through the rows', () => {
    expect(nextRowIndex('ArrowDown', 0, 3)).toBe(1);
    expect(nextRowIndex('ArrowDown', 2, 3)).toBe(2);
    expect(nextRowIndex('ArrowUp', 0, 3)).toBe('search');
    expect(nextRowIndex('End', 0, 3)).toBe(2);
    expect(nextRowIndex('Tab', 0, 3)).toBeNull();
  });
});
