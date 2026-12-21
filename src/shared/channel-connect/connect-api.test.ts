import { beforeEach, describe, expect, it, vi } from 'vitest';

import { finishConnect, pickAccounts } from './connect-api.ts';

const postMock = vi.fn();

vi.mock('@/core/http/api.ts', () => ({
  api: { post: (...args: unknown[]) => postMock(...args) },
}));

describe('finishConnect', () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it('reads each shared account name and follower count and the business name', async () => {
    postMock.mockResolvedValue({
      data: {
        outcome: 'connected',
        channel_connection: { id: 'chc_1', business_name: 'Nora Atelier' },
        accounts: [
          {
            provider_account_id: '178',
            username: 'nora.prints',
            name: 'Nora Prints',
            followers_count: 1204,
            profile_picture_url: null,
            state: 'free',
          },
          { provider_account_id: '179', username: 'nora.shop', state: 'connected_here' },
        ],
        reconnected_account_ids: [],
      },
    });
    const result = await finishConnect({ code: 'c', state: 's' });
    expect(postMock).toHaveBeenCalledWith(
      '/app/social/channel-connections/{provider}/callback',
      expect.objectContaining({ idempotencyKey: 'channel-connect:s' }),
    );
    expect(result.businessName).toBe('Nora Atelier');
    expect(result.connectionId).toBe('chc_1');
    expect(result.accounts).toEqual([
      {
        providerAccountId: '178',
        username: 'nora.prints',
        pictureUrl: null,
        state: 'free',
        displayName: 'Nora Prints',
        followers: 1204,
      },
      {
        providerAccountId: '179',
        username: 'nora.shop',
        pictureUrl: null,
        state: 'connected_here',
        displayName: null,
        followers: null,
      },
    ]);
  });

  it('answers no business name for a cancelled login', async () => {
    postMock.mockResolvedValue({ data: { outcome: 'cancelled' } });
    const result = await finishConnect({ state: 's', error: 'access_denied' });
    expect(result).toMatchObject({
      outcome: 'cancelled',
      connectionId: null,
      accounts: [],
      businessName: null,
    });
  });
});

describe('pickAccounts', () => {
  beforeEach(() => {
    postMock.mockReset();
    postMock.mockResolvedValue({ data: { results: [] } });
  });

  it('keys the pick by the Meta login, so a new login is never answered from the old one (bug 7)', async () => {
    await pickAccounts({ connectionId: 'chc_1', ids: ['2', '1'], loginState: 'first' });
    await pickAccounts({ connectionId: 'chc_1', ids: ['1', '2'], loginState: 'first' });
    await pickAccounts({ connectionId: 'chc_1', ids: ['1', '2'], loginState: 'second' });
    const keys = postMock.mock.calls.map(
      (call) => (call[1] as { idempotencyKey: string }).idempotencyKey,
    );
    expect(keys[0]).toBe(keys[1]);
    expect(keys[2]).not.toBe(keys[0]);
  });
});
