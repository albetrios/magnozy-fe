import type { ColumnDef } from '@tanstack/react-table';
import type { TFunction } from 'i18next';

import type { Tone } from '@/shared/api/app/app-schema.ts';
import { TonePill } from '@/shared/components/Cells/TonePill/index.ts';
import type { DataTableFeatures } from '@/shared/components/DataTable/index.ts';

import { AUDIENCE_KEYS } from '../../audience.constants.ts';
import type { Contact, ContactProperty } from '../../shared/audience-contracts.ts';
import { ContactCell, Faint, InfoCell, TagsCell } from './AudienceCells.tsx';

const COLUMNS = AUDIENCE_KEYS.columns;
const CELLS = AUDIENCE_KEYS.cells;

/** The built-in columns, in the design's order; the first is always shown. */
export const BUILT_IN_COLUMNS = [
  'contact',
  'info',
  'tags',
  'followsYou',
  'source',
  'lastActivity',
  'followers',
  'youFollow',
  'firstSeen',
  'inFlow',
  'linkClicks',
] as const;

/** A built-in column id. */
export type BuiltInColumn = (typeof BUILT_IN_COLUMNS)[number];

/** Hidden until ticked in Columns (audience.md › Columns). */
const HIDDEN_BY_DEFAULT: readonly string[] = [
  'followers',
  'youFollow',
  'firstSeen',
  'inFlow',
  'linkClicks',
];

/**
 * Pure: `items` in the picker's order — each id of `order` first, in turn,
 * then the rest as they came. "Contact" always stays first.
 */
export function orderColumns<T>(
  items: readonly T[],
  order: readonly string[],
  idOf: (item: T) => string | undefined,
): T[] {
  const rank = new Map(order.map((id, index) => [id, index]));
  const position = (item: T) => {
    const id = idOf(item) ?? '';
    if (id === 'contact') return -1;
    return rank.get(id) ?? order.length;
  };
  return items
    .map((item, index) => ({ item, index }))
    .sort(
      (left, right) =>
        position(left.item) - position(right.item) || left.index - right.index,
    )
    .map(({ item }) => item);
}

/** A custom property's column id. */
export function propertyColumnId(property: Pick<ContactProperty, 'key'>): string {
  return `property:${property.key}`;
}

/**
 * The design's default visibility (audience.md › Columns): the built-ins above hidden, and every
 * custom property hidden too — a property column shows only once it is ticked, or right after
 * it is created ({@link isColumnVisible}).
 */
export function defaultVisibility(): Record<string, boolean> {
  return Object.fromEntries(HIDDEN_BY_DEFAULT.map((id) => [id, false]));
}

/** Pure: a built-in column shows unless switched off; a custom property only once switched on. */
export function isColumnVisible(
  id: string,
  visibility: Readonly<Record<string, boolean>>,
): boolean {
  return id.startsWith('property:') ? visibility[id] === true : visibility[id] !== false;
}

/** What the cells need besides the row. */
export interface ColumnContext {
  t: TFunction;
  formatRelativeTime: (iso: string) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  tagTones: ReadonlyMap<string, Tone>;
  properties: readonly ContactProperty[];
}

/** A yes / no / unknown relationship as a pill. */
function yesNoCell(value: boolean | null, t: TFunction) {
  if (value === null) return <Faint text={t(CELLS.unknown)} />;
  return (
    <TonePill tone={value ? 'sage' : 'neutral'} size="sm">
      {t(value ? CELLS.yes : CELLS.no)}
    </TonePill>
  );
}

/** A custom value as text: yes / no, a number, a date or option string. */
function propertyText(
  value: string | number | boolean | undefined,
  property: ContactProperty,
  context: ColumnContext,
): string | null {
  if (value === undefined || value === '') return null;
  if (typeof value === 'boolean') return context.t(value ? CELLS.yes : CELLS.no);
  if (typeof value === 'number') return context.formatNumber(value);
  if (property.type === 'one_of') {
    return property.options?.find((option) => option.value === value)?.label ?? value;
  }
  return value;
}

type AudienceColumn = ColumnDef<DataTableFeatures, Contact>;

