import type { ChannelAccount } from '@/shared/api/channel-accounts-contracts.ts';

/** One connected Instagram account, as the identity menu lists it. */
export interface IdentityAccount {
  id: string;
  name: string;
  /** Without the `@`. */
  handle: string;
  /** The account is in error: Meta needs it reconnected (the red dot, "Needs reconnecting"). */
  needsReconnect?: boolean;
  /** The account is paused in Settings: "Paused" and a quiet dot, never the live one (AU-S1). */
  isPaused?: boolean;
}

/**
 * Pure: a workspace account as the menu shows it. magnozy-be's account summary carries one name,
 * `display_name` (the Instagram username), so the name and the handle are the same string.
 */
export function toIdentityAccount(account: ChannelAccount): IdentityAccount {
  return {
    id: account.id,
    name: account.handle,
    handle: account.handle,
    needsReconnect: account.status === 'error',
    isPaused: account.isPaused,
  };
}

/** The identity button's second line: `@handle`, then ` · workspace` in multi-workspace mode. */
export interface IdentitySubLine {
  handle: string;
  /** Only when the user is in more than one workspace (shell.md › Header 1). */
  workspace: string | null;
}

/**
 * Pure: the account the bar shows (the wanted one, else the first) and its two lines. The
 * workspace joins the second line only when there is more than one to tell apart.
 */
export function resolveIdentity(
  accounts: readonly IdentityAccount[],
  wantedId: string | null | undefined,
  workspaceName: string,
  multiWorkspace = true,
): { account: IdentityAccount | null; title: string; subLine: IdentitySubLine | null } {
  const account = accounts.find((item) => item.id === wantedId) ?? accounts[0] ?? null;
  if (!account) return { account: null, title: workspaceName, subLine: null };
  return {
    account,
    title: account.name,
    subLine: {
      handle: `@${account.handle}`,
      workspace: multiWorkspace ? workspaceName : null,
    },
  };
}
