import { useMemo } from 'react';

import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { useAutomationTotals } from '@/shared/hooks/useAutomationTotals/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useConversationCounts } from '@/shared/hooks/useConversationCounts/index.ts';
import { useFirstReadsDone } from '@/shared/hooks/useFirstReadsDone/index.ts';
import {
  type IdentityAccount,
  toIdentityAccount,
} from '@/shared/layouts/AppLayout/components/IdentityMenu/index.ts';
import type { NavCount } from '@/shared/layouts/AppLayout/components/NavBadge/index.ts';
import type { PausedNoteProps } from '@/shared/layouts/AppLayout/components/PausedNote/index.ts';

/** The nav counts by section: Automations (live, lilac) and Inbox (unread, pink). */
export type ShellNavCounts = Partial<Record<string, NavCount>>;

/**
 * Pure: the nav counts the numbers support; an unknown number draws no badge, and neither does a
 * paused account's automations — none of them answers (AU-S1).
 */
export function shellNavCounts(
  liveCount: number | undefined,
  unread: number | undefined,
  { accountPaused = false }: { accountPaused?: boolean } = {},
): ShellNavCounts {
  const counts: ShellNavCounts = {};
  if (liveCount !== undefined && !accountPaused)
    counts.automations = { count: liveCount, kind: 'live' };
  if (unread !== undefined) counts.inbox = { count: unread, kind: 'unread' };
  return counts;
}

/** What the top bar shows from server state. */
export interface ShellData {
  accounts: IdentityAccount[];
  currentAccountId: string | null;
  /** The current account when it is paused in Settings, and whether this member may resume it. */
  paused: PausedNoteProps | null;
  /** The current account's totals, once known (the live stats). */
  totals: { liveCount: number; runsStarted: number } | null;
  navCounts: ShellNavCounts;
}

/**
 * The shell's product data (D77): the workspace's Instagram accounts and the current one
 * (`GET /app/social/channel-accounts`), the current account's live automations and runs
 * (`meta.totals` of `GET /app/automations`, with `automation:read`) and the workspace's unread
 * conversations (`GET /app/social/instagram/conversations/counts`, with `contact:read`). Each is
 * the cache entry the product screens read, so a change there moves the shell too — a pause or a
 * resume of the current account included. The two numbers are read once the page's own first
 * reads have answered (`useFirstReadsDone`).
 */
export function useShellData(): ShellData {
  const { accounts, current } = useChannelAccounts();
  const canReadAutomations = useCan({
    permission: 'automation:read',
    teamOrganizationOnly: true,
  });
  const canReadInbox = useCan({ permission: 'contact:read', teamOrganizationOnly: true });
  // The badges wait for the page: its list may bring the totals along, and none of its reads
  // should queue behind a badge's.
  const pageHasRead = useFirstReadsDone();
  const totals = useAutomationTotals(current?.id ?? null, {
    enabled: canReadAutomations && pageHasRead,
  }).data;
  const canResume = useCan({ permission: 'channel-account:manage' });
  const accountPaused = current?.isPaused === true;
  const unread = useConversationCounts({ enabled: canReadInbox && pageHasRead }).data
    ?.unread;
  const identityAccounts = useMemo(() => accounts.map(toIdentityAccount), [accounts]);
  const navCounts = useMemo(
    () => shellNavCounts(totals?.liveCount, unread, { accountPaused }),
    [totals?.liveCount, unread, accountPaused],
  );
  return {
    accounts: identityAccounts,
    currentAccountId: current?.id ?? null,
    paused:
      current && accountPaused
        ? { accountId: current.id, handle: atHandle(current) ?? '', canResume }
        : null,
    totals: totals ?? null,
    navCounts,
  };
}
