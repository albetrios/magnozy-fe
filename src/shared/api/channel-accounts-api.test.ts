import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/core/http/api.ts', () => ({ api: { get } }));

import { listChannelAccounts } from './channel-accounts-api.ts';

const row = {
  id: 'cha_1',
  channel: 'instagram',
  display_name: 'nora.studio',
  profile_picture_url: null,
  connection_status: 'connected',
  channel_connection_id: 'chc_1',
};

describe('listChannelAccounts', () => {
  beforeEach(() => get.mockReset());

  it('asks for the Instagram accounts and maps each row', async () => {
    get.mockResolvedValue({ data: [row] });
    await expect(listChannelAccounts()).resolves.toEqual([
      {
        id: 'cha_1',
        handle: 'nora.studio',
        status: 'connected',
        connectionId: 'chc_1',
        pictureUrl: null,
        isPaused: false,
        followersCount: null,
      },
    ]);
    expect(get).toHaveBeenCalledWith('/app/social/channel-accounts', {
      query: { channel: 'instagram' },
    });
  });

  it('drops a row that does not parse', async () => {
    get.mockResolvedValue({ data: [row, { id: 'cha_2' }] });
    await expect(listChannelAccounts()).resolves.toHaveLength(1);
  });

  it('answers an empty list for a body that is not a list', async () => {
    get.mockResolvedValue({ data: null });
    await expect(listChannelAccounts()).resolves.toEqual([]);
  });
});
