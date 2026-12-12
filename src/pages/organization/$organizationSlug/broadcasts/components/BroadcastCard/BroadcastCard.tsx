import type { KeyboardEvent, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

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
import { audienceLine, type CardFormat, whenLine } from './broadcast-card-lines.ts';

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
  const { formatDate, formatRelativeTime } = useLocaleFormat();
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
    ago: (iso) => formatRelativeTime(iso),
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
    <div className="flex w-full min-w-40 flex-col gap-1.5 md:w-48">
      <span className="text-caption text-muted-foreground font-mono">{label}</span>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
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

/** Sent · Replied · Tapped for a finished broadcast. */
function SentStats({ broadcast }: { broadcast: Broadcast }) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const stats = [
    { key: 'sent', label: t(KEYS.stats.sent), value: broadcast.numbers.sent },
    { key: 'replied', label: t(KEYS.stats.replied), value: broadcast.numbers.replies },
    { key: 'tapped', label: t(KEYS.stats.tapped), value: broadcast.numbers.taps },
  ];
  return (
    <dl className="grid grid-cols-[repeat(3,4rem)] gap-1">
      {stats.map((stat) => (
        <div key={stat.key} className="flex flex-col-reverse">
          <dt className="text-caption text-muted-foreground">{stat.label}</dt>
          <dd className="font-mono text-base font-semibold">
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
    <div className="flex gap-1 max-md:order-first max-md:ms-auto">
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

const CARD_CLASS =
  'bg-card border-border flex flex-wrap items-center gap-x-4 gap-y-3 rounded-3xl border p-4';

/** The card's frame: a button that opens the report, or a plain box. */
function CardFrame({
  label,
  onOpen,
  children,
}: {
  /** The button's name; with `onOpen`, the frame is a button. */
  label: string;
  onOpen: (() => void) | null;
  children: ReactNode;
}) {
  if (onOpen === null) {
    return (
      <div data-slot="broadcast-card" className={CARD_CLASS}>
        {children}
      </div>
    );
  }
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpen();
    }
  };
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onOpen}
      onKeyDown={onKeyDown}
      data-slot="broadcast-card"
      className={cn(
        CARD_CLASS,
        // The focus ring is the theme's (`data-focus` reaches any `data-slot`).
        'cursor-pointer transition-transform duration-150 hover:-translate-y-0.5',
      )}
    >
      {children}
    </div>
  );
}

/**
 * One broadcast's card (broadcasts.md › Anatomy): a tilted status sticker,
 * the name over its status chip and reach, the audience and timing line, the
 * live progress (Sending) or the three numbers (Sent), and the status's
 * actions for writers. Sending and Sent cards open the report.
 */
export function BroadcastCard({
  broadcast,
  index,
  segments,
  canWrite,
  onOpenReport,
  onAction,
}: {
  broadcast: Broadcast;
  /** Its place in the list — stickers tilt left and right in turn. */
  index: number;
  segments: readonly Segment[];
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

  return (
    <li
      data-testid={broadcastCardTestId(broadcast.id)}
      data-status={status}
      className="animate-fade-in-up list-none"
    >
      <CardFrame
        label={t(KEYS.open, { name })}
        onOpen={hasReport(status) ? () => onOpenReport(broadcast) : null}
      >
        <span
          aria-hidden="true"
          className={cn(
            'grid size-11 flex-none place-items-center rounded-2xl',
            index % 2 === 0 ? '-rotate-5' : 'rotate-4',
            TONE_CLASSES[stickerToneOf(status)].surface,
          )}
        >
          <Sticker className="size-5" />
        </span>
        <div className="flex min-w-0 flex-1 basis-60 flex-col gap-1">
          <h2 className="font-heading truncate text-base font-bold max-md:text-xl max-md:whitespace-normal">
            {name}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <BroadcastStatusChip status={status} />
            {status === 'draft' ? null : (
              <span className="text-caption text-muted-foreground font-mono">
                {t(KEYS.to, {
                  count: broadcast.numbers.matched,
                  formattedCount: formatNumber(broadcast.numbers.matched),
                })}
              </span>
            )}
          </div>
          <p className="text-caption text-muted-foreground flex items-start gap-1.5">
            <AudienceIcon aria-hidden className="mt-0.5 size-3.5 flex-none" />
            <span>
              {audienceLine(t, broadcast, segments)} · {whenLine(t, broadcast, format)}
            </span>
          </p>
        </div>
        {status === 'sending' ? <SendingProgress broadcast={broadcast} /> : null}
        {status === 'done' ? <SentStats broadcast={broadcast} /> : null}
        {actions.length > 0 ? (
          <CardActions broadcast={broadcast} actions={actions} onAction={onAction} />
        ) : null}
      </CardFrame>
    </li>
  );
}
