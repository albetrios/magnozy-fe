import { Outlet, useParams, useRouter } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { LoadMoreRow } from '@/shared/components/LoadMoreRow/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { SkeletonRows } from '@/shared/components/SkeletonRows/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { InstagramGlyph, Pause } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from './broadcasts.constants.ts';
import type { BroadcastsSearch } from './broadcasts.search.ts';
import { BroadcastCard } from './components/BroadcastCard/index.ts';
import { BroadcastConfirms } from './components/BroadcastConfirms/index.ts';
import { BroadcastsEmpty } from './components/BroadcastsEmpty/index.ts';
import { BroadcastsHero } from './components/BroadcastsHero/index.ts';
import { BroadcastsToolbar } from './components/BroadcastsToolbar/index.ts';
import { type BroadcastAction, FILTER_STATUSES } from './shared/broadcast-status.ts';
import type { Broadcast } from './shared/broadcasts-contracts.ts';
import {
  broadcastReportHref,
  broadcastsHref,
  createBroadcastHref,
  editBroadcastHref,
} from './shared/broadcasts-links.ts';
import { SendingStopNote } from './shared/components/SendingStopNote/index.ts';
import { useDuplicateBroadcast } from './shared/hooks/useBroadcastEditor/index.ts';
import {
  useBroadcastList,
  useBroadcastsLive,
  useBroadcastTotals,
  useCancelBroadcast,
  useDeleteBroadcast,
  useSegments,
  useStatusCounts,
} from './shared/hooks/useBroadcasts/index.ts';
import { useBroadcastsSearch } from './shared/hooks/useBroadcastsSearch/index.ts';

/** The list query for the URL's status and search. */
function listQueryOf(search: BroadcastsSearch): Record<string, string> {
  const query: Record<string, string> = {};
  if (search.status !== 'all') query.status = FILTER_STATUSES[search.status].join(',');
  if (search.q) query.q = search.q;
  return query;
}

/** Which empty state an empty list shows. */
function emptyReasonOf(search: BroadcastsSearch): 'none' | 'status' | 'search' {
  if (search.q) return 'search';
  if (search.status !== 'all') return 'status';
  return 'none';
}

/**
 * Broadcasts (broadcasts.md): every broadcast on the active Instagram account
 * as a card by status — Draft, Scheduled, Waiting for chats, Sending, Sent
 * (`done`, D35), Cancelled — with the hero, the status menu and search (both
 * in the URL), and each status's actions. The editor (`create/`,
 * `$broadcastId/edit/`) and the report (`$broadcastId/`) are child routes
 * drawn over the list.
 */
