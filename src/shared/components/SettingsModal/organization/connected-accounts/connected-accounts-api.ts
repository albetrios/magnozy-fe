import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { liveTotalsSchema, shownLiveCount } from '@/shared/api/automation-totals-api.ts';
import {
  connectReturnOf,
  stashConnectReturn,
} from '@/shared/channel-connect/connect-return.ts';
import { leadingCharacters } from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

const SOCIAL_API = `${API_BASE_PATH}/app/social`;

/** One account under a connection (magnozy-be channel-connection.types.ts:11). */
const connectionAccountWire = z.object({
  id: z.string(),
  display_name: z.string(),
  profile_picture_url: z.string().nullable().optional(),
  connection_status: z.string(),
});

/** One row of `GET /app/social/channel-connections` (channel-connection.types.ts:22). */
const connectionWire = z.object({
  id: z.string(),
  client_business_id: z.string(),
  /** The business portfolio's name as Meta last answered it; `null` until known. */
  business_name: z.string().nullable().optional(),
  status: z.string(),
  has_ads_access: z.boolean(),
  connected_by_user_id: z.string().nullable().optional(),
  connected_at: z.string(),
  last_checked_at: z.string().nullable().optional(),
  last_check_error: z.string().nullable().optional(),
  channel_accounts: z.array(connectionAccountWire),
});

/** One row of `GET /app/social/channel-accounts` (channel-account.types.ts summary). */
const accountSummaryWire = z.object({
  id: z.string(),
  display_name: z.string(),
  connection_status: z.string(),
  channel_connection_id: z.string(),
  is_paused: z.boolean(),
  has_sending_stop: z.boolean(),
  /** The Instagram part; `null` before the first message-access probe. */
  instagram: z
    .object({ followers_count: z.number().nullable().optional() })
    .nullable()
    .optional(),
});

/** `GET /app/social/channel-accounts/:id` (channel-account.types.ts ChannelAccountOutput). */
const accountWire = z.object({
  id: z.string(),
  display_name: z.string(),
  connection_status: z.string(),
  channel_connection: z.object({ id: z.string(), status: z.string() }),
  is_paused: z.boolean(),
  /** The parts of the server's sending stop (its `has_sending_stop` rule) besides the pause. */
  is_suspended: z.boolean().optional(),
  plan_stop_reason: z.string().nullable().optional(),
  active_stop: z
    .object({ lane: z.string(), reason: z.string(), stop_until: z.string().nullable() })
    .nullable()
    .optional(),
  connected_at: z.string(),
  instagram: z
    .object({
      username: z.string().nullable(),
      followers_count: z.number(),
      profile_picture_url: z.string().nullable().optional(),
      /** When magnozy-be last refreshed the profile from Instagram; `null` before the first sync. */
      profile_synced_at: z.string().nullable().optional(),
      settings: z
        .object({
          is_mark_seen_after_reply_enabled: z.boolean(),
          is_hand_over_enabled: z.boolean(),
          is_quiet_hours_enabled: z.boolean(),
        })
        .partial()
        .optional(),
    })
    .nullable(),
});

/** `GET …/ad-accounts` items (channel-connection.types.ts:133). */
const adAccountWire = z.object({
  ad_account_id: z.string(),
  name: z.string().nullable(),
  account_status: z.number().nullable(),
  /** The workspace's ad-comment automations on this ad account. */
  automations_count: z.number(),
});

/** `POST …/reconnect` (channel-connection.types.ts:48). */
const loginWire = z.object({ login_url: z.string() });

/** The status values both objects use (channel-account.constants.ts:16). */
export const ERROR_STATUS = 'error';
/** Meta's `account_status` for an active ad account. */
const AD_ACTIVE = 1;

/** One Instagram account under a Meta business in the connected accounts list. */
export interface ConnectedAccount {
  id: string;
  name: string;
  pictureUrl: string | null;
  connectionStatus: string;
  isPaused: boolean;
  hasSendingStop: boolean;
  /** The stored follower count; `null` when Instagram has not told it yet. */
  followers: number | null;
}

