import type { TFunction } from 'i18next';
import type { ComponentProps, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Plus, Search } from '@/shared/icons/index.ts';

import { EMPTY_STATE_KEYS, EMPTY_STATE_NS } from './empty-state.constants.ts';
import { EMPTY_STATE_ART_ACCENTS } from './empty-state-art.ts';

/** Props for {@link EmptyState}: copy, icon and action, plus the room tone and filtered state. */
export interface EmptyStateProps {
  /**
   * Leading icon: the list's own glyph in the illustrated tile (24px in the room
   * look, 18px compact), else ~40px and muted.
   */
  icon?: ReactNode;
  /** Defaults to "Nothing here yet". */
  title?: string;
  /**
   * The title's heading level — 3 inside a room or panel; 1 when the empty state
   * IS the page (the suspended screen, an invitation's outcome), so it names
   * the page. The dashed `card` variant lives inside a thread and keeps its `h3`;
   * the `inline` one-liner is a paragraph, not a heading.
   */
  headingLevel?: 1 | 2 | 3;
  description?: ReactNode;
  /** Optional action — `EmptyStateAction` is the design's 36px primary button. */
  action?: ReactNode;
  className?: string;
  /**
   * The list's tone. Draws the colourful illustration:
   * the design's 56px tile in the tone's pastel, tilted -6°, holding the icon in
   * the tone's ink (prototype css "one EmptyState"). The room look takes `my-auto`, so a growing
   * column centres it. Without a tone the plain icon look stays.
   */
  tone?: Tone;
  /**
   * Filters are applied: the `Search` icon, "No matches", the fixed hint and a
   * "Clear filters" button that calls this.
   */
  onClearFilters?: () => void;
  /**
   * `card`: the dashed card a thread shows before its first message — a 12.5px title, a 12px line and the actions
   * in a wrapping, centred row of chips. `inline`: the muted one-liner in
   * place of a list's or a card's rows ("No notes yet", "No snoozed tasks") —
   * 12.5px by default, sized, spaced and aligned to its spec by `className`,
   * an action (a link, a button) following the line — kept for lines that are
   * not an empty list (search results, notices). `compact`: an empty list inside
   * a populated screen — the 56px tilted tile (needs `tone` and `icon`) over the
   * 20px title, centred. Without it, the room or plain look.
   */
  variant?: 'card' | 'inline' | 'compact';
  /**
   * The empty state sits on its own tone's tint (a dashboard panel): the art's
   * disc takes the card colour so it still reads against the tint.
   */
  tinted?: boolean;
  /** Test id (default `empty-state`). */
  testId?: string;
}

/**
 * The room, compact and plain looks' title: the design's one EmptyState title
 * (prototype css "one EmptyState": Bricolage 800, 20px, -.03em, 1.2), not a
 * body-weight label.
 */
const EMPTY_STATE_TITLE_CLASS =
  'font-heading text-foreground text-xl leading-[1.2] font-extrabold tracking-[-0.03em] text-balance';

/** The design's EmptyState body line: 14px muted, 6px under the title, at most 360px wide. */
const EMPTY_STATE_BODY_CLASS =
  'text-muted-foreground mx-auto mt-1.5 max-w-90 text-sm leading-normal text-pretty';

/** The title's element per `headingLevel`. */
const HEADING_TAGS = { 1: 'h1', 2: 'h2', 3: 'h3' } as const;

/**
 * The design's 36px primary empty-state button, a 14px `Plus` before the label by
 * default. `asChild` lends its look to a link (`<Link>` as the only child) and
 * draws no icon — a navigation, not a create.
 */
export function EmptyStateAction({
  icon = <Plus className="size-3.5" />,
  className,
  children,
  asChild = false,
  ...props
}: ComponentProps<typeof Button> & { icon?: ReactNode }) {
  return (
    <Button
      type={asChild ? undefined : 'button'}
      asChild={asChild}
      data-testid="empty-state-action"
      // The button's 36px, 13px, rounded-lg default; the design's 6px gap.
      className={cn('gap-1.5', className)}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </Button>
  );
}

/** Which illustration to draw: the room's, the compact one, or the card's (no ring). */
export type EmptyStateArtSize = 'room' | 'compact' | 'card';

/**
 * The disc sizes' box and tile, all steps the app already ships, so the art
 * adds no first-paint CSS (the size budget): the compact 48px dashed disc and
 * 32px tile; the card's 44px disc and 28px tile. The room look is the sticker.
 */
const ART_SIZES: Readonly<{ card: { box: string; tile: string } }> = {
  card: { box: 'size-11', tile: 'size-7 rounded-md [&_svg]:size-3.5' },
};

