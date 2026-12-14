import { describe, expect, it } from 'vitest';

import { broadcastsSearchString, validateBroadcastsSearch } from './broadcasts.search.ts';

describe('broadcasts.search', () => {
  it('defaults and falls back on bad values', () => {
    expect(validateBroadcastsSearch({})).toEqual({
      status: 'all',
      q: '',
      recipientFilter: 'all',
    });
    expect(validateBroadcastsSearch({ status: 'nope', q: 'spring' })).toEqual({
      status: 'all',
      q: 'spring',
      recipientFilter: 'all',
    });
  });

  it('writes only what differs from the defaults', () => {
    expect(broadcastsSearchString({ status: 'all', q: '' })).toBe('');
    expect(broadcastsSearchString({ status: 'sent', q: 'drop' })).toBe(
      '?status=sent&q=drop',
    );
    expect(broadcastsSearchString({ status: 'all', q: '', recipientFilter: 'all' })).toBe(
      '',
    );
    expect(
      broadcastsSearchString({ status: 'all', q: '', recipientFilter: undefined }),
    ).toBe('');
    expect(
      broadcastsSearchString({ status: 'all', q: '', recipientFilter: 'replied' }),
    ).toBe('?recipientFilter=replied');
  });
});
