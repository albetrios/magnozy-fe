import { api } from '@/core/http/api.ts';

import { CONNECT_PROVIDER } from './channel-connect.constants.ts';

/** One account Meta shared, as the callback answers it. */
export interface SharedAccount {
  providerAccountId: string;
  username: string | null;
  pictureUrl: string | null;
  state: 'connected_here' | 'connected_elsewhere' | 'free';
  /**
   * What the row's sub line and pill show when known (connect-instagram.md › Data display).
   * meepzo-be's callback does not answer these yet (REPLACE_WITH_API: POST
   * /api/v1/app/social/channel-connections/meta/callback → `accounts[].account_type`,
   * `name`, `followers_count`); rows without them show the handle and reason only.
   */
  accountType?: 'business' | 'creator' | 'personal';
  displayName?: string | null;
  followers?: number | null;
}

/** What the callback answered. */
export interface ConnectResult {
  outcome: 'connected' | 'reconnected' | 'cancelled' | 'no_accounts_shared';
  connectionId: string | null;
  accounts: SharedAccount[];
  reconnectedCount: number;
  /**
   * The Meta business the login connected to and whether insights were allowed — the
   * "Connected to {business}" summary. Not in the callback's answer yet (REPLACE_WITH_API:
   * `channel_connection.business_name`, `granted_permissions`); `undefined` hides them.
   */
  businessName?: string | null;
  insightsAllowed?: boolean;
}

/** One account's pick result. */
export interface PickResult {
  providerAccountId: string;
  result: 'connected' | 'already_connected' | 'connected_elsewhere' | 'not_assigned';
  channelAccountId: string | null;
  handle: string | null;
}

/** `POST /app/social/channel-connections/meta/start` — Meta's login address. */
export async function startConnect(): Promise<string> {
  const res = await api.post('/app/social/channel-connections/{provider}/start', {
    params: { provider: CONNECT_PROVIDER },
    body: {},
  });
  const url = res.data?.login_url;
  if (!url) throw new Error('meepzo-be answered no login address');
  return url;
}

/** Meta's return: the code, or its cancel. */
export type MetaReturn =
  | { code: string; state: string }
  | { state: string; error: string; error_reason?: string; error_description?: string };

/**
 * `POST …/meta/callback` — one idempotency key per login (`channel-connect:<state>`), so a
 * reload of the grant stage never finishes the login twice.
 */
export async function finishConnect(body: MetaReturn): Promise<ConnectResult> {
  const res = await api.post('/app/social/channel-connections/{provider}/callback', {
    params: { provider: CONNECT_PROVIDER },
    body,
    idempotencyKey: `channel-connect:${body.state}`,
  });
  const data = res.data ?? {};
  return {
    outcome: data.outcome ?? 'connected',
    connectionId: data.channel_connection?.id ?? null,
    accounts: (data.accounts ?? []).flatMap((account) =>
      account.provider_account_id
        ? [
            {
              providerAccountId: account.provider_account_id,
              username: account.username ?? null,
              pictureUrl: account.profile_picture_url ?? null,
              state: account.state ?? 'free',
            },
          ]
        : [],
    ),
    reconnectedCount: data.reconnected_account_ids?.length ?? 0,
  };
}

/** `POST …/{channel_connection_id}/accounts` — adds up to 10 picked accounts. */
export async function pickAccounts(
  connectionId: string,
  ids: readonly string[],
): Promise<PickResult[]> {
  const res = await api.post(
    '/app/social/channel-connections/{channel_connection_id}/accounts',
    {
      params: { channel_connection_id: connectionId },
      body: { channel: 'instagram', provider_account_ids: [...ids] },
      idempotencyKey: `channel-connect-accounts:${connectionId}:${[...ids].sort((a, b) => a.localeCompare(b)).join(',')}`,
    },
  );
  return (res.data?.results ?? []).flatMap((item) =>
    item.provider_account_id && item.result
      ? [
          {
            providerAccountId: item.provider_account_id,
            result: item.result,
            channelAccountId: item.channel_account?.id ?? null,
            handle: item.channel_account?.display_name ?? null,
          },
        ]
      : [],
  );
}
