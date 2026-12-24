import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { Funnel, Plus, Zap } from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import type { EmptyReason } from '../../automations.model.ts';

/**
 * Props for the automations list state: loading, error and empty states, with the rows as
 * children once ready.
 */
export interface ListStateProps {
  state: 'loading' | 'error' | 'ready';
  isRetrying: boolean;
  onRetry: () => void;
  empty: EmptyReason | null;
  canCreate: boolean;
  onNew: () => void;
  onShowAll: () => void;
  /** "Not answering" in place of an empty Live: the live ones are all held back. */
  onShowNotAnswering: () => void;
  /** The rows, shown once loaded and not empty. */
  children: ReactNode;
}

/** The skeleton rows' bar widths (automations.md › States: 210/170/240px, 34/28/38%, 46/38/52%). */
const SKELETON_ROWS = [
  { name: 'w-52.5', left: 'w-[34%]', right: 'w-[46%]' },
  { name: 'w-42.5', left: 'w-[28%]', right: 'w-[38%]' },
  { name: 'w-60', left: 'w-[38%]', right: 'w-[52%]' },
] as const;

/** One shimmering placeholder bar. */
function Bar({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={cn('bg-muted block motion-safe:animate-pulse', className)}
    />
  );
}

/**
 * Three card-shaped placeholders while the list loads (H:1961): thumb, name and meta bars and
 * a status pill, then the two conversation bubbles.
 */
export function ListSkeleton({ label }: { label: string }) {
  return (
    <output
      aria-label={label}
      data-testid={IDS.skeleton}
      className="flex flex-col gap-3.5"
    >
      {SKELETON_ROWS.map((row) => (
        <div
          key={row.name}
          data-slot="card"
          className="bg-card flex flex-col gap-4 rounded-2xl border p-4"
        >
          <div className="flex items-center gap-3">
            <Bar className="size-11 rounded-lg" />
            <span className="flex flex-1 flex-col gap-2">
              <Bar className={cn('h-4 max-w-full rounded-sm', row.name)} />
              <Bar className="h-2.5 w-37.5 max-w-full rounded-sm" />
            </span>
            <span
              aria-hidden
              data-slot="pill"
              className="bg-muted block h-6.5 w-21.5 rounded-full motion-safe:animate-pulse"
            />
          </div>
          <div className="flex items-center justify-between gap-3.5">
            <Bar className={cn('h-15.5 rounded-2xl rounded-bl-md', row.left)} />
            <Bar className={cn('h-15.5 rounded-2xl rounded-br-md', row.right)} />
          </div>
        </div>
      ))}
    </output>
  );
}

/** Props for the list's empty card: its tile, copy and one action. */
export interface ListEmptyProps {
  variant: 'fresh' | 'filtered';
  title: string;
  body: string;
  action?: { label: string; onClick: () => void; testId: string };
}

/**
 * The list's empty card (H:2040): a dashed card with a butter tile (zap when nothing exists,
 * a funnel when the controls hide every row), the title, the sub and one action — the butter
 * "New automation" CTA, or the outline "Show all automations".
 */
export function ListEmpty({ variant, title, body, action }: ListEmptyProps) {
  const Icon = variant === 'fresh' ? Zap : Funnel;
  return (
    <div
      data-testid={IDS.empty}
      data-slot="card"
      className="bg-card flex min-h-80 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-6 py-14 text-center"
    >
      <span
        aria-hidden
        className="bg-tone-butter text-foreground mb-2 flex size-15 -rotate-6 items-center justify-center rounded-xl [&_svg]:size-6.5"
      >
        <Icon />
      </span>
      <h2 className="font-heading text-[1.375rem] leading-tight font-extrabold tracking-[-0.03em]">
        {title}
      </h2>
      <p className="text-muted-foreground max-w-90 text-sm leading-relaxed">{body}</p>
      {action ? (
        <button
          type="button"
          data-testid={action.testId}
          onClick={action.onClick}
          className={cn(
            'mt-3 inline-flex min-h-11 items-center gap-1.75 rounded-md px-4 text-sm font-bold whitespace-nowrap',
            'focus-visible:outline-link focus-visible:outline-2 focus-visible:outline-offset-3',
            variant === 'fresh'
              ? 'bg-tone-butter border-hard text-tone-butter-foreground border-[1.5px] shadow-(--elevation-hard)'
              : 'bg-card hover:bg-muted border',
          )}
        >
          {variant === 'fresh' ? <Plus aria-hidden className="size-4.25" /> : null}
          {action.label}
        </button>
      ) : null}
    </div>
  );
}

/**
 * The list's states in place of its rows: three card skeletons while loading, a retry on
 * error, the fresh empty card (New automation) for an account with none, the filtered one
 * ("Show all automations") when the controls hide every row — Live with every live one held back
 * points to Not answering — else the rows.
 */
export function ListState({
  state,
  isRetrying,
  onRetry,
  empty,
  canCreate,
  onNew,
  onShowAll,
  onShowNotAnswering,
  children,
}: ListStateProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  if (state === 'loading') return <ListSkeleton label={t(KEYS.list.loading)} />;
  if (state === 'error') {
    return (
      <div data-testid={IDS.retry}>
        <RetryError
          message={t(KEYS.list.error)}
          onRetry={onRetry}
          isRetrying={isRetrying}
        />
      </div>
    );
  }
  if (empty === 'fresh') {
    return (
      <ListEmpty
        variant="fresh"
        title={t(KEYS.empty.freshTitle)}
        body={t(KEYS.empty.freshBody)}
        action={
          canCreate
            ? { label: t(KEYS.rail.new), onClick: onNew, testId: IDS.emptyNew }
            : undefined
        }
      />
    );
  }
  if (empty === 'heldBack') {
    return (
      <ListEmpty
        variant="filtered"
        title={t(KEYS.empty.heldBackTitle)}
        body={t(KEYS.empty.heldBackBody)}
        action={{
          label: t(KEYS.empty.heldBackAction),
          onClick: onShowNotAnswering,
          testId: IDS.showNotAnswering,
        }}
      />
    );
  }
  if (empty) {
    return (
      <ListEmpty
        variant="filtered"
        title={t(KEYS.empty.filtered(empty))}
        body={t(KEYS.empty.filteredBody)}
        action={{ label: t(KEYS.empty.showAll), onClick: onShowAll, testId: IDS.showAll }}
      />
    );
  }
  return children;
}
