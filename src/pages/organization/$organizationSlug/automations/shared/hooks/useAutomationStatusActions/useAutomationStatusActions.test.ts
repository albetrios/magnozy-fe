import { describe, expect, it } from 'vitest';

import { lockSecondsLeft } from './useAutomationStatusActions.ts';

describe('lockSecondsLeft', () => {
  it('is 0 with no lock', () => {
    expect(lockSecondsLeft(undefined, 5_000)).toBe(0);
  });

  it('rounds the remaining time up to whole seconds', () => {
    expect(lockSecondsLeft(1_000, 1_500)).toBe(10);
    expect(lockSecondsLeft(1_000, 10_100)).toBe(1);
  });

  it('frees the automation after 10 seconds', () => {
    expect(lockSecondsLeft(1_000, 11_000)).toBe(0);
  });
});
