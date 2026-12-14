import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  TABLE_KEYS,
  TABLE_NS,
} from '@/shared/components/DataTable/data-table.constants.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { type AppIcon, Check, X } from '@/shared/icons/index.ts';

/** One action of the bulk bar, run over the selected rows. */
export interface DataTableBulkAction<TRow> {
  id: string;
  label: string;
  icon: AppIcon;
  /** Receives the selected rows' originals. */
  onSelect: (rows: readonly TRow[]) => void;
  /** Destructive: the caller routes it through the delete confirm. */
  destructive?: boolean;
  /**
   * The bar's main action — on the `floating` card it is the white filled
   * button (prototype `bulkPri`, "Add tag"); the docked bar ignores it.
   */
  primary?: boolean;
}

interface DataTableBulkBarProps<TRow> {
  /** Rows selected now. */
  selected: readonly TRow[];
  /** Rows that could be selected (the loaded list). */
  total: number;
  actions?: readonly DataTableBulkAction<TRow>[];
  onSelectAll: () => void;
  onClear: () => void;
  /** Test-id prefix (`<prefix>-table-bulk-…`). */
  testIdPrefix?: string;
  /**
   * `docked` (default): the 44px bar in the table's footer. `floating`: the
   * design's card over the list (prototype `[data-fw-ctbulk]`: 8px off the
   * edges, radius 18, 8/16 padding, wrapping onto a second line when narrow).
   */
  variant?: 'docked' | 'floating';
  /**
   * The surface's own controls, before the actions (the Audience tag field
   * and its quick-tag chips). On the `floating` card they open the end-aligned
   * group; give a field there `FLOATING_BULK_FIELD_CLASS`.
   */
  children?: ReactNode;
}

/**
 * The floating card's buttons (prototype `bulkBtn` / `bulkPri` / `bulkDanger`):
 * 32px, radius 10, 13px semibold, a 28% white edge — white filled for the
 * primary, a pink edge and ink for Delete. No icons on the card.
 */
const FLOATING_BUTTON_CLASS =
  'h-8 rounded-sm border px-3 text-[0.8125rem] font-semibold shadow-none [&_svg]:hidden';
const FLOATING_BUTTON_TONE = {
  plain:
    'border-primary-foreground/28 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground dark:hover:bg-primary-foreground/10',
  primary:
    'bg-primary-foreground text-primary hover:bg-primary-foreground/90 hover:text-primary border-transparent dark:hover:bg-primary-foreground/90',
  destructive:
    'border-destructive-border/50 text-destructive-border hover:bg-primary-foreground/10 hover:text-destructive-border dark:hover:bg-primary-foreground/10',
} as const;

/**
 * A text field on the floating card (prototype bulk tag input): 130px, 32px,
 * a 25% white edge, radius 10, white ink on the dark card.
 */
export const FLOATING_BULK_FIELD_CLASS =
  'border-primary-foreground/25 text-primary-foreground placeholder:text-primary-foreground/55 focus-visible:border-primary-foreground h-8 w-32.5 rounded-sm bg-transparent px-3 text-[0.8125rem] shadow-none dark:bg-transparent';

const SELECT_LINK_CLASS =
  'text-detail text-primary-foreground/70 hover:text-primary-foreground rounded-md px-2 underline underline-offset-3';

/** Which floating-card paint an action takes. */
function actionTone<TRow>(
  action: DataTableBulkAction<TRow>,
): keyof typeof FLOATING_BUTTON_TONE {
  if (action.destructive) return 'destructive';
  return action.primary ? 'primary' : 'plain';
}

/** The link that empties a full selection — the design's "Select none". */
const SELECT_NONE_KEY = 'table.selection.selectNone';

/**
 * The dark 44px bar that docks into a table's footer while rows are selected
 * (KICKOFF §3.5 Selection; H:698): check tile · "<N> selected" · "Select all
 * <N>" when partial, "Select none" when all are · divider · the surface's own
 * controls · actions · Esc · Clear selection; `floating` is the design's card
 * (prototype `[data-fw-ctbulk]`). It keeps the
 * light ramp in dark mode (`data-surface="light-pinned"`, H:14), so it stays
 * dark on both themes. Esc itself is wired by the table.
 */