export function BroadcastsLayout() {
  const { t } = useTranslation(BROADCASTS_NS);
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const organizationSlug = params.organizationSlug ?? '';
  const router = useRouter();
  const { search, searchString, setSearch } = useBroadcastsSearch();
  const canWrite = useCan({ permission: 'automation:update' });
  const account = useChannelAccounts();
  const accountId = account.current?.id ?? null;
  const query = useMemo(() => listQueryOf(search), [search]);
  // A paused account holds its sends, so nothing on the way settles: no polling until resumed.
  const isPaused = account.current?.isPaused ?? false;
  const { live, sendingStop } = useBroadcastsLive(accountId, isPaused);
  const list = useBroadcastList(accountId, query, live);
  const totals = useBroadcastTotals(accountId, live);
  const statusCounts = useStatusCounts(accountId, live);
  const segments = useSegments(accountId).data ?? [];
  const cancel = useCancelBroadcast();
  const remove = useDeleteBroadcast();
  const duplicate = useDuplicateBroadcast();
  const [cancelling, setCancelling] = useState<Broadcast | null>(null);
  const [deleting, setDeleting] = useState<Broadcast | null>(null);

  const go = (href: string) => void router.navigate({ href });
  const openCreate = () => go(createBroadcastHref(organizationSlug, searchString));
  const openReport = (broadcast: Broadcast) =>
    go(broadcastReportHref(organizationSlug, broadcast.id, searchString));
  const onAction = (action: BroadcastAction, broadcast: Broadcast) => {
    if (action === 'edit')
      go(editBroadcastHref(organizationSlug, broadcast.id, searchString));
    else if (action === 'report') openReport(broadcast);
    else if (action === 'cancel') setCancelling(broadcast);
    else if (action === 'duplicate') {
      void duplicate
        .mutateAsync(broadcast)
        .then((copy) => go(editBroadcastHref(organizationSlug, copy.id, searchString)))
        .catch(() => undefined);
    } else setDeleting(broadcast);
  };

  const renderBody = () => {
    if (account.isError) {
      return <RetryError message={t(BROADCASTS_KEYS.error)} onRetry={account.refetch} />;
    }
    if (account.isLoading) return <SkeletonRows rows={3} />;
    if (accountId === null) {
      return (
        <EmptyState
          tone="peach"
          icon={<InstagramGlyph />}
          title={t(BROADCASTS_KEYS.empty.noAccountTitle)}
          description={t(BROADCASTS_KEYS.empty.noAccountBody)}
        />
      );
    }
    if (list.isError && list.rows.length === 0) {
      return (
        <RetryError
          message={t(BROADCASTS_KEYS.error)}
          onRetry={list.refetch}
          isRetrying={list.isFetching}
        />
      );
    }
    if (list.isPending) return <SkeletonRows rows={3} />;
    if (list.rows.length === 0) {
      return (
        <BroadcastsEmpty
          reason={emptyReasonOf(search)}
          canWrite={canWrite}
          onCreate={openCreate}
          onShowAll={() => setSearch({ q: '', status: 'all' })}
        />
      );
    }
    return (
      <>
        <ul data-testid={BROADCASTS_TEST_IDS.list} className="flex flex-col gap-2">
          {list.rows.map((broadcast, index) => (
            <BroadcastCard
              key={broadcast.id}
              broadcast={broadcast}
              index={index}
              segments={segments}
              isPaused={isPaused}
              canWrite={canWrite}
              onOpenReport={openReport}
              onAction={onAction}
            />
          ))}
        </ul>
        <LoadMoreRow
          paging={list}
          label={t(BROADCASTS_KEYS.loadMore)}
          testId={BROADCASTS_TEST_IDS.loadMore}
          className="pt-3"
        />
      </>
    );
  };

  return (
    <>
      <div
        data-testid={BROADCASTS_TEST_IDS.page}
        className="animate-fade-in mx-auto flex w-full max-w-[86.25rem] flex-1 flex-col px-4 pb-24 md:px-6 md:pb-6"
      >
        <BroadcastsHero
          onTheWay={totals.onTheWay}
          reached={totals.reached}
          handle={atHandle(account.current)}
          canWrite={canWrite}
        />
        {/* A paused account sends nothing (D9): say so before anyone schedules or sends. */}
        {isPaused ? (
          <p
            data-testid={BROADCASTS_TEST_IDS.paused}
            className={cn(
              'text-caption mt-2 flex items-center gap-2 rounded-xl px-3 py-2',
              TONE_CLASSES.blush.surface,
            )}
          >
            <Pause aria-hidden className="size-4 flex-none" />
            {/* Only a writer can resume it, so only a writer is told how (D9). */}
            {t(
              canWrite
                ? BROADCASTS_KEYS.paused.notice
                : BROADCASTS_KEYS.paused.noticeViewer,
              {
                handle: atHandle(account.current),
              },
            )}
          </p>
        ) : null}
        {/* Instagram stopped the sending (bug 26, D15); the owner's pause comes first. */}
        {sendingStop !== null && !isPaused ? (
          <SendingStopNote
            stop={sendingStop}
            handle={atHandle(account.current)}
            organizationSlug={organizationSlug}
            returnHref={broadcastsHref(organizationSlug, searchString)}
            className="mt-2"
          />
        ) : null}
        <BroadcastsToolbar
          search={search}
          onChange={setSearch}
          count={list.firstPage?.estimatedTotal ?? null}
          counts={statusCounts}
          canWrite={canWrite}
          onCreate={openCreate}
        />
        {renderBody()}
      </div>
      <Outlet />
      <BroadcastConfirms
        // The row as the list now has it: a scheduled one may start sending while it is open.
        cancelling={list.rows.find((row) => row.id === cancelling?.id) ?? cancelling}
        onCancellingChange={setCancelling}
        onCancel={(broadcast) => cancel.mutateAsync(broadcast)}
        deleting={deleting}
        onDeletingChange={setDeleting}
        onDelete={(broadcast) => remove.mutateAsync(broadcast)}
      />
    </>
  );
}
