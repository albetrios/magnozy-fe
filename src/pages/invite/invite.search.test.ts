import { describe, expect, it } from 'vitest';

import { validateInviteSearch } from './invite.search.ts';

describe('validateInviteSearch', () => {
  it('keeps a string token', () => {
    expect(validateInviteSearch({ token: 'sec-123' })).toEqual({ token: 'sec-123' });
  });

  it('drops a missing, empty or non-string token', () => {
    expect(validateInviteSearch({})).toEqual({});
    expect(validateInviteSearch({ token: '' })).toEqual({});
    expect(validateInviteSearch({ token: 42 })).toEqual({});
  });
});
