import { listChannelAccounts } from '@/shared/api/channel-accounts-api.ts';
import type { ChannelAccount } from '@/shared/api/channel-accounts-contracts.ts';
import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useCurrentChannelAccountId } from '@/shared/store/useChannelAccountStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

/** The workspace's Instagram accounts and the one the screens are scoped to. */
export interface ChannelAccounts {
  accounts: ChannelAccount[];
  /** The device's pick (D26), else the first usable account; `null` with none. */
  current: ChannelAccount | null;
  /** The first read of an active workspace is in flight. */
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

/**
 * Whether an account can be worked on: every listed account but a revoked one — the one rule for
 * the current pick, the conversation's "via @handle" and the count of connected accounts.
 */
export function isUsableAccount(account: ChannelAccount): boolean {
  return account.status !== 'revoked';
}

/** Pure: the device's pick when it is still one of the accounts, else the first usable one. */
export function pickCurrentAccount(
  accounts: readonly ChannelAccount[],
  wantedId: string | null,
): ChannelAccount | null {
  const usable = accounts.filter(isUsableAccount);
  return usable.find((account) => account.id === wantedId) ?? usable[0] ?? null;
}

/**
 * The connected Instagram accounts of the active workspace and the current one — the account
 * automations, inbox, audience, broadcasts and the identity menu work on. The accounts are
 * server state (TanStack Query, one cache entry per workspace); the pick is the
 * device-persisted id in `useChannelAccountStore` (D26), set by the identity menu.
 */
export function useChannelAccounts(): ChannelAccounts {
  const organizationId = useOrganizationStore((state) => state.organizationId);
  const wantedId = useCurrentChannelAccountId(organizationId);
  const query = useAppQuery({
    queryKey: channelAccountQueryKeys.list(organizationId),
    queryFn: listChannelAccounts,
    enabled: organizationId !== null,
    // Every consumer renders its own retry for this read.
    notifyOnError: false,
  });
  const accounts = query.data ?? [];
  return {
    accounts,
    current: pickCurrentAccount(accounts, wantedId),
    isLoading: query.isPending && organizationId !== null,
    isError: query.isError,
    refetch: () => void query.refetch(),
  };
}

/**
 * One of the workspace's accounts by id — the one a broadcast sends from, which need not be
 * the device's current pick (an edit link opened on another account); `null` while the list
 * loads, or when the account is not listed (revoked).
 */
export function useChannelAccount(accountId: string | null): ChannelAccount | null {
  const { accounts } = useChannelAccounts();
  return accounts.find((account) => account.id === accountId) ?? null;
}