/**
 * The decorative illustration in a tone. The room look is the design's tilted
 * sticker; the smaller looks are the tinted disc with the tile filled with the
 * tone's bright dot colour holding the icon in the page's background colour,
 * and one accent dot. Exported for an empty state that
 * is itself a control (a "log feedback" card), which draws
 * the art inside its own button.
 */
export function EmptyStateArt({
  tone,
  icon,
  size,
  tinted = false,
}: {
  tone: Tone;
  icon: ReactNode;
  size: EmptyStateArtSize;
  tinted?: boolean;
}) {
  const paint = TONE_CLASSES[tone];
  if (size === 'room' || size === 'compact') {
    // The room and compact looks are the design's one EmptyState tile
    // (prototype css "one EmptyState", md): a 56px rounded square in the
    // tone's pastel, tilted -6°, the icon in the tone's ink, 12px over the title.
    return (
      <span
        aria-hidden="true"
        data-testid="empty-state-illustration"
        data-size={size}
        className={cn(
          'mb-3 inline-flex size-14 shrink-0 -rotate-6 items-center justify-center rounded-lg [&_svg]:size-6',
          tinted ? 'bg-card text-foreground' : paint.surface,
        )}
      >
        {icon}
      </span>
    );
  }
  const [first] = EMPTY_STATE_ART_ACCENTS[tone];
  const box = ART_SIZES.card;
  const disc = tinted ? 'bg-card' : paint.bg;
  return (
    <span
      aria-hidden="true"
      data-testid="empty-state-illustration"
      data-size={size}
      className={cn('relative flex shrink-0 items-center justify-center', box.box)}
    >
      {/* The disc (inside a dashed card, so no edge of its own). */}
      <span data-slot="pill" className={cn('absolute inset-0 rounded-full', disc)} />
      <span
        data-slot="empty-state-tile"
        className={cn(
          'text-background relative flex items-center justify-center shadow-xs',
          box.tile,
          paint.dot,
        )}
      >
        {icon}
      </span>
      <span
        className={cn(
          'absolute end-0.5 top-0.5 size-1.75 rounded-full',
          TONE_CLASSES[first].dot,
        )}
      />
    </span>
  );
}

/** The dashed card variant: title, line and a centred, wrapping row of chips. */
function EmptyStateCard({
  title,
  description,
  action,
  className,
  testId,
  tone,
  icon,
}: Pick<EmptyStateProps, 'description' | 'action' | 'className' | 'tone' | 'icon'> & {
  title: string;
  testId: string;
}) {
  return (
    <div
      data-testid={testId}
      data-variant="card"
      className={cn(
        'border-border-strong bg-card flex flex-col items-center gap-2.5 rounded-xl border border-dashed px-3.5 py-4.5 text-center',
        className,
      )}
    >
      {tone && icon ? <EmptyStateArt tone={tone} icon={icon} size="card" /> : null}
      <h3 className="text-detail text-foreground-soft leading-[1.3] font-semibold">
        {title}
      </h3>
      {description ? (
        <p className="text-muted-foreground text-xs leading-[1.45] text-pretty">
          {description}
        </p>
      ) : null}
      {action ? (
        <div className="flex flex-wrap justify-center gap-1.5 pt-0.5">{action}</div>
      ) : null}
    </div>
  );
}

/**
 * The inline variant: one muted line — its action, when it has one, inside
 * the same paragraph, so "No results · clear the search" reads as one line
 * and a column layout (`flex flex-col`) stacks it under the words.
 */
function EmptyStateInline({
  title,
  description,
  action,
  className,
  testId,
}: Pick<EmptyStateProps, 'description' | 'action' | 'className'> & {
  title: string;
  testId: string;
}) {
  return (
    <p
      data-testid={testId}
      data-variant="inline"
      className={cn('text-detail text-muted-foreground', className)}
    >
      {title}
      {description ? <span className="block">{description}</span> : null}
      {action}
    </p>
  );
}

/**
 * The compact variant: an empty list inside a populated screen — the 56px tile
 * in the list's tone over a one-line title (a paragraph, not a heading), an
 * optional muted line and action, centred in its card (`my-auto` in a growing
 * column). Without a tone or an icon it falls back to the muted one-liner.
 */
function EmptyStateCompact({
  title,
  description,
  action,
  className,
  testId,
  tone,
  icon,
}: Pick<EmptyStateProps, 'description' | 'action' | 'className' | 'tone' | 'icon'> & {
  title: string;
  testId: string;
}) {
  return (
    <div
      data-testid={testId}
      data-variant="compact"
      data-tone={tone}
      className={cn(
        'my-auto flex flex-col items-center px-6 py-10 text-center',
        className,
      )}
    >
      {tone && icon ? <EmptyStateArt tone={tone} icon={icon} size="compact" /> : null}
      <p className={EMPTY_STATE_TITLE_CLASS}>{title}</p>
      {description ? <p className={EMPTY_STATE_BODY_CLASS}>{description}</p> : null}
      {action ? (
        <div className="mt-4 flex flex-wrap justify-center gap-1.5">{action}</div>
      ) : null}
    </div>
  );
}

