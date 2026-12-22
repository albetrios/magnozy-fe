import { api } from '@/core/http/api.ts';

import { CONNECT_PROVIDER } from './channel-connect.constants.ts';

/** One account Meta shared, as the callback answers it. */
export interface SharedAccount {
  providerAccountId: string;
  username: string | null;
  pictureUrl: string | null;
  state: 'connected_here' | 'connected_elsewhere' | 'free';
  /**
   * What the row's pill shows when known (connect-instagram.md › Data display). Meta serves
   * no account type for this login, so the callback leaves it out and rows show no pill.
   */
  accountType?: 'business' | 'creator' | 'personal';
  /** The account's display name from Meta's login read; `null` when Meta leaves it out. */
  displayName?: string | null;
  /** The account's follower count from Meta's login read; `null` when Meta leaves it out. */
  followers?: number | null;
}

/** What the callback answered. */
export interface ConnectResult {
  outcome: 'connected' | 'reconnected' | 'cancelled' | 'no_accounts_shared';
  connectionId: string | null;
  accounts: SharedAccount[];
  reconnectedCount: number;
  /**
   * The Meta business the login connected to — the "Connected to {business}" summary;
   * `null` until Meta has answered its name.
   */
  businessName?: string | null;
  /**
   * Whether insights were allowed. The callback does not say (it has no granted-permissions
   * answer), so it stays `undefined` and the summary hides the row.
   */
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
  if (!url) throw new Error('magnozy-be answered no login address');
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
              displayName: account.name ?? null,
              followers: account.followers_count ?? null,
            },
          ]
        : [],
    ),
    reconnectedCount: data.reconnected_account_ids?.length ?? 0,
    businessName: data.channel_connection?.business_name ?? null,
  };
}

/**
 * `POST …/{channel_connection_id}/accounts` — adds up to 10 picked accounts.
 * The repeat key carries the Meta login's `state`: a retry of the same login replays, a new login
 * (an account added back after a disconnect) is never answered from the old pick.
 */
export async function pickAccounts({
  connectionId,
  ids,
  loginState,
}: {
  connectionId: string;
  ids: readonly string[];
  loginState: string;
}): Promise<PickResult[]> {
  const res = await api.post(
    '/app/social/channel-connections/{channel_connection_id}/accounts',
    {
      params: { channel_connection_id: connectionId },
      body: { channel: 'instagram', provider_account_ids: [...ids] },
      idempotencyKey: `channel-connect-accounts:${loginState}:${connectionId}:${[...ids].sort((a, b) => a.localeCompare(b)).join(',')}`,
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