/** A Meta business connection in the workspace, with its accounts. */
export interface MetaBusiness {
  id: string;
  businessId: string;
  /** The Meta business name; `null` until Meta has answered it. */
  name: string | null;
  status: string;
  hasAdsAccess: boolean;
  connectedByUserId: string | null;
  connectedAt: string;
  lastCheckError: string | null;
  accounts: ConnectedAccount[];
}

/** The three reply switches of an Instagram account's settings. */
export interface ReplySettings {
  markSeen: boolean;
  /** A team reply takes the conversation and stops the contact's running automation. */
  handOver: boolean;
  /** Private replies due 22:00–08:00 (organization time) wait until 08:00. */
  quietHours: boolean;
}

/**
 * One connected account's detail page data: its connection, business status, pause and
 * reply settings.
 */
export interface AccountDetail {
  id: string;
  name: string;
  handle: string;
  followers: number | null;
  connectionStatus: string;
  connectionId: string;
  connectionStatusOfBusiness: string;
  isPaused: boolean;
  /**
   * Sending is stopped besides the owner's pause — suspended, a plan stop or a lane stop
   * (magnozy-be's `has_sending_stop` rule, the list chip's `hasSendingStop`).
   */
  hasSendingStop: boolean;
  /** The lane stop's reason (`access_off`, `login_expired`, …); `null` for another stop or none. */
  stopReason: string | null;
  connectedAt: string;
  /** When the Instagram profile was last synced; `null` before the first sync. */
  lastSyncedAt: string | null;
  markSeen: boolean;
  handOver: boolean;
  quietHours: boolean;
}

/** A Meta ad account a connection's login reaches. */
export interface AdAccount {
  id: string;
  name: string;
  isActive: boolean;
  /** How many of the workspace's automations start from this ad account's ads. */
  automationsCount: number;
}

/**
 * The workspace's Meta businesses with their accounts — the connections list, each
 * account joined to its summary row for the pause and the sending stop. Both reads
 * are the database only (no Meta call) and unpaged.
 */
export async function listBusinesses(): Promise<MetaBusiness[]> {
  const [connections, accounts] = await Promise.all([
    apiClient.get<unknown>(`${SOCIAL_API}/channel-connections`),
    apiClient.get<unknown>(`${SOCIAL_API}/channel-accounts`),
  ]);
  const summaries = new Map(
    z
      .array(accountSummaryWire)
      .parse(accounts.data)
      .map((row) => [row.id, row]),
  );
  return z
    .array(connectionWire)
    .parse(connections.data)
    .map((row) => ({
      id: row.id,
      businessId: row.client_business_id,
      name: row.business_name ?? null,
      status: row.status,
      hasAdsAccess: row.has_ads_access,
      connectedByUserId: row.connected_by_user_id ?? null,
      connectedAt: row.connected_at,
      lastCheckError: row.last_check_error ?? null,
      accounts: row.channel_accounts
        .filter((account) => account.connection_status !== 'revoked')
        .map((account) => {
          const summary = summaries.get(account.id);
          return {
            id: account.id,
            name: account.display_name,
            pictureUrl: account.profile_picture_url ?? null,
            connectionStatus: summary?.connection_status ?? account.connection_status,
            isPaused: summary?.is_paused ?? false,
            hasSendingStop: summary?.has_sending_stop ?? false,
            followers: summary?.instagram?.followers_count ?? null,
          };
        }),
    }));
}

/** The account detail's reply switches, defaulted when the Instagram part or its settings are missing. */
function replySettingsOf(
  instagram: z.output<typeof accountWire>['instagram'],
): Pick<AccountDetail, 'markSeen' | 'handOver' | 'quietHours'> {
  const settings = instagram?.settings;
  return {
    markSeen: settings?.is_mark_seen_after_reply_enabled ?? true,
    handOver: settings?.is_hand_over_enabled ?? true,
    quietHours: settings?.is_quiet_hours_enabled ?? false,
  };
}

