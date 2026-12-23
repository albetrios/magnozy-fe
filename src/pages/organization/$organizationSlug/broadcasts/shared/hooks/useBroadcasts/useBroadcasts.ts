import { useQueries, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef } from 'react';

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
import type { Broadcast, SendingStop } from '../../broadcasts-contracts.ts';
import { broadcastsQueryKeys } from '../../broadcasts-query-keys.ts';

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(key, { ns: BROADCASTS_NS, ...options });

/** How often a list or report with a broadcast on its way reads again. */
export const BROADCAST_POLL_MS = 5000;

/**
 * How often the status counts read again without a status change the live check sees: the net
 * under the others, such as a colleague's draft. Six reads at the poll's pace took an open page
 * past magnozy-be's 100 requests a minute.
 */
const COUNTS_NET_MS = 20_000;

/**
 * How old the cancelled broadcasts behind the people reached may be: a message that was on its
 * way at the cancel still adds its person after it.
 */
const CANCELLED_MAX_AGE_MS = 10_000;

/** What the live check reads: the broadcasts on their way, and only those. */
const ON_THE_WAY_QUERY: Record<string, string> = {
  status: ON_THE_WAY_STATUSES.join(','),
};

/** What the hero reads beside the broadcasts on their way and the sent ones (#18). */
const CANCELLED_QUERY: Record<string, string> = {
  status: FILTER_STATUSES.cancelled.join(','),
};

/** Whether any of the rows is live at `now` (see {@link isLive}). */
function anyLive(rows: readonly Broadcast[] | undefined, now: Date): boolean {
  return (rows ?? []).some((row) => isLive(row, now));
}

/**
 * Whether one of the account's broadcasts is live (`live`, {@link isLive}) at the clock `useNow`
 * keeps, and Instagram's stop of the ones on their way (`sendingStop`, bug 26; `null` while they
 * send). The list and the hero poll while it is, whatever the list filters, and the status counts
 * follow its status changes, so a send that finishes or a schedule that starts shows without a
 * reload.
 *
 * @remarks
 * It reads the broadcasts on their way only, so sent ones never crowd out a long-scheduled
 * one. That read holds up to 100, newest first: past 100 on their way at once, the older
 * ones go unseen. It polls itself while one is live, so it sees the last one settle.
 *
 * A paused account (`isPaused`) holds every send, so nothing it has on the way settles: it
 * is never live and nothing polls until it is resumed — which refreshes the account list,
 * and with it this answer.
 *
 * When a broadcast it last saw live is no longer live in its next read — it was sent or
 * cancelled — every broadcasts read runs once more ({@link useRefreshOnStatusChange}): the
 * page's other polls stop with this answer, so their last read may predate the finish (#70).
 */
export function useBroadcastsLive(
  accountId: string | null,
  isPaused: boolean,
): { live: boolean; sendingStop: SendingStop | null } {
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
  const rows = onTheWay.data?.rows;
  const liveIds = useMemo(
    () => rows?.filter((row) => isLive(row, now)).map((row) => row.id) ?? null,
    [rows, now],
  );
  const statuses = useMemo(
    () =>
      rows
        ?.map((row) => `${row.id}:${row.status}`)
        .sort()
        .join() ?? null,
    [rows],
  );
  useRefreshOnStatusChange(accountId, liveIds, statuses);
  return {
    live: !isPaused && anyLive(rows, now),
    // The stop is the account's, so any stopped broadcast tells it.
    sendingStop: rows?.find((row) => row.sending_stop !== null)?.sending_stop ?? null,
  };
}

/**
 * Invalidate every broadcasts query of the organization, once, when an id in `liveIds` (the
 * live check's last read, `null` before its first) leaves the set — the broadcast reached a
 * final state. Any other change of `statuses` (each broadcast on its way with its status: one
 * started, joined or left) reads the status counts alone. `useBroadcastsLive` uses it.
 *
 * @remarks
 * The list and the hero poll only while something is live, and the live
 * check's own poll can land first: it sees the send done, the page stops being live, and their
 * last read still says "Sending" and "1 broadcast is on the way" until a reload (#70, D10).
 * One invalidation reads them — and that card — again; the live check's read that follows
 * holds the same set, so it never loops. Ids that enter the set (a schedule coming due) read
 * no more than the counts: the polls start with them. A switch to another account or workspace starts the set
 * over, so the ids it left behind refresh nothing.
 */
