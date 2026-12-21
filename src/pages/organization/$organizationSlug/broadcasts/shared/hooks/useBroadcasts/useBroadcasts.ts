import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';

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
import { FILTER_STATUSES, isLive, ON_THE_WAY_STATUSES } from '../../broadcast-status.ts';
import * as api from '../../broadcasts-api.ts';
import type { Broadcast } from '../../broadcasts-contracts.ts';
import { broadcastsQueryKeys } from '../../broadcasts-query-keys.ts';

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(key, { ns: BROADCASTS_NS, ...options });

/** How often a list or report with a broadcast on its way reads again. */
export const BROADCAST_POLL_MS = 5000;

/** What the live check reads: the broadcasts on their way, and only those. */
const ON_THE_WAY_QUERY: Record<string, string> = {
  status: ON_THE_WAY_STATUSES.join(','),
};

/** Whether any of the rows is live at `now` (see {@link isLive}). */
function anyLive(rows: readonly Broadcast[] | undefined, now: Date): boolean {
  return (rows ?? []).some((row) => isLive(row, now));
}

/**
 * Whether one of the account's broadcasts is live ({@link isLive}) at the clock `useNow`
 * keeps. The list, the hero and the status counts poll while it is, whatever the list
 * filters, so a send that finishes or a schedule that starts shows without a reload.
 *
 * @remarks
 * It reads the broadcasts on their way only, so sent ones never crowd out a long-scheduled
 * one. That read holds up to 100, newest first: past 100 on their way at once, the older
 * ones go unseen. It polls itself while one is live, so it sees the last one settle.
 *
 * A paused account (`isPaused`) holds every send, so nothing it has on the way settles: it
 * is never live and nothing polls until it is resumed — which refreshes the account list,
 * and with it this answer.
 */
export function useBroadcastsLive(accountId: string | null, isPaused: boolean): boolean {
  const organizationId = useOrganizationId();
  const now = useNow();
  const onTheWay = useAppQuery({
    queryKey: [
      ...broadcastsQueryKeys.list(organizationId, accountId, ON_THE_WAY_QUERY),
      'live',
    ],
    queryFn: () => api.listBroadcasts(accountId ?? '', ON_THE_WAY_QUERY, undefined, 100),
    enabled: organizationId !== null && accountId !== null,
    notifyOnError: false,
    refetchInterval: (query) =>
      !isPaused && anyLive(query.state.data?.rows, now) ? BROADCAST_POLL_MS : false,
  });
  return !isPaused && anyLive(onTheWay.data?.rows, now);
}

/**
 * One account's broadcasts, filtered by status and name; polls while a broadcast is
 * `live` ({@link useBroadcastsLive}).
 */
export function useBroadcastList(
  accountId: string | null,
  query: Record<string, string>,
  live: boolean,
) {
  const organizationId = useOrganizationId();
  return useCursorList<Broadcast, api.BroadcastPage>({
    queryKey: broadcastsQueryKeys.list(organizationId, accountId, query),
    queryFn: (after) => api.listBroadcasts(accountId ?? '', query, after),
    enabled: organizationId !== null && accountId !== null,
    notifyOnError: false,
    ...(live ? { refetchInterval: BROADCAST_POLL_MS } : {}),
  });
}

/**
 * How many broadcasts each status holds — magnozy-be's estimated total of a
 * one-row page per status (the status menu's count pills). `null` until read.
 * Polls while a broadcast is `live` ({@link useBroadcastsLive}).
 */
export function useStatusCounts(
  accountId: string | null,
  live: boolean,
): Record<BroadcastFilter, number | null> {
  const organizationId = useOrganizationId();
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
 * a broadcast is `live` ({@link useBroadcastsLive}).
 */
export function useBroadcastTotals(
  accountId: string | null,
  live: boolean,
): {
  onTheWay: number;
  reached: number;
} {
  const organizationId = useOrganizationId();
  const query = { status: [...ON_THE_WAY_STATUSES, 'done'].join(',') };
  const totals = useAppQuery({
    queryKey: [...broadcastsQueryKeys.list(organizationId, accountId, query), 'totals'],
    queryFn: () => api.listBroadcasts(accountId ?? '', query, undefined, 100),
    enabled: organizationId !== null && accountId !== null,
    notifyOnError: false,
    refetchInterval: live ? BROADCAST_POLL_MS : false,
  });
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
