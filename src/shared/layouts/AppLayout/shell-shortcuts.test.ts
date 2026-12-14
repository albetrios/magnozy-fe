import { describe, expect, it } from 'vitest';

import { navShortcut } from './shell-shortcuts.ts';

function key(value: string, extra: Partial<KeyboardEvent> = {}) {
  return {
    key: value,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    defaultPrevented: false,
    ...extra,
  };
}

describe('navShortcut (D25)', () => {
  it('maps 1–4 to the four nav items', () => {
    expect(navShortcut(key('1'), 4)).toBe(0);
    expect(navShortcut(key('4'), 4)).toBe(3);
  });

  it('retires G and ignores 5–9 and 0', () => {
    expect(navShortcut(key('g'), 4)).toBeNull();
    expect(navShortcut(key('G'), 4)).toBeNull();
    expect(navShortcut(key('5'), 4)).toBeNull();
    expect(navShortcut(key('0'), 4)).toBeNull();
  });

  it('ignores an item the nav does not have', () => {
    expect(navShortcut(key('3'), 2)).toBeNull();
  });

  it('ignores modified or already-handled keys', () => {
    expect(navShortcut(key('1', { metaKey: true }), 4)).toBeNull();
    expect(navShortcut(key('1', { ctrlKey: true }), 4)).toBeNull();
    expect(navShortcut(key('1', { altKey: true }), 4)).toBeNull();
    expect(navShortcut(key('1', { shiftKey: true }), 4)).toBeNull();
    expect(navShortcut(key('1', { defaultPrevented: true }), 4)).toBeNull();
  });
});
