import { isHttpError } from '@/shared/errors/HttpError.ts';

import { PICK_MAX } from './channel-connect.constants.ts';
import type { ConnectResult, PickResult, SharedAccount } from './connect-api.ts';

/** The error stage's variants (connect-instagram.md › Stage copy). */
export type ConnectErrorKind =
  'cancel' | 'noacct' | 'expired' | 'perm' | 'msgs' | 'oneelse' | 'nonew' | 'failed';

/** Meta's permission for messages (the `msgs` variant names it). */
const MESSAGES_PERMISSION = 'instagram_business_manage_messages';

interface ErrorBody {
  reason?: unknown;
  missing_permissions?: unknown;
  fields?: { missing_permissions?: unknown };
}

function errorBodyOf(error: unknown): ErrorBody {
  if (!(isHttpError(error) && error.data && typeof error.data === 'object')) return {};
  const inner = (error.data as { error?: unknown }).error;
  return inner && typeof inner === 'object' ? (inner as ErrorBody) : {};
}

function missingPermissionsOf(body: ErrorBody): string[] {
  const list = body.missing_permissions ?? body.fields?.missing_permissions;
  return Array.isArray(list) ? list.filter((item) => typeof item === 'string') : [];
}

/** Pure: a refused start, callback or pick as the error stage's variant. */
export function errorKindOf(error: unknown): ConnectErrorKind {
  const body = errorBodyOf(error);
  switch (body.reason) {
    case 'provider_no_accounts_shared':
      return 'noacct';
    case 'provider_permissions_missing':
      return missingPermissionsOf(body).includes(MESSAGES_PERMISSION) ? 'msgs' : 'perm';
    case 'channel_connect_state_invalid':
    case 'instagram_connect_restart_required':
      return 'expired';
    case 'instagram_account_connected_elsewhere':
      return 'oneelse';
    default:
      return 'failed';
  }
}

/** Pure: the permissions Meta's answer says were switched off (empty when it named none). */
export function missingPermissionsOfError(error: unknown): string[] {
  return missingPermissionsOf(errorBodyOf(error));
}

/** Where the callback's answer sends the sheet next. */
export type AfterGrant =
  | { next: 'error'; kind: ConnectErrorKind; handle?: string }
  | { next: 'reconnected'; count: number }
  | { next: 'choose' }
  | { next: 'connecting'; ids: string[] };

/**
 * Pure: the next stage after the callback (one free account skips Choose; free accounts come
 * before `reconnected`). A login started to reconnect only repairs what was broken: Meta's answer
 * lists the business's other accounts too, and those are never added without being picked.
 */
export function afterGrant(result: ConnectResult, isReconnect = false): AfterGrant {
  if (result.outcome === 'cancelled') return { next: 'error', kind: 'cancel' };
  if (result.outcome === 'no_accounts_shared') return { next: 'error', kind: 'noacct' };
  if (isReconnect && result.outcome === 'reconnected' && result.reconnectedCount > 0)
    return { next: 'reconnected', count: result.reconnectedCount };
  // Free accounts win over `reconnected`: an account added back after a disconnect is free again.
  const free = result.accounts.filter((account) => account.state === 'free');
  if (free.length === 1 && free[0] && !isReconnect)
    return { next: 'connecting', ids: [free[0].providerAccountId] };
  if (free.length > 0) return { next: 'choose' };
  if (result.outcome === 'reconnected')
    return { next: 'reconnected', count: result.reconnectedCount };
  const only = result.accounts[0];
  if (result.accounts.length === 1 && only?.state === 'connected_elsewhere') {
    return {
      next: 'error',
      kind: 'oneelse',
      handle: only.username ?? only.providerAccountId,
    };
  }
  return { next: 'error', kind: 'nonew' };
}

/** Pure: the ids ticked by default — every account ready to add. */
export function initialPick(accounts: readonly SharedAccount[]): string[] {
  return accounts
    .filter((account) => account.state === 'free')
    .map((account) => account.providerAccountId);
}

/** Pure: the ids sent now (the first 10) and those left for right after. */
export function splitPick(ids: readonly string[]): { now: string[]; later: string[] } {
  return { now: ids.slice(0, PICK_MAX), later: ids.slice(PICK_MAX) };
}

/** Pure: an account's shown handle. */
export function handleOf(
  account: Pick<SharedAccount, 'username' | 'providerAccountId'>,
): string {
  const name = account.username ?? account.providerAccountId;
  return name.startsWith('@') ? name : `@${name}`;
}

/** Pure: the pick's results split into added and not added. */
export function pickSummary(results: readonly PickResult[]) {
  const added = results.filter((item) => item.result === 'connected');
  const skipped = results.filter((item) => item.result !== 'connected');
  return { added, skipped };
}
