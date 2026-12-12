/** One connected Instagram account, as the identity menu lists it. */
export interface IdentityAccount {
  id: string;
  name: string;
  /** Without the `@`. */
  handle: string;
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
