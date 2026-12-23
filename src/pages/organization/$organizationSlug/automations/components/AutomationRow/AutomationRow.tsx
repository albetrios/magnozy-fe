import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { SwipeRow } from '@/shared/components/SwipeRow/index.ts';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import {
  type AppIcon,
  ArrowRight,
  Copy,
  Info,
  MessageSquareReply,
  MoreHorizontal,
  PauseGlyph,
  Play,
  Trash,
} from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import {
  agoOf,
  canAnswerMissedComments,
  tappedPercentOf,
  toggleActionOf,
} from '../../automations.model.ts';
import type { PickableMedia } from '../../shared/account-media.ts';
import {
  type AnsweringContext,
  type AutomationRow as Row,
  displayStatusOf,
  stoppedReasonOf,
} from '../../shared/automation-contracts.ts';
import {
  type AutomationSummary,
  automationSummaryOf,
} from '../../shared/automation-summary.ts';
import { StatusPill } from '../../shared/components/StatusPill/index.ts';
import { TRIGGER_META, triggerLook } from '../../shared/trigger-catalog.ts';
import { RowThumb } from './RowThumb.tsx';

/**
 * Rise delays, 40ms apart (automations.md › Motion, H:6967) — literal classes so Tailwind
 * sees each; rows past the last share its delay.
 */
const STAGGER = [
  '[animation-delay:0ms]',
  '[animation-delay:40ms]',
  '[animation-delay:80ms]',
  '[animation-delay:120ms]',
  '[animation-delay:160ms]',
  '[animation-delay:200ms]',
  '[animation-delay:240ms]',
  '[animation-delay:280ms]',
  '[animation-delay:320ms]',
  '[animation-delay:360ms]',
  '[animation-delay:400ms]',
  '[animation-delay:440ms]',
] as const;

/**
 * Props for one automation row: the row, its position, swipe mode and its open, toggle,
 * duplicate, answer-missed-comments and delete handlers.
 */
export interface AutomationRowProps {
  row: Row;
  /** What decides, besides the row, whether it answers: the account's pause and the time. */
  context: AnsweringContext;
  index: number;
  /** ≤ 999px on a touch screen: the row swipes to reveal its actions. */
  swipe: boolean;
  onOpen: () => void;
  onToggle: () => void;
  onDuplicate: () => void;
  /** "Answer missed comments" — offered on a live comment or ad-comment automation only. */
  onAnswerMissed?: () => void;
  onDelete: () => void;
  /** The post it listens to, when loaded (picture, link); the way-to-start icon otherwise. */
  media?: PickableMedia | null;
}

/** The meta line's "where": a translation key, and a date range's two ends when it names one. */
interface Where {
  key: string;
  range?: { start: string; end: string };
}

/**
 * Pure: the meta line's "where" (automations.md › Data display, H:42). A comment automation
 * says which posts it answers (bug 20): one post (or the next post once posted) "Comments on
 * your post" ("…reel" when its preview is a reel), the next post "Comments on your next post",
 * a date range "Comments on posts from {start}–{end}", any post "Comments on any post". With no
 * `targetScope` (an older server) it says what it said before: one post, or any post. Every
 * other row names its way to start.
 */
const whereOf = (row: Row, media: PickableMedia | null): Where => {
  if (row.triggerType !== 'comment') return { key: KEYS.trigger.where(row.triggerType) };
  const yourPost = {
    key: media?.kind === 'reel' ? KEYS.trigger.whereYourReel : KEYS.trigger.whereYourPost,
  };
  const anyPost = { key: KEYS.trigger.where(row.triggerType) };
  switch (row.targetScope) {
    case undefined:
      return row.postId ? yourPost : anyPost;
    case 'specific':
    case 'from_post':
      return yourPost;
    case 'next':
      return row.postId ? yourPost : { key: KEYS.trigger.whereNextPost };
    case 'between':
      return row.targetStartsAt && row.targetEndsAt
        ? {
            key: KEYS.trigger.whereDateRange,
            range: { start: row.targetStartsAt, end: row.targetEndsAt },
          }
        : { key: KEYS.trigger.whereDates };
    default:
      return anyPost;
  }
};

/** Each end of a date range: day and short month, in the viewer's language and time zone. */
const DAY_AND_MONTH: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };

/** A date range's two ends for the "where" sentence, as day and short month; `{}` otherwise. */
function whereValuesOf({
  where,
  formatDate,
}: {
  where: Where;
  formatDate: (iso: string, options?: Intl.DateTimeFormatOptions) => string;
}): Record<string, string> {
  if (!where.range) return {};
  return {
    start: formatDate(where.range.start, DAY_AND_MONTH),
    end: formatDate(where.range.end, DAY_AND_MONTH),
  };
}

