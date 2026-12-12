import type { ChannelAccount } from '@/shared/api/channel-accounts-contracts.ts';

/** One connected Instagram account, as the identity menu lists it. */
export interface IdentityAccount {
  id: string;
  name: string;
  /** Without the `@`. */
  handle: string;
  /** The account is in error: Meta needs it reconnected (the red dot, "Needs reconnecting"). */
  needsReconnect?: boolean;
}

/**
 * Pure: a workspace account as the menu shows it. meepzo-be's account summary carries one name,
 * `display_name` (the Instagram username), so the name and the handle are the same string.
 */
export function toIdentityAccount(account: ChannelAccount): IdentityAccount {
  return {
    id: account.id,
    name: account.handle,
    handle: account.handle,
    needsReconnect: account.status === 'error',
  };
}

/** Pure: the account the bar shows (the wanted one, else the first) and its two lines. */
export function resolveIdentity(
  accounts: readonly IdentityAccount[],
  wantedId: string | null | undefined,
  workspaceName: string,
): { account: IdentityAccount | null; title: string; subLine: string | null } {
  const account = accounts.find((item) => item.id === wantedId) ?? accounts[0] ?? null;
  if (!account) return { account: null, title: workspaceName, subLine: null };
  return {
    account,
    title: account.name,
    subLine: `@${account.handle} · ${workspaceName}`,
  };
}
