import { useQueries } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

import i18n from '@/lib/i18n/i18n.ts';
import { isHttpError } from '@/shared/errors/HttpError.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useCursorList } from '@/shared/hooks/useCursorList/index.ts';
import { useNow } from '@/shared/hooks/useNow/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../../broadcasts.constants.ts';
import { BROADCAST_FILTERS, type BroadcastFilter } from '../../../broadcasts.search.ts';
import { FILTER_STATUSES, ON_THE_WAY_STATUSES } from '../../broadcast-status.ts';
import * as api from '../../broadcasts-api.ts';
import type { Broadcast } from '../../broadcasts-contracts.ts';
import { broadcastsQueryKeys } from '../../broadcasts-query-keys.ts';

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(key, { ns: BROADCASTS_NS, ...options });

/** How often a list or report with a broadcast on its way reads again. */
export const BROADCAST_POLL_MS = 5000;

/** How soon a scheduled broadcast is due for it to count as live: within the minute. */
const DUE_SOON_MS = 60_000;

/**
 * Whether a broadcast is live at `now`: going out (`sending`), waiting for chats to open
 * (`waiting_for_chats`), or `scheduled` to start within the minute. The broadcasts page
 * reads again while one is, so a send that finishes or a schedule that starts shows
 * without a reload.
 */
export function isLive(
  row: Pick<Broadcast, 'status' | 'scheduled_at'>,
  now: Date,
): boolean {
  if (row.status === 'sending' || row.status === 'waiting_for_chats') return true;
  if (row.status !== 'scheduled' || row.scheduled_at === null) return false;
  return Date.parse(row.scheduled_at) <= now.getTime() + DUE_SOON_MS;
}

/** Whether any of the rows is live at `now` (see {@link isLive}). */
function anyLive(rows: readonly Broadcast[], now: Date): boolean {
  return rows.some((row) => isLive(row, now));
}

/** What the hero reads: every broadcast on its way, and the sent ones. */
const HERO_QUERY: Record<string, string> = {
  status: [...ON_THE_WAY_STATUSES, 'done'].join(','),
};

/**
 * The hero's read (up to 100 rows). It holds every broadcast on its way whatever the list
 * filters, so the list and the status counts read it too, to tell whether one is live;
 * `poll` makes this read itself poll.
 */
function useHeroRead(accountId: string | null, poll: boolean) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: [
      ...broadcastsQueryKeys.list(organizationId, accountId, HERO_QUERY),
      'totals',
    ],
    queryFn: () => api.listBroadcasts(accountId ?? '', HERO_QUERY, undefined, 100),
    enabled: organizationId !== null && accountId !== null,
    notifyOnError: false,
    refetchInterval: poll ? BROADCAST_POLL_MS : false,
  });
}

/** Whether a broadcast the hero reads is live at `now`. */
function useHeroLive(accountId: string | null, now: Date): boolean {
  return anyLive(useHeroRead(accountId, false).data?.rows ?? [], now);
}

/** One account's broadcasts, filtered by status and name; polls while one is live. */
export function useBroadcastList(
  accountId: string | null,
  query: Record<string, string>,
) {
  const organizationId = useOrganizationId();
  const now = useNow();
  const heroLive = useHeroLive(accountId, now);
  // Polling follows the loaded rows: on while any of them is live — the list's own, or the
  // hero's, which hold every broadcast on its way whatever the list filters — so the
  // progress bars fill and a finished send settles; off once none is. Adjusted while rendering.
  const [polling, setPolling] = useState(false);
  const list = useCursorList<Broadcast, api.BroadcastPage>({
    queryKey: broadcastsQueryKeys.list(organizationId, accountId, query),
    queryFn: (after) => api.listBroadcasts(accountId ?? '', query, after),
    enabled: organizationId !== null && accountId !== null,
    notifyOnError: false,
    ...(polling ? { refetchInterval: BROADCAST_POLL_MS } : {}),
  });
  const live = heroLive || anyLive(list.rows, now);
  if (live !== polling) setPolling(live);
  return list;
}

/**
 * How many broadcasts each status holds — magnozy-be's estimated total of a
 * one-row page per status (the status menu's count pills). `null` until read.
 * Polls while a broadcast is live.
 */