export function DataTableBulkBar<TRow>({
  selected,
  total,
  actions = [],
  onSelectAll,
  onClear,
  testIdPrefix = 'data',
  variant = 'docked',
  children,
}: DataTableBulkBarProps<TRow>) {
  const { t } = useTranslation(TABLE_NS);
  const count = selected.length;

  const floating = variant === 'floating';
  const selectLinkClass = cn(
    SELECT_LINK_CLASS,
    floating && 'px-0 text-[0.8125rem] font-semibold',
  );

  return (
    <div
      role="toolbar"
      aria-label={t(TABLE_KEYS.selection.bulkActions)}
      data-surface="light-pinned"
      data-testid={`${testIdPrefix}-table-bulk-bar`}
      data-variant={variant}
      className={cn(
        'animate-bulk-in bg-primary text-primary-foreground flex items-center gap-1 whitespace-nowrap',
        floating
          ? 'm-2 flex-wrap gap-x-2.5 gap-y-2 rounded-xl px-4 py-2 shadow-(--elevation-dock)'
          : 'h-11 [scrollbar-width:none] overflow-x-auto ps-3.5 pe-2',
      )}
    >
      {floating ? null : (
        <span
          aria-hidden="true"
          className="bg-primary-foreground text-primary flex size-4.5 flex-none items-center justify-center rounded-xs"
        >
          <Check className="size-3" strokeWidth={3} />
        </span>
      )}
      <span
        aria-live="polite"
        className={cn(
          'font-semibold tabular-nums',
          floating ? 'text-sm font-bold' : 'text-body px-1.5',
        )}
      >
        {t(TABLE_KEYS.selection.selected, { count })}
      </span>
      {count < total ? (
        <Button
          type="button"
          variant="link"
          size="xs"
          onClick={onSelectAll}
          data-testid={`${testIdPrefix}-table-bulk-select-all`}
          className={selectLinkClass}
        >
          {t(TABLE_KEYS.selection.selectAllCount, { count: total })}
        </Button>
      ) : (
        <Button
          type="button"
          variant="link"
          size="xs"
          onClick={onClear}
          data-testid={`${testIdPrefix}-table-bulk-select-none`}
          className={selectLinkClass}
        >
          {t(SELECT_NONE_KEY)}
        </Button>
      )}
      {floating ? null : (
        <span
          aria-hidden="true"
          className="bg-primary-foreground/25 mx-1.5 h-4.5 w-px flex-none"
        />
      )}
      <div
        className={cn(
          'flex items-center',
          floating ? 'ms-auto flex-wrap gap-1.5' : 'contents',
        )}
      >
        {children ? (
          <div className="flex flex-wrap items-center gap-1.5">{children}</div>
        ) : null}
        {actions.map((action) => {
          const Icon = action.icon;
          const tone = actionTone(action);
          return (
            <Button
              key={action.id}
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => action.onSelect(selected)}
              data-testid={`${testIdPrefix}-table-bulk-${action.id}`}
              className={cn(
                floating
                  ? [FLOATING_BUTTON_CLASS, FLOATING_BUTTON_TONE[tone]]
                  : [
                      'text-detail hover:bg-primary-foreground/10 dark:hover:bg-primary-foreground/10 h-7.5 gap-1.5',
                      action.destructive
                        ? 'text-destructive-border hover:text-destructive-border'
                        : 'hover:text-primary-foreground',
                    ],
              )}
            >
              <Icon aria-hidden="true" className="size-3.5" />
              {action.label}
            </Button>
          );
        })}
        {floating ? null : (
          <>
            <span className="flex-1" />
            <kbd className="border-primary-foreground/25 text-tiny text-primary-foreground/60 flex h-5 flex-none items-center rounded-sm border px-1.5 font-mono">
              {t(TABLE_KEYS.selection.escape)}
            </kbd>
          </>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onClear}
          aria-label={t(TABLE_KEYS.selection.clear)}
          title={t(TABLE_KEYS.selection.clearHint)}
          data-testid={`${testIdPrefix}-table-bulk-clear`}
          className={cn(
            'text-primary-foreground/60 hover:bg-primary-foreground/10 dark:hover:bg-primary-foreground/10 hover:text-primary-foreground',
            floating ? 'text-primary-foreground/80 size-10 rounded-md' : 'size-7.5',
          )}
        >
          <X aria-hidden="true" className={floating ? 'size-4' : 'size-3.5'} />
        </Button>
      </div>
    </div>
  );
}
