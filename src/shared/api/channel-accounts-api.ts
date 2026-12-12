import { api } from '@/core/http/api.ts';

import {
  type ChannelAccount,
  channelAccountWire,
  toChannelAccount,
} from './channel-accounts-contracts.ts';

/**
 * The workspace's Instagram accounts (`GET /app/social/channel-accounts?channel=instagram`).
 * A row that does not parse is dropped rather than failing the whole list.
 */
export async function listChannelAccounts(): Promise<ChannelAccount[]> {
  const res = await api.get('/app/social/channel-accounts', {
    query: { channel: 'instagram' },
  });
  const rows = Array.isArray(res.data) ? res.data : [];
  return rows.flatMap((row) => {
    const parsed = channelAccountWire.safeParse(row);
    return parsed.success ? [toChannelAccount(parsed.data)] : [];
  });
}