export function useStatusCounts(
  accountId: string | null,
): Record<BroadcastFilter, number | null> {
  const organizationId = useOrganizationId();
  const live = useHeroLive(accountId, useNow());
  const results = useQueries({
    queries: BROADCAST_FILTERS.map((status) => {
      const query: Record<string, string> =
        status === 'all' ? {} : { status: FILTER_STATUSES[status].join(',') };
      return {
        queryKey: [
          ...broadcastsQueryKeys.list(organizationId, accountId, query),
          'count',
        ],
        queryFn: () => api.listBroadcasts(accountId ?? '', query, undefined, 1),
        enabled: organizationId !== null && accountId !== null,
        staleTime: 30_000,
        refetchInterval: live ? BROADCAST_POLL_MS : false,
      };
    }),
  });
  return Object.fromEntries(
    BROADCAST_FILTERS.map((status, index) => {
      const data = results[index]?.data;
      return [status, data ? (data.estimatedTotal ?? data.rows.length) : null];
    }),
  ) as Record<BroadcastFilter, number | null>;
}

/**
 * The hero's numbers: broadcasts on their way, and people reached so far. Polls while
 * a broadcast is live.
 */
export function useBroadcastTotals(accountId: string | null): {
  onTheWay: number;
  reached: number;
} {
  const live = useHeroLive(accountId, useNow());
  const totals = useHeroRead(accountId, live);
  return useMemo(() => {
    const rows = totals.data?.rows ?? [];
    return {
      onTheWay: rows.filter((row) => ON_THE_WAY_STATUSES.includes(row.status)).length,
      reached: rows.reduce((sum, row) => sum + row.numbers.sent, 0),
    };
  }, [totals.data]);
}

/** One broadcast; polls while it sends (the report's live tiles). */
export function useBroadcast(broadcastId: string) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: broadcastsQueryKeys.one(organizationId, broadcastId),
    queryFn: () => api.getBroadcast(broadcastId),
    enabled: organizationId !== null && broadcastId !== '',
    notifyOnError: false,
    refetchInterval: (query) =>
      query.state.data?.status === 'sending' ? BROADCAST_POLL_MS : false,
    refetchIntervalInBackground: false,
  });
}

/** The keys every broadcast write refreshes. */
function useBroadcastWriteKeys() {
  const organizationId = useOrganizationId();
  return [broadcastsQueryKeys.all(organizationId)];
}

/** Cancel a broadcast; the toast names it. */
export function useCancelBroadcast() {
  return useAppMutation({
    mutationFn: (broadcast: Broadcast, action) =>
      api.cancelBroadcast(broadcast.id, action.idempotencyKey),
    invalidateKeys: useBroadcastWriteKeys(),
    successMessage: (_data, broadcast) =>
      t(BROADCASTS_KEYS.toast.cancelled, { name: broadcast.name }),
  });
}

/** Delete a draft; a broadcast on its way answers 409 and says to cancel first. */
export function useDeleteBroadcast() {
  return useAppMutation({
    mutationFn: async (broadcast: Broadcast) => {
      try {
        await api.deleteBroadcast(broadcast.id);
      } catch (error) {
        if (isHttpError(error) && error.status === 409) {
          notify.error(t(BROADCASTS_KEYS.toast.active));
        }
        throw error;
      }
    },
    invalidateKeys: useBroadcastWriteKeys(),
    successMessage: (_data, broadcast) =>
      t(BROADCASTS_KEYS.toast.deleted, { name: broadcast.name }),
  });
}

/** The account's saved segments. */
export function useSegments(accountId: string | null) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: broadcastsQueryKeys.segments(organizationId, accountId),
    queryFn: () => api.listSegments(accountId ?? ''),
    enabled: organizationId !== null && accountId !== null,
    notifyOnError: false,
  });
}

/** The account's tags with their counts. */
export function useContactTags(accountId: string | null) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: broadcastsQueryKeys.tags(organizationId, accountId),
    queryFn: () => api.listContactTags(accountId ?? ''),
    enabled: organizationId !== null && accountId !== null,
    notifyOnError: false,
  });
}

/** A broadcast's recipients; read again whenever its numbers move. */
export function useBroadcastRecipients(broadcast: Broadcast | undefined) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: [
      ...broadcastsQueryKeys.recipients(organizationId, broadcast?.id ?? ''),
      broadcast?.numbers,
    ],
    queryFn: () => api.listBroadcastRecipients(broadcast?.id ?? ''),
    enabled: organizationId !== null && broadcast !== undefined,
    notifyOnError: false,
  });
}