/** One account with its Instagram part and settings. */
export async function getAccount(id: string): Promise<AccountDetail> {
  const res = await apiClient.get<unknown>(
    `${SOCIAL_API}/channel-accounts/${encodeURIComponent(id)}`,
  );
  const row = accountWire.parse(res.data);
  return {
    id: row.id,
    name: row.display_name,
    handle: row.instagram?.username ?? row.display_name,
    followers: row.instagram?.followers_count ?? null,
    connectionStatus: row.connection_status,
    connectionId: row.channel_connection.id,
    connectionStatusOfBusiness: row.channel_connection.status,
    isPaused: row.is_paused,
    hasSendingStop:
      (row.is_suspended ?? false) ||
      (row.plan_stop_reason ?? null) !== null ||
      (row.active_stop ?? null) !== null,
    stopReason: row.active_stop?.reason ?? null,
    connectedAt: row.connected_at,
    lastSyncedAt: row.instagram?.profile_synced_at ?? null,
    ...replySettingsOf(row.instagram),
  };
}

/** The ad accounts one connection's login reaches (live from Meta; empty without `ads_read`). */
export async function listAdAccounts(connectionId: string): Promise<AdAccount[]> {
  const res = await apiClient.get<unknown>(
    `${SOCIAL_API}/channel-connections/${encodeURIComponent(connectionId)}/ad-accounts`,
  );
  return z
    .array(adAccountWire)
    .parse(res.data)
    .map((row) => ({
      id: row.ad_account_id,
      name: row.name ?? row.ad_account_id,
      isActive: row.account_status === AD_ACTIVE,
      automationsCount: row.automations_count,
    }));
}

/** Pauses one channel account in the workspace. */
export async function pauseAccount(id: string): Promise<void> {
  await apiClient.post(
    `${SOCIAL_API}/channel-accounts/${encodeURIComponent(id)}/pause`,
    {},
  );
}

/** Resumes a paused channel account. */
export async function resumeAccount(id: string): Promise<void> {
  await apiClient.post(
    `${SOCIAL_API}/channel-accounts/${encodeURIComponent(id)}/resume`,
    {},
  );
}

/** Disconnects one channel account from the workspace. */
export async function disconnectAccount(id: string): Promise<void> {
  await apiClient.delete(`${SOCIAL_API}/channel-accounts/${encodeURIComponent(id)}`);
}

/** Disconnects a whole Meta business connection and its accounts. */
export async function disconnectBusiness(connectionId: string): Promise<void> {
  await apiClient.delete(
    `${SOCIAL_API}/channel-connections/${encodeURIComponent(connectionId)}`,
  );
}

/**
 * Start a reconnect (also how ads access is asked for — a new login with more
 * permissions) and go to Meta's login page. Before leaving it stashes the way back, as the
 * connect sheet does: the callback page hands Meta's answer to the sheet's grant stage,
 * which finishes the login, and closing the sheet returns to this Settings page. Without
 * the stash the answer reads as another browser's and nothing is reconnected (bug 8).
 */
export async function startReconnect(connectionId: string): Promise<void> {
  // Read as pressed: the workspace and the page may change before the address arrives.
  const slug = useOrganizationStore.getState().organizationSlug;
  const { pathname, search, hash } = globalThis.location;
  const res = await apiClient.post<unknown>(
    `${SOCIAL_API}/channel-connections/${encodeURIComponent(connectionId)}/reconnect`,
    {},
  );
  const loginUrl = loginWire.parse(res.data).login_url;
  if (slug) {
    stashConnectReturn(connectReturnOf(slug, pathname + search + hash, 'reconnect'));
  }
  globalThis.location.assign(loginUrl);
}

/**
 * Saves the reply switches given ("Mark chats as read", hand-over, quiet hours) —
 * `PATCH /app/social/instagram/accounts/:id/settings`; the others keep their saved values.
 */
export async function saveReplySettings(
  id: string,
  settings: Partial<ReplySettings>,
): Promise<void> {
  const body = Object.fromEntries(
    Object.entries({
      is_mark_seen_after_reply_enabled: settings.markSeen,
      is_hand_over_enabled: settings.handOver,
      is_quiet_hours_enabled: settings.quietHours,
    }).filter(([, value]) => value !== undefined),
  );
  await apiClient.patch(
    `${SOCIAL_API}/instagram/accounts/${encodeURIComponent(id)}/settings`,
    body,
  );
}

