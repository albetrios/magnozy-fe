import { describe, expect, it } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

import type { ConnectResult } from './connect-api.ts';
import {
  afterGrant,
  errorKindOf,
  handleOf,
  initialPick,
  splitPick,
} from './connect-model.ts';

const refusal = (reason: string, extra: object = {}) =>
  new HttpError('refused', 422, '/x', 'POST', { error: { reason, ...extra } });

const result = (over: Partial<ConnectResult>): ConnectResult => ({
  outcome: 'connected',
  connectionId: 'chc_1',
  accounts: [],
  reconnectedCount: 0,
  ...over,
});

describe('connect model', () => {
  it('maps refusals to error variants', () => {
    expect(errorKindOf(refusal('provider_no_accounts_shared'))).toBe('noacct');
    expect(
      errorKindOf(
        refusal('provider_permissions_missing', {
          missing_permissions: ['instagram_business_manage_messages'],
        }),
      ),
    ).toBe('msgs');
    expect(errorKindOf(refusal('provider_permissions_missing'))).toBe('perm');
    expect(errorKindOf(refusal('channel_connect_state_invalid'))).toBe('expired');
    expect(errorKindOf(new Error('boom'))).toBe('failed');
  });

  it('skips Choose for one free account', () => {
    const free = {
      providerAccountId: '1',
      username: 'a',
      pictureUrl: null,
      state: 'free' as const,
    };
    expect(afterGrant(result({ accounts: [free] }))).toEqual({
      next: 'connecting',
      ids: ['1'],
    });
    expect(
      afterGrant(result({ accounts: [free, { ...free, providerAccountId: '2' }] })),
    ).toEqual({
      next: 'choose',
    });
    expect(afterGrant(result({ outcome: 'cancelled' }))).toEqual({
      next: 'error',
      kind: 'cancel',
    });
    expect(
      afterGrant(result({ accounts: [{ ...free, state: 'connected_elsewhere' }] })),
    ).toMatchObject({ next: 'error', kind: 'oneelse' });
    expect(
      afterGrant(result({ accounts: [{ ...free, state: 'connected_here' }] })),
    ).toMatchObject({
      kind: 'nonew',
    });
  });

  it('shows the free accounts even when the server says reconnected (bug 7)', () => {
    const free = {
      providerAccountId: '1',
      username: 'a',
      pictureUrl: null,
      state: 'free' as const,
    };
    expect(
      afterGrant(
        result({ outcome: 'reconnected', reconnectedCount: 0, accounts: [free] }),
      ),
    ).toEqual({ next: 'connecting', ids: ['1'] });
    expect(
      afterGrant(
        result({
          outcome: 'reconnected',
          reconnectedCount: 0,
          accounts: [free, { ...free, providerAccountId: '2' }],
        }),
      ),
    ).toEqual({ next: 'choose' });
    expect(
      afterGrant(
        result({
          outcome: 'reconnected',
          reconnectedCount: 2,
          accounts: [{ ...free, state: 'connected_here' }],
        }),
      ),
    ).toEqual({ next: 'reconnected', count: 2 });
  });

  it('only repairs on a reconnect: another free account is never added unasked (bug 8)', () => {
    const account = {
      providerAccountId: '1',
      username: 'a',
      pictureUrl: null,
      state: 'connected_here' as const,
    };
    const free = { ...account, providerAccountId: '2', state: 'free' as const };
    const answer = result({
      outcome: 'reconnected',
      reconnectedCount: 1,
      accounts: [account, free],
    });
    expect(afterGrant(answer, true)).toEqual({ next: 'reconnected', count: 1 });
    // A normal connect of the same business still adds the free one (bug 7).
    expect(afterGrant(answer)).toEqual({ next: 'connecting', ids: ['2'] });
    // Nothing repaired: the free one is offered, not added.
    expect(afterGrant({ ...answer, reconnectedCount: 0 }, true)).toEqual({
      next: 'choose',
    });
  });

  it('ticks the free accounts and splits at 10', () => {
    const free = {
      providerAccountId: '1',
      username: null,
      pictureUrl: null,
      state: 'free' as const,
    };
    expect(
      initialPick([free, { ...free, providerAccountId: '2', state: 'connected_here' }]),
    ).toEqual(['1']);
    const ids = Array.from({ length: 12 }, (_, at) => String(at));
    expect(splitPick(ids).later).toEqual(['10', '11']);
    expect(handleOf({ username: 'nora', providerAccountId: '1' })).toBe('@nora');
  });
});
