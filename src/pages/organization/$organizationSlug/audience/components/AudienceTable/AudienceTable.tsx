import { useTable } from '@tanstack/react-table';
import { type ReactNode, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { DataTable, dataTableFeatures } from '@/shared/components/DataTable/index.ts';
import type { DataTableBulkAction } from '@/shared/components/DataTableBulkBar/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Download, Minus, Plus, Tag, Trash } from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TABLE_ID,
} from '../../audience.constants.ts';
import type {
  Contact,
  ContactProperty,
  ContactTag,
} from '../../shared/audience-contracts.ts';
import {
  audienceColumns,
  isColumnVisible,
  orderColumns,
  propertyColumnId,
} from './audience-columns.tsx';

/** How many of the most used tags the bulk bar offers as one-tap adds. */
const QUICK_TAGS = 3;

/**
 * A phone card (audience.md › Mobile behaviour): the contact and its last
 * activity on top, the reach tiles and tags under the name.
 */
const PHONE_CARD_GRID =
  'grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2';

/**
 * The audience table (audience.md › Data display) on the shared DataTable:
 * the column set the picker chose, row click opening the contact, and — for
 * writers — the selection with its bulk bar (Tag, Export, Delete). The
 * selection is the table's own state; below 768px rows fold into cards.
 */
export function AudienceTable({
  contacts,
  properties,
  tagTones,
  visibility,
  columnOrder = [],
  activeId,
  canWrite,
  canDelete,
  onOpen,
  onBulkTag,
  quickTags = [],
  onQuickTag,
  onBulkExport,
  onBulkDelete,
  empty,
  countLabel,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  refreshing,
}: {
  contacts: readonly Contact[];
  properties: readonly ContactProperty[];
  tagTones: ReadonlyMap<string, Tone>;
  visibility: Readonly<Record<string, boolean>>;
  /** The picker's column order (ids); "Contact" stays first. */
  columnOrder?: readonly string[];
  activeId: string | undefined;
  canWrite: boolean;
  canDelete: boolean;
  onOpen: (contact: Contact) => void;
  /** Add or remove a typed tag (the bulk tag dialog). */
  onBulkTag: (contacts: readonly Contact[]) => void;
  /** The account's most used tags — one-tap adds on the bulk bar. */
  quickTags?: readonly ContactTag[];
  onQuickTag?: (contacts: readonly Contact[], tag: string) => void;
  onBulkExport: (contacts: readonly Contact[]) => void;
  onBulkDelete: (contacts: readonly Contact[]) => void;
  empty: ReactNode;
  countLabel: string | undefined;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  refreshing: boolean;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const { formatNumber } = useLocaleFormat();
  const columns = useMemo(
    () =>
      orderColumns(
        audienceColumns({
          t,
          // The design's short "8m ago" / "2d ago" (audience.md › Cell formats).
          formatRelativeTime: (iso) => formatAgo(iso, formatNumber),
          formatNumber,
          tagTones,
          properties,
        }),
        columnOrder,
        (column) => column.id,
      ),
    [t, formatNumber, tagTones, properties, columnOrder],
  );
  const data = useMemo(() => [...contacts], [contacts]);
  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
    manualPagination: true,
    getRowId: (contact) => contact.id,
    state: {
      columnVisibility: {
        ...visibility,
        ...Object.fromEntries(
          properties.map((property) => {
            const id = propertyColumnId(property);
            return [id, isColumnVisible(id, visibility)];
          }),
        ),
        contact: true,
      },
    },
  });

  const bulkActions = useMemo(() => {
    const actions: DataTableBulkAction<Contact>[] = [];
    if (canWrite) {
      for (const tag of onQuickTag ? quickTags.slice(0, QUICK_TAGS) : []) {
        actions.push({
          id: `quick-${tag.tag}`,
          label: t(AUDIENCE_KEYS.bulk.quickTag, {
            tag: tag.tag,
            count: formatNumber(tag.contact_count),
          }),
          icon: Plus,
          onSelect: (contacts) => onQuickTag?.(contacts, tag.tag),
        });
      }
      actions.push(
        {
          id: 'tag',
          label: t(AUDIENCE_KEYS.bulk.add),
          icon: Tag,
          onSelect: onBulkTag,
        },
        {
          id: 'untag',
          label: t(AUDIENCE_KEYS.bulk.removeTag),
          icon: Minus,
          onSelect: onBulkTag,
        },
      );
    }
    actions.push({
      id: 'export',
      label: t(AUDIENCE_KEYS.bulk.export),
      icon: Download,
      onSelect: onBulkExport,
    });
    if (canDelete) {
      actions.push({
        id: 'delete',
        label: t(AUDIENCE_KEYS.bulk.delete),
        icon: Trash,
        onSelect: onBulkDelete,
        destructive: true,
      });
    }
    return actions;
  }, [
    canWrite,
    canDelete,
    onBulkTag,
    quickTags,
    onQuickTag,
    onBulkExport,
    onBulkDelete,
    formatNumber,
    t,
  ]);

  return (
    <DataTable
      table={table}
      tableId={AUDIENCE_TABLE_ID}
      label={t(AUDIENCE_KEYS.title)}
      recordsLabel={t(AUDIENCE_KEYS.title)}
      selectable
      bulkActions={bulkActions}
      onRowClick={(row) => onOpen(row.original)}
      isRowActive={(row) => row.original.id === activeId}
      empty={empty}
      countLabel={countLabel}
      hasNextPage={hasNextPage}
      isFetchingNextPage={isFetchingNextPage}
      fetchNextPage={fetchNextPage}
      refreshing={refreshing}
      rowHeight={60}
      phoneLayout="regrid"
      phoneGridClassName={PHONE_CARD_GRID}
      // The design shows every row's checkbox, not only on hover (audience.md › Selection).
      className="min-h-0 flex-1 rounded-2xl [&_[data-slot=checkbox]]:opacity-100"
    />
  );
}
