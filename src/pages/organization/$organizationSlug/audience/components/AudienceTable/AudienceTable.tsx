import { useTable } from '@tanstack/react-table';
import type { TFunction } from 'i18next';
import { type ReactNode, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { DataTable, dataTableFeatures } from '@/shared/components/DataTable/index.ts';
import type { DataTableBulkAction } from '@/shared/components/DataTableBulkBar/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Download, Minus, Tag, Trash } from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TABLE_ID,
} from '../../audience.constants.ts';
import {
  type BulkActionKind,
  bulkActionKindsOf,
  type BulkPermissions,
  canSelectContacts,
} from '../../shared/audience-bulk-actions.ts';
import type {
  Contact,
  ContactProperty,
  ContactTag,
} from '../../shared/audience-contracts.ts';
import { normalizeTag } from '../../shared/audience-tags.ts';
import { usePhoneSelectState } from '../PhoneSelect/index.ts';
import {
  audienceColumns,
  isColumnVisible,
  orderColumns,
  propertyColumnId,
} from './audience-columns.tsx';
import { AudienceBulkTags } from './AudienceBulkTags.tsx';

/** A bulk tag job's direction. */
type BulkTagAction = 'add_tag' | 'remove_tag';

/** How many of the most used tags the bulk bar offers as one-tap adds. */
const QUICK_TAGS = 4;

/**
 * The floating bulk card's actions: Add tag (its main one), Remove tag, Export, Delete —
 * each only for a member allowed to do it.
 */
function bulkActionsOf({
  t,
  permissions,
  onTag,
  onBulkExport,
  onBulkDelete,
}: {
  t: TFunction;
  permissions: BulkPermissions;
  onTag: (contacts: readonly Contact[], action: BulkTagAction) => void;
  onBulkExport: (contacts: readonly Contact[]) => void;
  onBulkDelete: (contacts: readonly Contact[]) => void;
}): DataTableBulkAction<Contact>[] {
  const actionsOf: Record<BulkActionKind, DataTableBulkAction<Contact>[]> = {
    tag: [
      {
        id: 'tag',
        label: t(AUDIENCE_KEYS.bulk.add),
        icon: Tag,
        primary: true,
        onSelect: (contacts) => onTag(contacts, 'add_tag'),
      },
      {
        id: 'untag',
        label: t(AUDIENCE_KEYS.bulk.removeTag),
        icon: Minus,
        onSelect: (contacts) => onTag(contacts, 'remove_tag'),
      },
    ],
    export: [
      {
        id: 'export',
        label: t(AUDIENCE_KEYS.bulk.export),
        icon: Download,
        onSelect: onBulkExport,
      },
    ],
    delete: [
      {
        id: 'delete',
        label: t(AUDIENCE_KEYS.bulk.delete),
        icon: Trash,
        onSelect: onBulkDelete,
        destructive: true,
      },
    ],
  };
  return bulkActionKindsOf(permissions).flatMap((kind) => actionsOf[kind]);
}

/**
 * A phone card (audience.md › Mobile behaviour): the contact and its last
 * activity on top, the reach tiles and tags under the name.
 */
const PHONE_CARD_GRID =
  'grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2';

/**
 * The audience table (audience.md › Data display) on the shared DataTable:
 * the column set the picker chose, row click opening the contact, and — for a
 * member allowed at least one bulk action — the selection with its bulk bar (Tag,
 * Export, Delete). The selection is the table's own state; below 768px rows fold
 * into cards.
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
  canExport,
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
  /** `contact:export` (Owner and Admin): without it the bar offers no Export. */
  canExport: boolean;
  onOpen: (contact: Contact) => void;
  /** Add or remove a typed tag (the bulk tag dialog). */
  onBulkTag: (contacts: readonly Contact[]) => void;
  /** The account's most used tags — one-tap adds on the bulk bar. */
  quickTags?: readonly ContactTag[];
  /** Add or remove one tag on the contacts now (the bar's field and quick tags). */
  onQuickTag?: (contacts: readonly Contact[], tag: string, action: BulkTagAction) => void;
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
  const phonePicks = usePhoneSelectState();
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

  const [typed, setTyped] = useState('');
  const selectedContacts = () =>
    table.getSelectedRowModel().rows.map((row) => row.original);
  // Add tag / Remove tag apply the typed tag; with nothing typed they open the tag dialog.
  const applyTyped = (contacts: readonly Contact[], action: BulkTagAction) => {
    const tag = normalizeTag(typed);
    if (!tag || !onQuickTag) {
      onBulkTag(contacts);
      return;
    }
    onQuickTag(contacts, tag, action);
    setTyped('');
  };

  // Rebuilt each render: Add tag / Remove tag read the typed tag.
  const permissions = { canWrite, canDelete, canExport };
  const bulkActions = bulkActionsOf({
    t,
    permissions,
    onTag: applyTyped,
    onBulkExport,
    onBulkDelete,
  });
  const bulkSlot =
    canWrite && onQuickTag ? (
      <AudienceBulkTags
        typed={typed}
        onTypedChange={setTyped}
        onSubmitTyped={() => applyTyped(selectedContacts(), 'add_tag')}
        quickTags={quickTags.slice(0, QUICK_TAGS)}
        tagTones={tagTones}
        onQuickTag={(tag) => onQuickTag(selectedContacts(), tag, 'add_tag')}
      />
    ) : undefined;

  return (
    <DataTable
      table={table}
      tableId={AUDIENCE_TABLE_ID}
      label={t(AUDIENCE_KEYS.title)}
      recordsLabel={t(AUDIENCE_KEYS.records)}
      // Nothing to do with a selection (a Viewer): no checkboxes, no empty bulk bar.
      selectable={canSelectContacts(permissions)}
      bulkActions={bulkActions}
      bulkVariant="floating"
      bulkSlot={bulkSlot}
      onRowClick={(row) => onOpen(row.original)}
      isRowActive={(row) => row.original.id === activeId}
      // Phone Select mode keeps its own picks (the table's selection is desktop-only).
      isRowSelected={
        phonePicks.active ? (row) => phonePicks.selected.has(row.original.id) : undefined
      }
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
