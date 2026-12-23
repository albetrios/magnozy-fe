import { describe, expect, it } from 'vitest';

import { shellNavCounts } from './shell-counts.ts';

describe('shellNavCounts', () => {
  it('counts live automations on Automations and unread on Inbox', () => {
    expect(shellNavCounts(3, 5)).toEqual({
      automations: { count: 3, kind: 'live' },
      inbox: { count: 5, kind: 'unread' },
    });
  });

  it('draws no live badge while the account is paused (AU-S1)', () => {
    expect(shellNavCounts(3, 5, { accountPaused: true })).toEqual({
      inbox: { count: 5, kind: 'unread' },
    });
  });

  it('draws no badge for a number that is not known', () => {
    expect(shellNavCounts(undefined, undefined)).toEqual({});
  });
});