/** Every column of the table: the built-ins, then one per custom property. */
export function audienceColumns(context: ColumnContext): AudienceColumn[] {
  const { t } = context;
  const builtIn: AudienceColumn[] = [
    {
      id: 'contact',
      header: t(COLUMNS.contact),
      accessorFn: (contact) => contact.username ?? contact.full_name ?? '',
      cell: ({ row }) => <ContactCell contact={row.original} />,
      meta: {
        label: t(COLUMNS.contact),
        track: 'minmax(150px,1.5fr)',
        kind: 'person',
        primary: true,
        locked: true,
        phoneClassName: 'col-span-2 col-start-1 row-start-1',
      },
    },
    {
      id: 'info',
      header: t(COLUMNS.info),
      accessorFn: (contact) => contact.email ?? contact.phone ?? '',
      cell: ({ row }) => <InfoCell contact={row.original} t={t} />,
      meta: {
        label: t(COLUMNS.info),
        track: 'minmax(130px,1.3fr)',
        phoneClassName: 'col-start-1 row-start-2 ps-13',
      },
    },
    {
      id: 'tags',
      header: t(COLUMNS.tags),
      accessorFn: (contact) => contact.tags,
      cell: ({ row }) => (
        <TagsCell contact={row.original} t={t} tagTones={context.tagTones} />
      ),
      meta: {
        label: t(COLUMNS.tags),
        track: 'minmax(196px,1.6fr)',
        kind: 'badges',
        phoneClassName: 'col-span-2 col-start-2 row-start-2',
      },
    },
    {
      id: 'followsYou',
      header: t(COLUMNS.followsYou),
      accessorFn: (contact) => contact.is_following_account,
      cell: ({ row }) => yesNoCell(row.original.is_following_account, t),
      meta: { label: t(COLUMNS.followsYou), track: '124px', phoneHidden: true },
    },
    {
      id: 'source',
      header: t(COLUMNS.source),
      accessorFn: (contact) => contact.first_automation_id ?? '',
      cell: ({ row }) =>
        row.original.first_automation_id ? (
          t(CELLS.anAutomation)
        ) : (
          <Faint text={t(CELLS.none)} />
        ),
      meta: { label: t(COLUMNS.source), track: 'minmax(110px,1.1fr)', phoneHidden: true },
    },
    {
      id: 'lastActivity',
      header: t(COLUMNS.lastActivity),
      accessorFn: (contact) => contact.last_message_received_at,
      // Prototype `FW_TIME_STYLE`: a quiet 12px time.
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs">
          {context.formatRelativeTime(row.original.last_message_received_at)}
        </span>
      ),
      meta: {
        label: t(COLUMNS.lastActivity),
        track: '136px',
        phoneClassName:
          'text-muted-foreground text-caption col-start-3 row-start-1 self-start justify-end',
        foldValue: (original) =>
          context.formatRelativeTime((original as Contact).last_message_received_at),
      },
    },
    {
      id: 'followers',
      header: t(COLUMNS.followers),
      accessorFn: (contact) => contact.followers_count ?? 0,
      cell: ({ row }) =>
        row.original.followers_count === null ? (
          <Faint text={t(CELLS.unknown)} />
        ) : (
          context.formatNumber(row.original.followers_count, { notation: 'compact' })
        ),
      meta: {
        label: t(COLUMNS.followers),
        track: '104px',
        align: 'end',
        phoneHidden: true,
      },
    },
    {
      id: 'youFollow',
      header: t(COLUMNS.youFollow),
      accessorFn: (contact) => contact.is_followed_by_account,
      cell: ({ row }) => yesNoCell(row.original.is_followed_by_account, t),
      meta: { label: t(COLUMNS.youFollow), track: '130px', phoneHidden: true },
    },
    {
      id: 'firstSeen',
      header: t(COLUMNS.firstSeen),
      accessorFn: (contact) => contact.first_seen_at,
      cell: ({ row }) => context.formatRelativeTime(row.original.first_seen_at),
      meta: { label: t(COLUMNS.firstSeen), track: '132px', phoneHidden: true },
    },
    {
      id: 'inFlow',
      header: t(COLUMNS.inFlow),
      accessorFn: (contact) => contact.current_automation?.name ?? '',
      cell: ({ row }) =>
        row.original.current_automation?.name ?? <Faint text={t(CELLS.notInFlow)} />,
      meta: { label: t(COLUMNS.inFlow), track: 'minmax(120px,1fr)', phoneHidden: true },
    },
    {
      id: 'linkClicks',
      header: t(COLUMNS.linkClicks),
      accessorFn: (contact) => contact.counts.link_clicks ?? 0,
      cell: ({ row }) => context.formatNumber(row.original.counts.link_clicks ?? 0),
      meta: {
        label: t(COLUMNS.linkClicks),
        track: '124px',
        align: 'end',
        phoneHidden: true,
      },
    },
  ];
  const custom: AudienceColumn[] = context.properties.map((property) => ({
    id: propertyColumnId(property),
    header: property.label,
    accessorFn: (contact) => String(contact.properties[property.key] ?? ''),
    cell: ({ row }) =>
      propertyText(row.original.properties[property.key], property, context) ?? (
        <Faint text={t(CELLS.notSet)} />
      ),
    meta: { label: property.label, track: 'minmax(110px,1fr)', phoneHidden: true },
  }));
  return [...builtIn, ...custom];
}
