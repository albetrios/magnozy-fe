import { describe, expect, it } from 'vitest';

import { validateCallbackErrorSearch } from './callback-error.search.ts';

describe('validateCallbackErrorSearch', () => {
  it('keeps a known reason', () => {
    expect(validateCallbackErrorSearch({ reason: 'access_denied' })).toEqual({
      reason: 'access_denied',
    });
    expect(validateCallbackErrorSearch({ reason: 'invalid_state' })).toEqual({
      reason: 'invalid_state',
    });
  });

  it('drops an unknown or missing reason', () => {
    expect(validateCallbackErrorSearch({ reason: '<script>' })).toEqual({});
    expect(validateCallbackErrorSearch({})).toEqual({});
  });
});
