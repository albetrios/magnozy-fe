import { describe, expect, it } from 'vitest';

import { audienceSearchString, validateAudienceSearch } from './audience.search.ts';

describe('audience search', () => {
  it('defaults to everyone, most recent first', () => {
    expect(validateAudienceSearch({})).toEqual({
      q: '',
      tag: '',
      sort: 'recent',
      page: '',
    });
  });

  it('falls back to the default sort for an unknown one', () => {
    expect(validateAudienceSearch({ sort: 'followers', tag: 'vip' })).toMatchObject({
      sort: 'recent',
      tag: 'vip',
    });
  });

  it('leaves the defaults out of the URL', () => {
    expect(audienceSearchString(validateAudienceSearch({}))).toBe('');
    expect(
      audienceSearchString({ q: 'ana', tag: 'vip', sort: 'username', page: 'c1' }),
    ).toBe('?q=ana&tag=vip&sort=username&page=c1');
  });
});