/** Pure: the sign a gained-followers count prints with (`+` when above zero). */
const signOf = (value: number) => (value > 0 ? '+' : '');

/**
 * One automation as a card row (automations.md › Data display): thumb · name + meta ·
 * summary · stats · status · ⋯. A grid of six columns from 1181px, narrower to 1000px, then
 * the three-line narrow grid (`thumb name status more` / stats / summary) with the swipe
 * (168px open, 84px snap, 220ms, long-press 480ms — `SwipeRow`). The whole row opens the
 * builder through one stretched button; the ⋯ menu sits above it.
 */
export function AutomationRow({
  row,
  context,
  index,
  swipe,
  onOpen,
  onToggle,
  onDuplicate,
  onAnswerMissed,
  onDelete,
  media = null,
}: AutomationRowProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const { formatNumber, formatDate } = useLocaleFormat();
  const { tone, icon: TriggerIcon } = triggerLook(row.triggerType);
  const status = displayStatusOf(row, context);
  const toggle = toggleActionOf(row);
  const ToggleIcon = toggle === 'pause' ? PauseGlyph : Play;
  const toggleLabel = t(KEYS.menu[toggle]);
  const runs = formatNumber(row.runsStarted, {
    notation: 'compact',
    maximumFractionDigits: 1,
  });
  const tappedPercent = tappedPercentOf(row);
  const tapped = tappedPercent === null ? null : `${formatNumber(tappedPercent)}%`;
  const summary = automationSummaryOf(row);
  const followers =
    summary.followersGained === null
      ? null
      : `${signOf(summary.followersGained)}${formatNumber(summary.followersGained, {
          notation: 'compact',
          maximumFractionDigits: 1,
        })}`;
  const ago = agoOf(row.updatedAt);
  const where = whereOf(row, media);
  const whereText = t(where.key, whereValuesOf({ where, formatDate }));
  const extras = [
    row.hasWindow ? t(KEYS.row.chipDates) : null,
    row.answersAnything ? t(KEYS.row.chipAnything) : null,
  ].filter((chip) => chip !== null);

  const card = (
    <div
      data-testid={IDS.row(row.id)}
      data-status={status}
      className={cn(
        'group/row bg-card text-foreground relative grid min-h-18 items-center gap-x-4.5 rounded-xl border px-4 py-3 transition-[border-color,box-shadow] duration-150',
        'grid-cols-[2.75rem_minmax(12.5rem,1fr)_minmax(0,1.25fr)_10rem_8.5rem_2.5rem] [grid-template-areas:"thumb_name_sum_stats_status_more"]',
        'max-[1180px]:grid-cols-[2.75rem_minmax(10rem,1fr)_minmax(0,1fr)_8.75rem_8.5rem_2.5rem] max-[1180px]:gap-x-3.5',
        'max-[999px]:grid-cols-[2.75rem_minmax(0,1fr)_auto_2.5rem] max-[999px]:gap-x-3 max-[999px]:gap-y-2.5 max-[999px]:p-3 max-[999px]:[grid-template-areas:"thumb_name_status_more""stats_stats_stats_stats""sum_sum_sum_sum"]',
        // Phones (automations.md › Mobile behaviour): thumb, status and ⋯ on top, then the name,
        // the summary and the stats under a dashed rule.
        'max-md:grid-cols-[auto_minmax(0,1fr)_auto] max-md:pt-3 max-md:pb-3.5 max-md:[grid-template-areas:"thumb_status_more""name_name_name""sum_sum_sum""stats_stats_stats"]',
        'hover:border-foreground has-[:focus-visible]:border-foreground hover:shadow-(--elevation-panel)',
        'motion-safe:animate-rise motion-safe:[animation-fill-mode:backwards]',
        STAGGER[Math.min(index, STAGGER.length - 1)],
      )}
    >
      <div className="flex items-center justify-center [grid-area:thumb]">
        <RowThumb
          rowId={row.id}
          media={media}
          icon={TriggerIcon}
          toneClassName={TONE_CLASSES[tone].bg}
        />
      </div>

      <div className="min-w-0 [grid-area:name]">
        <button
          type="button"
          onClick={onOpen}
          aria-label={t(KEYS.row.openLabel, { name: row.name })}
          className="font-heading focus-visible:after:ring-ring block max-w-full truncate text-start text-[0.9375rem] leading-tight font-bold tracking-tight outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 max-[999px]:whitespace-normal max-md:text-xl max-md:font-extrabold"
        >
          {row.name}
        </button>
        <div className="text-muted-foreground mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="truncate">
            {whereText} ·{' '}
            {t(KEYS.row.updated, {
              ago: t(KEYS.row.ago(ago.unit), {
                count: ago.value,
                value: formatNumber(ago.value),
              }),
            })}
          </span>
          {status === 'live' && row.health === 'degraded' ? (
            <span
              data-slot="pill"
              className="bg-tone-butter text-tone-butter-foreground rounded-full px-2 text-[0.6875rem] font-bold"
            >
              {t(KEYS.row.needsAttention)}
            </span>
          ) : null}
        </div>
        {status === 'stopped' && row.stoppedReason ? (
          <div className="text-destructive mt-0.5 text-xs font-semibold">
            {t(KEYS.row.stoppedWhy(stoppedReasonOf(row.stoppedReason)))}
          </div>
        ) : null}
      </div>

      <RowSummary row={row} tone={tone} extras={extras} summary={summary} />

      <fieldset
        aria-label={t(KEYS.row.statsAria, {
          runs,
          followers:
            summary.followersGained === null
              ? t(KEYS.row.noFollowStep)
              : t(KEYS.row.followersAria, { count: summary.followersGained }),
          tapped:
            tappedPercent === null
              ? t(KEYS.row.noTaps)
              : t(KEYS.row.tappedAria, { percent: formatNumber(tappedPercent) }),
        })}
        className="m-0 flex min-w-0 items-center justify-end gap-1 border-0 p-0 [grid-area:stats] max-[999px]:justify-start max-md:border-t max-md:border-dashed max-md:pt-2.5"
      >
        <Stat value={runs} label={t(KEYS.row.runs)} />
        <Stat
          value={followers ?? t(KEYS.row.empty)}
          label={t(KEYS.row.followers)}
          empty={followers === null}
        />
        <Stat
          value={tapped ?? t(KEYS.row.empty)}
          label={t(KEYS.row.tapped)}
          empty={!tapped}
        />
      </fieldset>

      <StatusPill
        status={status}
        className="justify-self-end [grid-area:status] max-md:justify-self-start"
      />

      <div className="relative z-10 [grid-area:more]">
        <RowMenu
          row={row}
          toggleIcon={ToggleIcon}
          toggleLabel={toggleLabel}
          onToggle={onToggle}
          onDuplicate={onDuplicate}
          onAnswerMissed={onAnswerMissed}
          onDelete={onDelete}
        />
      </div>
    </div>
  );

  if (!swipe) return card;

  return (
    <SwipeRow
      className="rounded-xl"
      actions={
        <>
          <button
            type="button"
            tabIndex={-1}
            onClick={onToggle}
            data-testid={IDS.swipeToggle}
            className={cn(
              'flex w-21 flex-col items-center justify-center gap-1 text-xs font-bold',
              toggle === 'pause'
                ? 'bg-tone-butter text-tone-butter-foreground'
                : 'bg-success-tint text-success-strong',
            )}
          >
            <ToggleIcon aria-hidden className="size-4.5" />
            {toggleLabel}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={onDelete}
            data-testid={IDS.swipeDelete}
            className="bg-destructive-tint text-destructive flex w-21 flex-col items-center justify-center gap-1 rounded-e-xl text-xs font-bold"
          >
            <Trash aria-hidden className="size-4.5" />
            {t(KEYS.menu.delete)}
          </button>
        </>
      }
    >
      {card}
    </SwipeRow>
  );
}

