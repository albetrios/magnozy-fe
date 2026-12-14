import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useCurrentChannelAccountId } from '@/shared/store/useChannelAccountStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { automationKeys, listChannelAccounts } from '../../automation-api.ts';
import type { ChannelAccount } from '../../automation-contracts.ts';

/** The workspace's Instagram accounts and the one the screens are scoped to. */
export interface CurrentChannelAccount {
  accounts: ChannelAccount[];
  /** The device's pick (D26), else the first connected account; `null` with none. */
  current: ChannelAccount | null;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

/** Pure: the device's pick when it is still one of the accounts, else the first usable one. */
export function pickCurrentAccount(
  accounts: readonly ChannelAccount[],
  wantedId: string | null,
): ChannelAccount | null {
  const usable = accounts.filter((account) => account.status !== 'revoked');
  return usable.find((account) => account.id === wantedId) ?? usable[0] ?? null;
}

/**
 * The current Instagram account of the active workspace — the account the automations list,
 * the picker and the builder work on. Accounts are server state (TanStack Query); the pick is
 * the device-persisted id in `useChannelAccountStore` (D26).
 */
export function useCurrentChannelAccount(): CurrentChannelAccount {
  const organizationId = useOrganizationStore((state) => state.organizationId);
  const wantedId = useCurrentChannelAccountId(organizationId);
  const query = useAppQuery({
    queryKey: [...automationKeys.accounts, organizationId] as const,
    queryFn: listChannelAccounts,
    enabled: organizationId !== null,
    // The list renders its own retry for this read.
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
