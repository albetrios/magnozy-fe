import { describe, expect, it } from 'vitest';

import { validateEditSearch } from './edit.search.ts';

describe('validateEditSearch', () => {
  it('reads the start row and the copy flag', () => {
    expect(validateEditSearch({ start: 'recipe-link', copy: '1' })).toEqual({
      start: 'recipe-link',
      copy: true,
    });
    expect(validateEditSearch({ copy: 'no' })).toEqual({
      start: undefined,
      copy: undefined,
    });
  });
});