function useRefreshOnStatusChange(
  accountId: string | null,
  liveIds: readonly string[] | null,
  statuses: string | null,
): void {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  const lastSeen = useRef<{
    scope: string;
    ids: readonly string[];
    statuses: string | null;
  } | null>(null);
  useEffect(() => {
    if (liveIds === null) return;
    const scope = `${organizationId ?? ''}/${accountId ?? ''}`;
    const last = lastSeen.current;
    lastSeen.current = { scope, ids: liveIds, statuses };
    if (last?.scope !== scope) return;
    if (last.ids.some((id) => !liveIds.includes(id))) {
      void queryClient.invalidateQueries({
        queryKey: broadcastsQueryKeys.all(organizationId),
      });
    } else if (last.statuses !== statuses) {
      void queryClient.invalidateQueries({
        queryKey: broadcastsQueryKeys.lists(organizationId, accountId),
        predicate: (query) => query.queryKey.at(-1) === 'count',
      });
    }
  }, [organizationId, accountId, liveIds, statuses, queryClient]);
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
 * They are read again when a broadcast on its way changes status ({@link useBroadcastsLive}),
 * and every 20 seconds while one is `live`.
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
        refetchInterval: live ? COUNTS_NET_MS : false,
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
 * The hero's numbers: broadcasts on their way, and people reached so far — by a cancelled
 * broadcast too, so a cancel never takes back people who already got it (#18). Polls while a
 * broadcast is `live` ({@link useBroadcastsLive}).
 *
 * @remarks
 * The cancelled ones are a read of their own, so they never push sent ones out of the hundred a
 * read holds; both make one answer, so the number does not dip between the two after a cancel.
 * They rarely change, so a poll takes them from the cache for up to ten seconds, unless a
 * broadcast of the last answer is gone from the new one, or something refreshed the broadcasts.
 */
export function useBroadcastTotals(
  accountId: string | null,
  live: boolean,
): {
  onTheWay: number;
  reached: number;
} {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  const query = { status: [...ON_THE_WAY_STATUSES, 'done'].join(',') };
  const queryKey = [
    ...broadcastsQueryKeys.list(organizationId, accountId, query),
    'totals',
  ];
  const readCancelled = (staleTime: number) =>
    queryClient.fetchQuery({
      queryKey: [
        ...broadcastsQueryKeys.list(organizationId, accountId, CANCELLED_QUERY),
        'reached',
      ],
      queryFn: () => api.listBroadcasts(accountId ?? '', CANCELLED_QUERY, undefined, 100),
      staleTime,
    });
  const totals = useAppQuery({
    queryKey,
    queryFn: async () => {
      const last = queryClient.getQueryData<Broadcast[]>(queryKey) ?? [];
      const [page, known] = await Promise.all([
        api.listBroadcasts(accountId ?? '', query, undefined, 100),
        readCancelled(CANCELLED_MAX_AGE_MS),
      ]);
      const ids = new Set(page.rows.map((row) => row.id));
      const hasLeft = last.some((row) => row.status !== 'cancelled' && !ids.has(row.id));
      const cancelled = hasLeft ? await readCancelled(0) : known;
      // A cancel between the two reads puts a broadcast in both: it counts once.
      const rows = [...page.rows, ...cancelled.rows];
      return [...new Map(rows.map((row) => [row.id, row])).values()];
    },
    enabled: organizationId !== null && accountId !== null,
    notifyOnError: false,
    refetchInterval: live ? BROADCAST_POLL_MS : false,
  });
  return useMemo(() => {
    const rows = totals.data ?? [];
    return {
      onTheWay: rows.filter((row) => ON_THE_WAY_STATUSES.includes(row.status)).length,
      reached: rows.reduce((sum, row) => sum + row.numbers.sent, 0),
    };
  }, [totals.data]);
}

/**
 * One broadcast; polls while it is live ({@link isLive}): the report's numbers move while it sends
 * or waits for chats, and an open editor sees a scheduled one start (#17).
 *
 * @remarks
 * It is read on every opening: a cached copy may say "scheduled" of one that is sending by now.
 * `isFetchedAfterMount` tells that read from the cached copy, so a page decides where a broadcast
 * belongs (its report, the editor, the list) from the fresh one only.
 */
export function useBroadcast(broadcastId: string) {
  const organizationId = useOrganizationId();
  const now = useNow();
  return useAppQuery({
    queryKey: broadcastsQueryKeys.one(organizationId, broadcastId),
    queryFn: () => api.getBroadcast(broadcastId),
    staleTime: 0,
    enabled: organizationId !== null && broadcastId !== '',
    notifyOnError: false,
    refetchInterval: (query) =>
      query.state.data && isLive(query.state.data, now) ? BROADCAST_POLL_MS : false,
    refetchIntervalInBackground: false,
  });
}

/** The keys every broadcast write refreshes. */
function useBroadcastWriteKeys() {
  const organizationId = useOrganizationId();
  return [broadcastsQueryKeys.all(organizationId)];
}

/**
 * Cancel a broadcast; the toast names it. A refused or unanswered one reads the broadcasts again
 * too: it may be cancelled, or already sent.
 */
export function useCancelBroadcast() {
  const queryClient = useQueryClient();
  const organizationId = useOrganizationId();
  return useAppMutation({
    mutationFn: async (broadcast: Broadcast, action) => {
      try {
        return await api.cancelBroadcast(broadcast.id, action.idempotencyKey);
      } catch (error) {
        void queryClient.invalidateQueries({
          queryKey: broadcastsQueryKeys.all(organizationId),
        });
        throw error;
      }
    },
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
