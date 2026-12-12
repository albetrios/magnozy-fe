import { describe, expect, it } from 'vitest';

import type { ChannelAccount } from '../../automation-contracts.ts';
import { pickCurrentAccount } from './useCurrentChannelAccount.ts';

const account = (
  id: string,
  status: ChannelAccount['status'] = 'connected',
): ChannelAccount => ({
  id,
  handle: id,
  status,
  connectionId: 'chc_x',
});

describe('pickCurrentAccount', () => {
  it('keeps the device pick when it is still connected', () => {
    expect(pickCurrentAccount([account('a'), account('b')], 'b')?.id).toBe('b');
  });

  it('falls back to the first usable account', () => {
    expect(pickCurrentAccount([account('a', 'revoked'), account('b')], 'gone')?.id).toBe(
      'b',
    );
  });

  it('answers null when there is no account', () => {
    expect(pickCurrentAccount([], null)).toBeNull();
  });
});
