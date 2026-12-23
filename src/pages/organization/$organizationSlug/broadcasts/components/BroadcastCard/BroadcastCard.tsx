import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import {
  type AppIcon,
  Calendar,
  Check,
  Copy,
  Eye,
  Pencil,
  Send,
  Tag,
  Trash,
  Users,
  X,
} from '@/shared/icons/index.ts';

import {
  broadcastActionTestId,
  broadcastCardTestId,
  BROADCASTS_KEYS,
  BROADCASTS_NS,
} from '../../broadcasts.constants.ts';
import {
  actionsOf,
  audienceOf,
  type BroadcastAction,
  hasReport,
  stickerToneOf,
} from '../../shared/broadcast-status.ts';
import type {
  Broadcast,
  BroadcastStatus,
  Segment,
} from '../../shared/broadcasts-contracts.ts';
import { BroadcastStatusChip } from '../../shared/components/BroadcastStatusChip/index.ts';
import {
  audienceLine,
  type CardFormat,
  showsAudienceCount,
  whenLine,
} from './broadcast-card-lines.ts';

const KEYS = BROADCASTS_KEYS.card;

const STICKER_ICONS: Readonly<Record<BroadcastStatus, AppIcon>> = {
  draft: Pencil,
  scheduled: Calendar,
  waiting_for_chats: Calendar,
  sending: Send,
  done: Check,
  cancelled: X,
};

const ACTION_ICONS: Readonly<Record<BroadcastAction, AppIcon>> = {
  edit: Pencil,
  delete: Trash,
  cancel: X,
  report: Eye,
  duplicate: Copy,
};

const ACTION_LABELS = {
  edit: KEYS.edit,
  delete: KEYS.delete,
  cancel: KEYS.cancel,
  report: KEYS.report,
  duplicate: KEYS.duplicate,
} as const;

