import { describe, expect, it } from 'vitest';

import { inboxSearchString, validateInboxSearch } from './inbox.search.ts';

describe('inbox search', () => {
  it('defaults to every conversation and no search', () => {
    expect(validateInboxSearch({})).toEqual({ filter: 'all', q: '' });
  });

  it('falls back to All for an unknown filter', () => {
    expect(validateInboxSearch({ filter: 'archived', q: 'ana' })).toEqual({
      filter: 'all',
      q: 'ana',
    });
  });

  it('leaves the defaults out of the URL', () => {
    expect(inboxSearchString({ filter: 'all', q: '' })).toBe('');
    expect(inboxSearchString({ filter: 'mine', q: 'ana' })).toBe('?filter=mine&q=ana');
  });
});
