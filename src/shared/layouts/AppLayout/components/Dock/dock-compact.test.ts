import { describe, expect, it } from 'vitest';

import { type DockScroll, nextDockScroll } from './dock-compact.ts';

const START: DockScroll = { compact: false, run: 0, lastY: 0 };

describe('nextDockScroll (launch H:4824)', () => {
  it('compacts after more than 8px of downward scroll past y 24', () => {
    expect(nextDockScroll({ ...START, lastY: 30 }, 40, 1000).compact).toBe(true);
  });

  it('stays open near the top', () => {
    expect(nextDockScroll(START, 20, 1000).compact).toBe(false);
  });

  it('restores after 8px of upward scroll', () => {
    const compact: DockScroll = { compact: true, run: 20, lastY: 300 };
    expect(nextDockScroll(compact, 290, 1000).compact).toBe(false);
  });

  it('restores at either end', () => {
    const compact: DockScroll = { compact: true, run: 20, lastY: 300 };
    expect(nextDockScroll(compact, 1000, 1000).compact).toBe(false);
    expect(nextDockScroll(compact, 0, 1000).compact).toBe(false);
  });
});