/** The chip an account row shows, highest priority first (md: Stopped > … > Connected). */
export type AccountChip = 'stopped' | 'needsAttention' | 'paused' | 'connected';

/**
 * Pure: the status chip a connected account row shows, highest priority first (stopped,
 * needs attention, paused, connected).
 */
export function accountChip(
  account: ConnectedAccount,
  businessStatus: string,
): AccountChip {
  if (businessStatus === ERROR_STATUS) return 'stopped';
  if (account.connectionStatus === ERROR_STATUS) return 'needsAttention';
  if (account.isPaused) return 'paused';
  if (account.hasSendingStop) return 'needsAttention';
  return 'connected';
}

/** The tile tone of each chip (blush, butter, lavender, mint). */
export const CHIP_TONE: Readonly<Record<AccountChip, number>> = {
  stopped: 1,
  needsAttention: 3,
  paused: 0,
  connected: 2,
};

/** Whether anything needs the owner — the nav's red dot. */
export function needsAttention(businesses: readonly MetaBusiness[]): boolean {
  return businesses.some(
    (business) =>
      business.status === ERROR_STATUS ||
      business.accounts.some((account) => {
        const chip = accountChip(account, business.status);
        return chip === 'stopped' || chip === 'needsAttention';
      }),
  );
}

/** Every account across the businesses. */
export function accountCount(businesses: readonly MetaBusiness[]): number {
  return businesses.reduce((sum, business) => sum + business.accounts.length, 0);
}

/**
 * Whether the workspace is down to its one connected account, which may not be disconnected —
 * the list and the account's own page ask the same question (bug 13).
 */
export function isLastAccount(businesses: readonly MetaBusiness[]): boolean {
  return accountCount(businesses) <= 1;
}

/** A handle as the page writes it: one leading "@", whether or not the stored name has it. */
export function atHandle(handle: string): string {
  return handle.startsWith('@') ? handle : `@${handle}`;
}

/** An account avatar's two initials, from the name without its "@" ("@nora.atelier" → "NO"). */
export function handleInitials(name: string): string {
  return leadingCharacters(name.replace(/^@+/, ''), 2).toUpperCase();
}

/** `meta` of `GET /app/automations`: the live total and the page's paging facts. */
const automationCountsMeta = z.object({
  totals: liveTotalsSchema,
  pagination: z
    .object({ estimated_total: z.number().optional(), has_more: z.boolean().optional() })
    .optional(),
});

/** The biggest page `GET /app/automations` serves — one page counts most accounts outright. */
const AUTOMATION_COUNT_PAGE_LIMIT = 100;

/** One account's automations, as its detail page and list row count them. */
export interface AccountAutomationCounts {
  /** The ones that answer now, as the top bar counts them — never shown while the account is paused. */
  live: number;
  /** All the account's automations; `null` when neither the meta nor one page can say. */
  total: number | null;
}

/**
 * One account's automation counts: the live total from the page meta, and the full total from
 * `estimated_total` — or, since magnozy-be does not send one for this route, by counting the rows
 * of one full page when it is the last (`has_more: false`).
 */
export async function getAccountAutomationCounts(
  accountId: string,
): Promise<AccountAutomationCounts> {
  const query = new URLSearchParams({
    channel_account_id: accountId,
    limit: String(AUTOMATION_COUNT_PAGE_LIMIT),
  });
  const res = await apiClient.get<unknown>(
    `${API_BASE_PATH}/app/automations?${query.toString()}`,
  );
  const meta = automationCountsMeta.parse(res.meta);
  const rows = Array.isArray(res.data) ? res.data.length : null;
  const counted = meta.pagination?.has_more === false ? rows : null;
  return {
    live: shownLiveCount(meta.totals),
    total: meta.pagination?.estimated_total ?? counted,
  };
}
