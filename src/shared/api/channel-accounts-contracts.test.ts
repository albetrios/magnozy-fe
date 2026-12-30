import { describe, expect, it } from 'vitest';

import {
  atHandle,
  channelAccountWire,
  toChannelAccount,
} from './channel-accounts-contracts.ts';

describe('channel account contract', () => {
  it('maps a wire row to the screens’ shape', () => {
    const row = channelAccountWire.parse({
      id: 'cha_1',
      display_name: 'nora.studio',
      connection_status: 'error',
      channel_connection_id: 'chc_1',
      profile_picture_url: 'https://cdn.example/p.jpg',
    });
    expect(toChannelAccount(row)).toEqual({
      id: 'cha_1',
      handle: 'nora.studio',
      status: 'error',
      connectionId: 'chc_1',
      pictureUrl: 'https://cdn.example/p.jpg',
      isPaused: false,
      followersCount: null,
    });
  });

  it('carries the follower count, null when Instagram did not share it', () => {
    const base = {
      id: 'cha_1',
      display_name: 'nora.studio',
      connection_status: 'connected',
      channel_connection_id: 'chc_1',
      profile_picture_url: null,
    };
    const followersOf = (instagram: unknown) =>
      toChannelAccount(channelAccountWire.parse({ ...base, instagram })).followersCount;
    expect(followersOf({ followers_count: 1200 })).toBe(1200);
    expect(followersOf({ followers_count: null })).toBeNull();
    expect(followersOf(null)).toBeNull();
  });

  it('carries a pause, and reads a row without one as not paused', () => {
    const base = {
      id: 'cha_1',
      display_name: 'nora.studio',
      connection_status: 'connected',
      channel_connection_id: 'chc_1',
      profile_picture_url: null,
    };
    expect(
      toChannelAccount(channelAccountWire.parse({ ...base, is_paused: true })).isPaused,
    ).toBe(true);
    expect(
      toChannelAccount(channelAccountWire.parse({ ...base, is_paused: false })).isPaused,
    ).toBe(false);
    expect(toChannelAccount(channelAccountWire.parse(base)).isPaused).toBe(false);
  });

  it('drops the at sign magnozy-be stores in the display name', () => {
    const row = channelAccountWire.parse({
      id: 'cha_1',
      display_name: '@nora.studio',
      connection_status: 'connected',
      channel_connection_id: 'chc_1',
      profile_picture_url: null,
    });
    expect(toChannelAccount(row).handle).toBe('nora.studio');
    expect(atHandle(toChannelAccount(row))).toBe('@nora.studio');
  });

  it('prints the handle with an at sign, or null', () => {
    expect(atHandle({ handle: 'moon' })).toBe('@moon');
    expect(atHandle({ handle: '' })).toBeNull();
    expect(atHandle(null)).toBeNull();
  });
});
