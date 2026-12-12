import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ResponsivePopover } from '@/shared/components/ResponsivePopover/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Checkbox } from '@/shared/components/ui/checkbox.tsx';
import { Columns } from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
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
 * Reset to the default set. Hidden below 768px, where the table is cards.
 */
export function ColumnsPicker({
  columns,
  visibility,
  onToggle,
  onReset,
}: {
  columns: readonly PickerColumn[];
  visibility: Readonly<Record<string, boolean>>;
  onToggle: (id: string, visible: boolean) => void;
  onReset: () => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [open, setOpen] = useState(false);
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
          className="rounded-xl max-md:hidden"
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
        {columns.map((column) => {
          const id = `audience-column-${column.id}`;
          const visible =
            column.locked === true || isColumnVisible(column.id, visibility);
          return (
            <li key={column.id} className="flex min-h-10 items-center gap-3 px-1">
              <Checkbox
                id={id}
                checked={visible}
                disabled={column.locked}
                data-testid={audienceColumnTestId(column.id)}
                onCheckedChange={(checked) => onToggle(column.id, checked === true)}
              />
              <label htmlFor={id} className="text-body flex-1">
                {column.label}
              </label>
              {column.locked ? (
                <span className="text-muted-foreground text-caption">
                  {t(AUDIENCE_KEYS.columns.locked)}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </ResponsivePopover>
  );
}
