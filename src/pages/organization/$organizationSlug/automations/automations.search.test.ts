import { describe, expect, it } from 'vitest';

import { validateAutomationsSearch } from './automations.search.ts';

describe('validateAutomationsSearch', () => {
  it('keeps known values', () => {
    expect(
      validateAutomationsSearch({
        status: 'live',
        health: 'degraded',
        sort: 'name',
        q: ' link ',
      }),
    ).toEqual({
      status: 'live',
      health: 'degraded',
      sort: 'name',
      q: 'link',
      trigger_type: undefined,
    });
  });

  it('drops unknown values and the default sort', () => {
    expect(validateAutomationsSearch({ status: 'nope', sort: 'newest', q: '' })).toEqual({
      status: undefined,
      health: undefined,
      sort: undefined,
      q: undefined,
      trigger_type: undefined,
    });
  });

  it('reads a comma list of trigger types', () => {
    expect(
      validateAutomationsSearch({ trigger_type: 'comment,bogus,dm_keyword' })
        .trigger_type,
    ).toEqual(['comment', 'dm_keyword']);
  });
});