/**
 * What the room and plain looks show: with `onClearFilters`, the filtered
 * state's fixed copy and its "Clear filters" button; otherwise the caller's
 * icon, title (else "Nothing here yet"), line and action.
 */
function shownContent(
  {
    icon,
    title,
    description,
    action,
    onClearFilters,
  }: Pick<
    EmptyStateProps,
    'icon' | 'title' | 'description' | 'action' | 'onClearFilters'
  >,
  t: TFunction,
) {
  if (onClearFilters === undefined) {
    return {
      shownIcon: icon,
      shownTitle: title ?? t(EMPTY_STATE_KEYS.fallbackTitle),
      shownDescription: description,
      shownAction: action,
    };
  }
  return {
    shownIcon: <Search />,
    shownTitle: t(EMPTY_STATE_KEYS.filteredTitle),
    shownDescription: t(EMPTY_STATE_KEYS.filteredHint),
    shownAction: (
      <EmptyStateAction
        icon={null}
        data-testid="empty-state-clear-filters"
        onClick={onClearFilters}
      >
        {t(EMPTY_STATE_KEYS.clearFilters)}
      </EmptyStateAction>
    ),
  };
}

/**
 * Centered empty-state for lists/panels with no data yet (no members, no roles,
 * empty search). Pairs with `Skeleton` (loading) and the route error boundary
 * (error) to make every data surface cover loading / empty / error. With a
 * `tone` it is the colourful illustrated empty state, centred in
 * a growing column; with `onClearFilters` it is the filtered one;
 * `variant="compact"` is an empty list inside a populated screen;
 * `variant="card"` is a thread's dashed starter card; `variant="inline"` is a
 * one-liner for lines that are not an empty list.
 */
export function EmptyState({
  icon,
  title,
  headingLevel = 3,
  description,
  action,
  className,
  tone,
  onClearFilters,
  variant,
  tinted,
  testId = 'empty-state',
}: EmptyStateProps) {
  const { t } = useTranslation(EMPTY_STATE_NS);
  const Heading = HEADING_TAGS[headingLevel];
  if (variant === 'card' || variant === 'compact') {
    const Variant = variant === 'card' ? EmptyStateCard : EmptyStateCompact;
    return (
      <Variant
        title={title ?? t(EMPTY_STATE_KEYS.fallbackTitle)}
        description={description}
        action={action}
        className={className}
        testId={testId}
        tone={tone}
        icon={icon}
      />
    );
  }
  if (variant === 'inline') {
    return (
      <EmptyStateInline
        title={title ?? t(EMPTY_STATE_KEYS.fallbackTitle)}
        description={description}
        action={action}
        className={className}
        testId={testId}
      />
    );
  }
  const { shownIcon, shownTitle, shownDescription, shownAction } = shownContent(
    { icon, title, description, action, onClearFilters },
    t,
  );

  if (tone) {
    return (
      <div
        data-testid={testId}
        data-tone={tone}
        className={cn(
          'my-auto flex flex-col items-center px-6 py-10 text-center',
          className,
        )}
      >
        <EmptyStateArt tone={tone} icon={shownIcon} size="room" tinted={tinted} />
        <Heading className={EMPTY_STATE_TITLE_CLASS}>{shownTitle}</Heading>
        {shownDescription ? (
          <p className={EMPTY_STATE_BODY_CLASS}>{shownDescription}</p>
        ) : null}
        {shownAction ? <div className="mt-4">{shownAction}</div> : null}
      </div>
    );
  }

  return (
    <div
      data-testid={testId}
      className={cn(
        'flex flex-col items-center justify-center gap-3 px-6 py-12 text-center',
        className,
      )}
    >
      {shownIcon ? (
        <div
          className="text-muted-foreground [&_svg]:h-10 [&_svg]:w-10"
          aria-hidden="true"
        >
          {shownIcon}
        </div>
      ) : null}
      <div className="space-y-1">
        <Heading className={EMPTY_STATE_TITLE_CLASS}>{shownTitle}</Heading>
        {shownDescription ? (
          <p className="text-muted-foreground mx-auto max-w-sm text-sm text-pretty">
            {shownDescription}
          </p>
        ) : null}
      </div>
      {shownAction ? <div className="mt-1">{shownAction}</div> : null}
    </div>
  );
}