/** The card's formatters: `12 Dec 2026, 10:00`, `20 Nov`, `2d ago`. */
function useCardFormat(): CardFormat {
  const { formatDate, formatNumber } = useLocaleFormat();
  return {
    dateTime: (iso) =>
      formatDate(iso, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    dayMonth: (iso) => formatDate(iso, { day: 'numeric', month: 'short' }),
    ago: (iso) => formatAgo(iso, formatNumber),
  };
}

/** "{sent} of {total} sent" over a 6px bar that fills as it sends. */
function SendingProgress({ broadcast }: { broadcast: Broadcast }) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const { sent, matched } = broadcast.numbers;
  const total = Math.max(matched, sent);
  const percent = total === 0 ? 0 : Math.round((sent / total) * 100);
  const label = t(KEYS.progress, {
    sent: formatNumber(sent),
    total: formatNumber(total),
  });
  return (
    <div className="flex w-full min-w-40 flex-col gap-1 md:w-55">
      {/* Prototype `data-fw-bcprog`: 12px semibold sans in ink, 4px over the bar. */}
      <span className="text-foreground text-xs font-semibold whitespace-nowrap">
        {label}
      </span>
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

/** Sent · Replied · Tapped for a finished broadcast, and for one waiting for chats so far. */
function SentStats({ broadcast }: { broadcast: Broadcast }) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const stats = [
    { key: 'sent', label: t(KEYS.stats.sent), value: broadcast.numbers.sent },
    { key: 'replied', label: t(KEYS.stats.replied), value: broadcast.numbers.replies },
    { key: 'tapped', label: t(KEYS.stats.tapped), value: broadcast.numbers.taps },
  ];
  return (
    <dl className="grid grid-cols-[repeat(3,4rem)] gap-x-3 gap-y-0.5">
      {stats.map((stat) => (
        <div key={stat.key} className="flex flex-col-reverse">
          <dt className="text-caption text-muted-foreground">{stat.label}</dt>
          <dd className="font-heading text-base leading-[1.1] font-extrabold tracking-[-0.02em]">
            {formatNumber(stat.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The card's action buttons for a writer. */
function CardActions({
  broadcast,
  actions,
  onAction,
}: {
  broadcast: Broadcast;
  actions: readonly BroadcastAction[];
  onAction: (action: BroadcastAction, broadcast: Broadcast) => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { name } = broadcast;
  return (
    // Desktop with a mouse: the actions show on hover or focus (broadcasts.md › Row actions).
    <div className="relative z-1 flex gap-1 justify-self-end transition-opacity duration-150 [grid-area:actions] md:gap-4.5 md:pointer-fine:opacity-0 md:pointer-fine:group-focus-within:opacity-100 md:pointer-fine:group-hover:opacity-100">
      {actions.map((action) => {
        const Icon = ACTION_ICONS[action];
        const danger = action === 'delete' || action === 'cancel';
        return (
          <Button
            key={action}
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label={t(ACTION_LABELS[action], { name })}
            title={t(ACTION_LABELS[action], { name })}
            data-testid={broadcastActionTestId(action, broadcast.id)}
            className={cn(
              'rounded-xl',
              danger && 'text-destructive hover:bg-destructive/10',
            )}
            onClick={(event) => {
              event.stopPropagation();
              onAction(action, broadcast);
            }}
          >
            <Icon aria-hidden />
          </Button>
        );
      })}
    </div>
  );
}

/**
 * Desktop: one row — sticker · name over chip and reach (20rem) · audience and timing ·
 * progress or numbers · actions. Phones: sticker, chip and actions on top, then the name,
 * the reach, the audience line and the progress (broadcasts.md › Anatomy).
 */
const CARD_CLASS = cn(
  'group bg-card border-border grid items-center gap-x-2 gap-y-2.5 rounded-xl border px-4 pt-3 pb-3.5',
  'grid-cols-[auto_minmax(0,1fr)_auto] [grid-template-areas:"sticker_chip_actions""body_body_body""meta_meta_meta""extra_extra_extra"]',
  'md:grid-cols-[auto_20rem_minmax(0,1fr)_auto_auto] md:gap-x-4.5 md:py-3 md:[grid-template-areas:"sticker_body_meta_extra_actions"]',
);

/**
 * The card's frame. A card with a report opens it from anywhere: its name is the
 * one control ({@link CardName}), stretched over the card — a box with the role of a
 * button could not hold the card's heading and action buttons (nested-interactive).
 */
function CardFrame({ openable, children }: { openable: boolean; children: ReactNode }) {
  return (
    <div
      data-slot="broadcast-card"
      className={cn(
        CARD_CLASS,
        openable &&
          'relative cursor-pointer transition-transform duration-150 hover:-translate-y-0.5',
      )}
    >
      {children}
    </div>
  );
}

/**
 * The card's name: with a report, the button that opens it (named "Open the report for …"),
 * its hit area and focus ring stretched over the whole card.
 */
function CardName({
  name,
  label,
  onOpen,
}: {
  name: string;
  label: string;
  onOpen: (() => void) | null;
}) {
  if (onOpen === null) return name;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onOpen}
      data-slot="broadcast-open"
      className="focus-visible:after:ring-ring max-w-full cursor-pointer truncate text-start outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2"
    >
      {name}
    </button>
  );
}

/**
 * One broadcast's card (broadcasts.md › Anatomy): a tilted status sticker,
 * the name over its status chip and reach, the audience and timing line, the
 * live progress (Sending) or the three numbers (Sent, Waiting for chats), and
 * the status's actions for writers. Those three cards open the report.
 */
export function BroadcastCard({
  broadcast,
  index,
  segments,
  isPaused,
  canWrite,
  onOpenReport,
  onAction,
}: {
  broadcast: Broadcast;
  /** Its place in the list — stickers tilt left and right in turn. */
  index: number;
  segments: readonly Segment[];
  /** The account is paused: that is said over the list, so a stop does not read "On hold". */
  isPaused: boolean;
  canWrite: boolean;
  onOpenReport: (broadcast: Broadcast) => void;
  onAction: (action: BroadcastAction, broadcast: Broadcast) => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const format = useCardFormat();
  const Sticker = STICKER_ICONS[broadcast.status];
  const actions = canWrite ? actionsOf(broadcast.status) : [];
  const AudienceIcon = audienceOf(broadcast).kind === 'tags' ? Tag : Users;
  const { name, status } = broadcast;
  const onHold = broadcast.sending_stop !== null && !isPaused;
  const openReport = hasReport(status) ? () => onOpenReport(broadcast) : null;

  return (
    <li
      data-testid={broadcastCardTestId(broadcast.id)}
      data-status={status}
      className="animate-fade-in-up list-none"
    >
      <CardFrame openable={openReport !== null}>
        <span
          aria-hidden="true"
          className={cn(
            'grid size-10 flex-none place-items-center rounded-md [grid-area:sticker] md:size-9',
            index % 2 === 0 ? '-rotate-5' : 'rotate-4',
            'text-foreground',
            TONE_CLASSES[stickerToneOf(status)].bg,
          )}
        >
          <Sticker className="size-5" />
        </span>
        <BroadcastStatusChip
          status={status}
          onHold={onHold}
          className="justify-self-start [grid-area:chip] md:hidden"
        />
        <div className="flex min-w-0 flex-col gap-1 [grid-area:body]">
          <h2 className="font-heading truncate text-[0.9375rem] font-bold max-md:text-xl max-md:font-extrabold max-md:whitespace-normal">
            <CardName name={name} label={t(KEYS.open, { name })} onOpen={openReport} />
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <BroadcastStatusChip
              status={status}
              onHold={onHold}
              className="max-md:hidden"
            />
            {showsAudienceCount(broadcast) ? (
              <span className="text-caption text-muted-foreground font-mono">
                {t(KEYS.to, {
                  count: broadcast.numbers.matched,
                  formattedCount: formatNumber(broadcast.numbers.matched),
                })}
              </span>
            ) : null}
          </div>
        </div>
        <p className="flex min-w-0 items-start gap-1.5 text-[0.84375rem] font-semibold [grid-area:meta]">
          <AudienceIcon
            aria-hidden
            className="text-muted-foreground mt-0.5 size-3.5 flex-none"
          />
          <span>
            {audienceLine(t, broadcast, segments)} · {whenLine(t, broadcast, format)}
          </span>
        </p>
        {openReport !== null ? (
          <div className="min-w-0 [grid-area:extra]">
            {status === 'sending' ? (
              <SendingProgress broadcast={broadcast} />
            ) : (
              <SentStats broadcast={broadcast} />
            )}
          </div>
        ) : null}
        {actions.length > 0 ? (
          <CardActions broadcast={broadcast} actions={actions} onAction={onAction} />
        ) : null}
      </CardFrame>
    </li>
  );
}
