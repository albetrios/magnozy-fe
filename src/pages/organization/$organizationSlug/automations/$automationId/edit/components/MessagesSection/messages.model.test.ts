import { describe, expect, it } from 'vitest';

import { nextWait, shownWait } from './messages.model.ts';

describe('messages model', () => {
  it('cycles the waits', () => {
    expect(nextWait(0)).toBe(1);
    expect(nextWait(60)).toBe(1380);
    expect(nextWait(1380)).toBe(0);
  });

  it('rounds an off-cycle wait up', () => {
    expect(shownWait(3)).toBe(5);
    expect(shownWait(5000)).toBe(1380);
  });
});
