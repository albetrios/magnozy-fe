import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { ResponsivePopover } from '@/shared/components/ResponsivePopover/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Checkbox } from '@/shared/components/ui/checkbox.tsx';
import { ChevronDown, ChevronUp, Columns, GripVertical } from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
  AUDIENCE_TOOL_TILE_CLASS,
  audienceColumnTestId,
} from '../../audience.constants.ts';
import { isColumnVisible } from '../AudienceTable/index.ts';

/** One column the picker lists. */
export interface PickerColumn {
  id: string;
  label: string;
  /** "Contact" is always shown. */
  locked?: boolean;
}

/**
 * The Columns button and its popover (audience.md › Columns): tick to show,
 * drag or use the arrows to reorder, Reset to the default set and order. Hidden below 768px, where the table is cards.
 */
export function ColumnsPicker({
  columns,
  visibility,
  onToggle,
  onMove,
  onReset,
}: {
  /** The columns in their current order. */
  columns: readonly PickerColumn[];
  visibility: Readonly<Record<string, boolean>>;
  onToggle: (id: string, visible: boolean) => void;
  /** Move a column to `index` (drag, or the arrows). */
  onMove: (id: string, index: number) => void;
  onReset: () => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);
  return (
    <ResponsivePopover
      open={open}
      onOpenChange={setOpen}
      label={t(AUDIENCE_KEYS.columns.title)}
      className="w-82.5 p-3"
      trigger={
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label={t(AUDIENCE_KEYS.toolbar.columns)}
          title={t(AUDIENCE_KEYS.toolbar.columns)}
          data-testid={AUDIENCE_TEST_IDS.columns}
          className={cn(AUDIENCE_TOOL_TILE_CLASS, 'max-md:hidden')}
        >
          <Columns aria-hidden />
        </Button>
      }
    >
      <div className="flex items-center justify-between gap-2 px-1 pb-2">
        <h3 className="font-heading text-base font-semibold">
          {t(AUDIENCE_KEYS.columns.title)}
        </h3>
        <Button
          type="button"
          variant="link"
          size="sm"
          data-testid={AUDIENCE_TEST_IDS.columnsReset}
          onClick={onReset}
        >
          {t(AUDIENCE_KEYS.columns.reset)}
        </Button>
      </div>
      <p className="text-muted-foreground text-caption px-1 pb-2">
        {t(AUDIENCE_KEYS.columns.hint)}
      </p>
      <ul className="flex flex-col">
        {columns.map((column, index) => {
          const id = `audience-column-${column.id}`;
          const visible =
            column.locked === true || isColumnVisible(column.id, visibility);
          // "Contact" stays first: it neither moves nor takes a place above it.
          const first = columns[0]?.locked ? 1 : 0;
          return (
            <li
              key={column.id}
              draggable={!column.locked}
              onDragStart={(event) => {
                setDragging(column.id);
                event.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(event) => {
                if (dragging && !column.locked) event.preventDefault();
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragging && dragging !== column.id) onMove(dragging, index);
                setDragging(null);
              }}
              onDragEnd={() => setDragging(null)}
              className={cn(
                'border-border/60 flex min-h-10 items-center gap-2 rounded-lg px-1 py-1',
                index > 0 && 'border-t',
                dragging === column.id && 'opacity-50',
              )}
            >
              <GripVertical
                aria-hidden
                className={cn(
                  'text-muted-foreground size-4 flex-none',
                  column.locked ? 'opacity-30' : 'cursor-grab',
                )}
              />
              <Checkbox
                id={id}
                checked={visible}
                disabled={column.locked}
                data-testid={audienceColumnTestId(column.id)}
                onCheckedChange={(checked) => onToggle(column.id, checked === true)}
              />
              <label htmlFor={id} className="text-body min-w-0 flex-1 truncate">
                {column.label}
              </label>
              {column.locked ? (
                <span className="text-muted-foreground text-caption">
                  {t(AUDIENCE_KEYS.columns.locked)}
                </span>
              ) : (
                <span className="flex flex-none">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t(AUDIENCE_KEYS.columns.moveUp, { column: column.label })}
                    disabled={index <= first}
                    onClick={() => onMove(column.id, index - 1)}
                  >
                    <ChevronUp aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t(AUDIENCE_KEYS.columns.moveDown, {
                      column: column.label,
                    })}
                    disabled={index === columns.length - 1}
                    onClick={() => onMove(column.id, index + 1)}
                  >
                    <ChevronDown aria-hidden />
                  </Button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </ResponsivePopover>
  );
}