/**
 * The row's ⋯ menu: the toggle, duplicate, "Answer missed comments" (a live comment or
 * ad-comment automation only) and delete.
 */
function RowMenu({
  row,
  toggleIcon: ToggleIcon,
  toggleLabel,
  onToggle,
  onDuplicate,
  onAnswerMissed,
  onDelete,
}: Pick<
  AutomationRowProps,
  'row' | 'onToggle' | 'onDuplicate' | 'onAnswerMissed' | 'onDelete'
> & { toggleIcon: AppIcon; toggleLabel: string }) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t(KEYS.row.moreAria, { name: row.name })}
          title={t(KEYS.row.moreTip)}
          data-testid={IDS.rowMenu}
          data-slot="icon-button"
          // Always shown, as in the prototype's list (`data-fw-amore`).
          className="text-foreground hover:bg-foreground/8 flex size-10 items-center justify-center rounded-lg"
        >
          <MoreHorizontal className="size-4.5" aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        aria-label={t(KEYS.row.menuLabel, { name: row.name })}
        className="w-50 rounded-xl p-1"
      >
        <DropdownMenuItem data-testid={IDS.rowToggle} onSelect={onToggle}>
          <ToggleIcon aria-hidden />
          {toggleLabel}
        </DropdownMenuItem>
        <DropdownMenuItem data-testid={IDS.rowDuplicate} onSelect={onDuplicate}>
          <Copy aria-hidden />
          {t(KEYS.menu.duplicate)}
        </DropdownMenuItem>
        {onAnswerMissed && canAnswerMissedComments(row) ? (
          <DropdownMenuItem data-testid={IDS.rowAnswerMissed} onSelect={onAnswerMissed}>
            <MessageSquareReply aria-hidden />
            {t(KEYS.menu.answerMissed)}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          data-testid={IDS.rowDelete}
          onSelect={onDelete}
        >
          <Trash aria-hidden />
          {t(KEYS.menu.delete)}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Stat({
  value,
  label,
  empty = false,
}: {
  value: string;
  label: string;
  empty?: boolean;
}) {
  return (
    <div
      data-empty={empty || undefined}
      className="max-[999px]:not-first:before:text-muted-foreground flex min-w-19 flex-col items-end max-[1180px]:min-w-16 max-[999px]:min-w-0 max-[999px]:flex-row max-[999px]:items-baseline max-[999px]:gap-1 max-[999px]:not-first:before:ms-1 max-[999px]:not-first:before:me-2 max-[999px]:not-first:before:content-['·'] max-[999px]:data-empty:hidden"
    >
      <span className="font-mono text-sm font-medium">{value}</span>
      <span className="text-muted-foreground text-[0.6875rem]">{label}</span>
    </div>
  );
}

/**
 * The row's one line of meaning (automations.md › Row anatomy, dense rows H:289–297): the
 * words they send as a chip in the trigger's colour → the message summary (its first button)
 * → an info button whose tip is the first message ("+{n} more" when several).
 */
function RowSummary({
  row,
  tone,
  extras,
  summary,
}: {
  row: Row;
  tone: keyof typeof TONE_CLASSES;
  extras: string[];
  summary: AutomationSummary;
}) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  // A way to start without keywords (a tag, an ad tap, the fallback) names what starts it.
  let words = TRIGGER_META[row.triggerType].hasKeywords
    ? t(KEYS.row.theirWords)
    : t(KEYS.trigger.caption(row.triggerType));
  if (row.answersAnything) words = t(KEYS.row.anything);
  else if (summary.keywords.length > 0) {
    words = summary.keywords
      .map((word) => t(KEYS.row.keyword, { word }))
      .join(` ${t(KEYS.row.or)} `);
  }
  const message =
    summary.firstButton ??
    (summary.firstMessage ? t(KEYS.row.aMessage) : t(KEYS.row.noMessageShort));
  let tip = t(KEYS.row.noMessage);
  if (summary.firstMessage) {
    tip =
      summary.moreMessages > 0
        ? t(KEYS.row.infoMore, {
            text: summary.firstMessage,
            count: summary.moreMessages,
          })
        : summary.firstMessage;
  }
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 [grid-area:sum] min-[1000px]:flex-nowrap">
      <span
        className={cn(
          'border-foreground/15 min-w-0 shrink truncate rounded-md rounded-es-xs border px-3 py-1 text-[0.84375rem] font-semibold',
          TONE_CLASSES[tone].bg,
          'text-foreground',
        )}
      >
        {words}
      </span>
      {/* Phones stack the chip, then "→ reply (i)" on its own line (H:289 phone row). */}
      <span aria-hidden className="hidden h-0 basis-full max-md:block" />
      <span className="flex min-w-0 items-center gap-x-2.5">
        <ArrowRight
          aria-hidden
          className="text-muted-foreground size-3.5 shrink-0 rtl:-scale-x-100"
        />
        <span
          className={cn(
            'min-w-0 shrink truncate text-sm font-semibold',
            !summary.firstMessage && 'text-muted-foreground',
          )}
        >
          {message}
        </span>
        <button
          type="button"
          aria-label={t(KEYS.row.infoAria, { text: tip })}
          title={tip}
          data-slot="icon-button"
          className="text-muted-foreground hover:bg-foreground/8 hover:text-foreground relative z-10 flex size-8 shrink-0 cursor-help items-center justify-center rounded-lg"
        >
          <Info aria-hidden className="size-4" />
        </button>
      </span>
      {extras.length > 0 ? (
        <span className="text-muted-foreground hidden truncate text-xs min-[1181px]:inline">
          {extras.join(' · ')}
        </span>
      ) : null}
    </div>
  );
}
