import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { cn } from '@/lib/utils.ts';
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { SkeletonRows } from '@/shared/components/SkeletonRows/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import {
  CONTENT_FADE_IN_CLASS,
  useShowAfter,
} from '@/shared/hooks/useShowAfter/index.ts';
import { X } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../../broadcasts.constants.ts';
import type { RecipientFilter as Filter } from '../../../broadcasts.search.ts';
import {
  filterCounts,
  matchesFilter,
  type Recipient,
} from '../../../shared/broadcast-recipients.ts';
import type { Broadcast } from '../../../shared/broadcasts-contracts.ts';
import { BroadcastStatusChip } from '../../../shared/components/BroadcastStatusChip/index.ts';
import { FunnelTiles } from '../FunnelTiles/index.ts';
import { RecipientFilter } from '../RecipientFilter/index.ts';
import { RecipientList } from '../RecipientList/index.ts';

const KEYS = BROADCASTS_KEYS.report;

/** "Sending… {done} of {total}" over the live bar; "{done} of {total}" while Instagram holds it. */
function SendingBar({ broadcast, onHold }: { broadcast: Broadcast; onHold: boolean }) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const { matched, sent, skipped, failed } = broadcast.numbers;
  const done = sent + skipped + failed;
  const total = Math.max(matched, done);
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const counts = { done: formatNumber(done), total: formatNumber(total) };
  const label = t(onHold ? KEYS.progressOnHold : KEYS.progress, counts);
  return (
    <div
      data-testid={BROADCASTS_TEST_IDS.reportProgress}
      className="flex flex-col gap-1.5"
    >
      <div className="flex justify-between text-sm font-semibold">
        <span>{label}</span>
        <span className="text-muted-foreground font-mono text-xs">
          {formatNumber(percent / 100, { style: 'percent' })}
        </span>
      </div>
      {/* The visible label above says the progress; the bar is its picture. */}
      <div
        aria-hidden
        data-slot="pill"
        className="bg-muted h-1.5 overflow-hidden rounded-full"
      >
        <div
          data-slot="pill"
          className="bg-switch-on h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

/** Status chip · "Sent 2d ago" / "Started 20m ago" · "From {@handle}". */
function ReportMeta({
  broadcast,
  onHold,
  handle,
}: {
  broadcast: Broadcast;
  onHold: boolean;
  handle: string | null;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const ago = (iso: string) => formatAgo(iso, formatNumber);
  const when =
    broadcast.status !== 'done'
      ? t(KEYS.startedAgo, {
          ago: ago(broadcast.started_at ?? broadcast.updated_at),
        })
      : t(KEYS.sentAgo, {
          ago: ago(broadcast.finished_at ?? broadcast.started_at ?? broadcast.updated_at),
        });
  return (
    <p className="text-body text-muted-foreground flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
      <BroadcastStatusChip status={broadcast.status} onHold={onHold} />
      {/* "{when} · From @x" wraps as one unit, so the dot never leads a line. */}
      <span>
        {when}
        {handle ? ` · ${t(KEYS.from, { handle })}` : null}
      </span>
    </p>
  );
}

/** The recipient list under its filter, or its loading and error states. */
function RecipientsBody({
  recipients,
  error,
  onRetry,
  filter,
  onOpenChat,
}: {
  recipients: readonly Recipient[] | undefined;
  error: boolean;
  onRetry: () => void;
  filter: Filter;
  onOpenChat: (recipient: Recipient) => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  if (error) return <RetryError message={t(KEYS.recipientsError)} onRetry={onRetry} />;
  if (recipients === undefined) return <SkeletonRows rows={4} avatar />;
  return (
    <RecipientList
      recipients={recipients.filter((recipient) => matchesFilter(recipient, filter))}
      emptyLabel={
        filter === 'all'
          ? t(KEYS.noRecipients)
          : t(KEYS.emptyFilter, { filter: t(KEYS.filters[filter]) })
      }
      onOpenChat={onOpenChat}
    />
  );
}

/**
 * The broadcast report (broadcast-report.md): a bottom sheet — 900px wide,
 * up to 92dvh, sliding up over 340ms; full screen on phones — with the name,
 * status and timing, the live bar while sending, the six funnel tiles and
 * the recipients with their filter.
 */
export function ReportSheet({
  testId,
  broadcast,
  handle,
  holdNote = null,
  recipients,
  recipientsError,
  onRetryRecipients,
  filter,
  onFilterChange,
  onOpenChat,
  onClose,
}: {
  testId: string;
  /** `undefined` while it loads. */
  broadcast: Broadcast | undefined;
  handle: string | null;
  /** Why Instagram stopped it, over the tiles; the chip then reads "On hold" (bug 26). */
  holdNote?: ReactNode;
  /** `undefined` while they load. */
  recipients: readonly Recipient[] | undefined;
  recipientsError: boolean;
  onRetryRecipients: () => void;
  filter: Filter;
  onFilterChange: (next: Filter) => void;
  onOpenChat: (recipient: Recipient) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const rows = recipients ?? [];
  const name = broadcast?.name ?? '';
  // A fast load never draws the skeleton; a slow one fades the report in where it stood.
  const showSkeleton = useShowAfter();
  const [waited] = useState(() => broadcast === undefined);

  return (
    <BottomSheet
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <BottomSheetContent
        size="picker"
        aria-describedby={undefined}
        // The close × does not grab focus (and its ring) on open; the sheet holds it.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement | null)?.focus({ preventScroll: true });
        }}
        aria-label={name ? t(KEYS.aria, { name }) : undefined}
        data-testid={testId}
        // Phones: up to 92dvh, as desktop, so the sheet starts where the prototype's does
        // (the shared 88dvh cap set it ~30px lower).
        // One height while loading and loaded, so nothing jumps when the report arrives.
        className="flex h-[92dvh] flex-col data-[vaul-drawer-direction=bottom]:max-h-[92dvh] md:h-[min(92dvh,56.25rem)]"
      >
        <BottomSheetHeader className="border-border items-start border-b pb-4 md:px-6">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <BottomSheetTitle className="truncate text-xl font-extrabold">
              {name || t(BROADCASTS_KEYS.title)}
            </BottomSheetTitle>
            {broadcast ? (
              <ReportMeta
                broadcast={broadcast}
                onHold={holdNote !== null}
                handle={handle}
              />
            ) : null}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label={t(KEYS.close)}
            title={t(KEYS.closeHint)}
            data-testid={BROADCASTS_TEST_IDS.reportClose}
            onClick={onClose}
            // The design's filled grey close disc, no edge (prototype report sheet).
            className="bg-muted hover:bg-accent rounded-md"
          >
            <X aria-hidden />
          </Button>
        </BottomSheetHeader>
        <BottomSheetBody
          className={cn(
            'flex flex-col gap-4 pt-4.5 max-md:pt-3 md:px-6',
            broadcast && waited && CONTENT_FADE_IN_CLASS,
          )}
        >
          {broadcast ? (
            <>
              {holdNote}
              {broadcast.status === 'sending' ? (
                <SendingBar broadcast={broadcast} onHold={holdNote !== null} />
              ) : null}
              <FunnelTiles broadcast={broadcast} />
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h3 className="font-heading text-base font-extrabold">
                  {t(KEYS.recipients)}
                </h3>
                <RecipientFilter
                  value={filter}
                  counts={filterCounts(rows)}
                  onChange={onFilterChange}
                />
              </div>
              <RecipientsBody
                recipients={recipients}
                error={recipientsError}
                onRetry={onRetryRecipients}
                filter={filter}
                onOpenChat={onOpenChat}
              />
            </>
          ) : null}
          {!broadcast && showSkeleton ? <PanelSkeleton /> : null}
        </BottomSheetBody>
      </BottomSheetContent>
    </BottomSheet>
  );
}
