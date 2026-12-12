import { describe, expect, it } from 'vitest';

import { isFirstLiveOf } from './go-live.model.ts';

describe('isFirstLiveOf', () => {
  it('is first while nothing was ever live', () => {
    expect(isFirstLiveOf([])).toBe(true);
    expect(isFirstLiveOf([[{ status: 'draft' }]])).toBe(true);
    expect(isFirstLiveOf([[{ status: 'draft' }, { status: 'paused' }]])).toBe(false);
  });
});
