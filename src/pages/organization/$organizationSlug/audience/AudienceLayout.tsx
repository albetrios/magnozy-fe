import { Outlet, useParams, useRouter } from '@tanstack/react-router';
import type { TFunction } from 'i18next';
import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { SkeletonRows } from '@/shared/components/SkeletonRows/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { InstagramGlyph } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { tagToneMap } from '../shared/tag-tones.ts';
import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
  AUDIENCE_TOAST_IDS,
} from './audience.constants.ts';
import { audienceSearchString } from './audience.search.ts';
import { ActiveRules } from './components/ActiveRules/index.ts';
import { AudienceEmpty } from './components/AudienceEmpty/index.ts';
import {
  AudienceTable,
  BUILT_IN_COLUMNS,
  defaultVisibility,
  orderColumns,
  propertyColumnId,
} from './components/AudienceTable/index.ts';
import { AudienceToolbar } from './components/AudienceToolbar/index.ts';
import { BulkDialogs } from './components/BulkDialogs/index.ts';
import { ColumnsPicker } from './components/ColumnsPicker/index.ts';
import { CreatePropertyDialog } from './components/CreatePropertyDialog/index.ts';
import { FilterPopover } from './components/FilterPopover/index.ts';
import { ManageTagsDialog } from './components/ManageTagsDialog/index.ts';
import {
  PhoneSelectBar,
  PhoneSelectHeader,
  PhoneSelectProvider,
  usePhoneSelection,
} from './components/PhoneSelect/index.ts';
import { SegmentMenu } from './components/SegmentMenu/index.ts';
import type { AutomationName } from './shared/audience-api.ts';
import { canSelectContacts } from './shared/audience-bulk-actions.ts';
import type {
  Contact,
  ContactProperty,
  InstagramMedia,
} from './shared/audience-contracts.ts';
import {
  type AudienceRule,
  contactFilterQuery,
  contactListQuery,
  type RuleKind,
} from './shared/audience-filters.ts';
import { contactHref } from './shared/audience-links.ts';
import { sameRules } from './shared/audience-segments.ts';
import {
  useAccountMedia,
  useAutomationNames,
  useBulkTag,
  useContactProperties,
  useContacts,
  useContactTags,
  useCreateProperty,
  useExportContacts,
} from './shared/hooks/useAudience/index.ts';
import { useAudienceAccountSwitch } from './shared/hooks/useAudienceAccountSwitch/index.ts';
import { AudienceActionsProvider } from './shared/hooks/useAudienceActions/index.ts';
import { useAudienceSegments } from './shared/hooks/useAudienceSegments/index.ts';
import { useDeferredDeletion } from './shared/hooks/useDeferredDeletion/index.ts';

/** The Columns picker's rows: the built-ins (Contact locked), then each custom property. */
function pickerColumnsOf(t: TFunction, properties: readonly ContactProperty[]) {
  return [
    ...BUILT_IN_COLUMNS.map((id) => ({
      id,
      label: t(AUDIENCE_KEYS.columns[id]),
      locked: id === 'contact',
    })),
    ...properties.map((property) => ({
      id: propertyColumnId(property),
      label: property.label,
    })),
  ];
}

/**
 * "N people" once every row is loaded, else "About N people" from magnozy-be's
 * estimate (or the rows loaded); nothing for an empty list.
 */
function countLabelOf(
  t: TFunction,
  estimated: number | null | undefined,
  shown: number,
  complete: boolean,
) {
  if (shown === 0) return undefined;
  return complete || estimated === null || estimated === undefined
    ? t(AUDIENCE_KEYS.count.people, { count: shown })
    : t(AUDIENCE_KEYS.count.about, { count: estimated });
}

/** The page's body before the table: an account or list error, loading, no account. */
function statusBody(
  t: TFunction,
  account: { isError: boolean; isLoading: boolean; refetch: () => unknown },
  accountId: string | null,
  list: {
    isError: boolean;
    isPending: boolean;
    isFetching: boolean;
    rows: readonly unknown[];
    refetch: () => unknown;
  },
): ReactNode {
  if (account.isError) {
    return <RetryError message={t(AUDIENCE_KEYS.error)} onRetry={account.refetch} />;
  }
  if (account.isLoading) return <SkeletonRows rows={8} avatar />;
  if (accountId === null) {
    return (
      <EmptyState
        tone="peach"
        icon={<InstagramGlyph />}
        title={t(AUDIENCE_KEYS.empty.noAccountTitle)}
        description={t(AUDIENCE_KEYS.empty.noAccountBody)}
      />
    );
  }
  if (list.isError && list.rows.length === 0) {
    return (
      <RetryError
        message={t(AUDIENCE_KEYS.error)}
        onRetry={list.refetch}
        isRetrying={list.isFetching}
      />
    );
  }
  if (list.isPending) return <SkeletonRows rows={8} avatar />;
  return null;
}

/** Back to the first page when the URL holds a later `page` cursor. */
function FirstPageLink({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation(AUDIENCE_NS);
  return (
    <div className="pb-2">
      <Button
        type="button"
        variant="link"
        size="sm"
        data-testid={AUDIENCE_TEST_IDS.firstPage}
        onClick={onClick}
      >
        {t(AUDIENCE_KEYS.count.firstPage)}
      </Button>
    </div>
  );
}

/** Export is for Owners and Admins (#53): anyone else is told so, in one toast however often asked. */
function explainExportOwnersOnly(t: TFunction) {
  notify.info(t(AUDIENCE_KEYS.toast.exportOwnersOnly), {
    id: AUDIENCE_TOAST_IDS.exportOwnersOnly,
  });
}

/** No automations yet (a stable empty list). */
const NO_AUTOMATIONS: readonly AutomationName[] = [];

/** No posts yet (a stable empty list). */
const NO_MEDIA: readonly InstagramMedia[] = [];

/** Which columns show, by column id. */
type ColumnVisibility = Record<string, boolean>;

/** A new custom property is appended and switched on (audience.md › Columns). */
function switchedOn(property: ContactProperty) {
  return (current: ColumnVisibility) => ({
    ...current,
    [propertyColumnId(property)]: true,
  });
}

/**
 * Audience (audience.md): everyone on the active Instagram account who talked
 * to an automation. The tools (tag, filter, sort, columns, search, export, ⋯),
 * the active filter chips, and the table — with a bulk bar for writers. `q`,
 * `tag`, `sort` and `page` live in the URL; the filter rules, the column set
 * and the selection are this page's state. The contact opens as the child
 * route `$contactId/` (a drawer over the table).
 */
export function AudienceLayout() {
  const { t } = useTranslation(AUDIENCE_NS);
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const organizationSlug = params.organizationSlug ?? '';
  const router = useRouter();
  const canWrite = useCan({ permission: 'contact:update' });
  const canDelete = useCan({ permission: 'contact:delete' });
  const canExport = useCan({ permission: 'contact:export' });
  const account = useChannelAccounts();
  const accountId = account.current?.id ?? null;

  const [rules, setRules] = useState<AudienceRule[]>([]);
  // The "last N days" rule counts back from when the rules last changed (a picked
  // segment: from when the menu counted it), so the query holds still between renders.
  const [anchor, setAnchor] = useState(() => Date.now());
  const applyRules = useCallback((next: AudienceRule[], at = Date.now()) => {
    setRules(next);
    setAnchor(at);
  }, []);
  const [filterOpen, setFilterOpen] = useState(false);
  const [editing, setEditing] = useState<RuleKind | null>(null);
  const [visibility, setVisibility] = useState<ColumnVisibility>(defaultVisibility);
  const [columnOrder, setColumnOrder] = useState<readonly string[]>([]);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [propertyOpen, setPropertyOpen] = useState(false);
  const [savingSegment, setSavingSegment] = useState(false);
  const [tagging, setTagging] = useState<readonly Contact[] | null>(null);
  const [deleting, setDeleting] = useState<readonly Contact[] | null>(null);
  // Another Instagram account starts unfiltered (#54): no rule, search, tag or page of
  // the last one (not even in its first read), the "last N days" clock restarted, no dialog open.
  const { search, setSearch } = useAudienceAccountSwitch({
    accountId,
    onSwitch: () => {
      applyRules([]);
      setFilterOpen(false);
      setEditing(null);
      setTagsOpen(false);
      setPropertyOpen(false);
      setSavingSegment(false);
      setTagging(null);
      setDeleting(null);
    },
  });

  const query = useMemo(
    () => contactListQuery(search, rules, anchor),
    [search, rules, anchor],
  );
  const filterQuery = useMemo(
    () => contactFilterQuery(search, rules, anchor),
    [search, rules, anchor],
  );
  const list = useContacts(accountId, query, search.page);
  const tagsQuery = useContactTags(accountId);
  const propertiesQuery = useContactProperties(accountId);
  const savedSegments = useAudienceSegments(accountId).data;
  const matchesSegment = (savedSegments ?? []).some((segment) =>
    sameRules(segment.rules, rules),
  );
  const automations = useAutomationNames(accountId, filterOpen).data ?? NO_AUTOMATIONS;
  const media = useAccountMedia(accountId, filterOpen).data ?? NO_MEDIA;
  const tags = useMemo(() => tagsQuery.data ?? [], [tagsQuery.data]);
  const properties = useMemo(() => propertiesQuery.data ?? [], [propertiesQuery.data]);
  const tagTones = useMemo(() => tagToneMap(tags), [tags]);
  const pickerColumns = useMemo(
    () =>
      orderColumns(pickerColumnsOf(t, properties), columnOrder, (column) => column.id),
    [t, properties, columnOrder],
  );
  const exporter = useExportContacts(accountId);
  const organizationId = useOrganizationId();
  const quickTag = useBulkTag();
  const createProperty = useCreateProperty(accountId);
  const deletion = useDeferredDeletion();
  const rows = useMemo(
    () => list.rows.filter((contact) => !deletion.hidden.has(contact.id)),
    [list.rows, deletion.hidden],
  );
  const filtered = rules.length > 0 || search.q !== '' || search.tag !== '';
  const phoneSelect = usePhoneSelection(rows, accountId);

  const openContact = (contact: Contact) => {
    if (phoneSelect.active) {
      phoneSelect.toggle(contact.id);
      return;
    }
    void router.navigate({
      href: contactHref(organizationSlug, contact.id, audienceSearchString(search)),
    });
  };
  const clearFilters = () => {
    applyRules([]);
    setSearch({ q: '', tag: '' });
  };
  const countLabel = countLabelOf(
    t,
    list.firstPage?.estimatedTotal,
    rows.length,
    !list.hasNextPage && !search.page,
  );
  const empty = <AudienceEmpty filtered={filtered} onClear={clearFilters} />;

  const renderBody = () => {
    const status = statusBody(t, account, accountId, list);
    if (status) return status;
    return (
      <AudienceTable
        // One table per account: its selection never carries another account's contacts.
        key={accountId}
        contacts={rows}
        properties={properties}
        tagTones={tagTones}
        visibility={visibility}
        columnOrder={columnOrder}
        activeId={params.contactId}
        canWrite={canWrite}
        canDelete={canDelete}
        canExport={canExport}
        onOpen={openContact}
        onBulkTag={setTagging}
        quickTags={tags}
        onQuickTag={(contacts, tag, action) =>
          quickTag.mutate({
            organizationId,
            accountId,
            action,
            tag,
            selection: { contactIds: contacts.map((contact) => contact.id) },
          })
        }
        onBulkExport={(contacts) =>
          exporter.mutate({ contactIds: contacts.map((contact) => contact.id) })
        }
        onBulkDelete={setDeleting}
        empty={empty}
        countLabel={countLabel}
        hasNextPage={list.hasNextPage}
        isFetchingNextPage={list.isFetchingNextPage}
        fetchNextPage={list.fetchNextPage}
        refreshing={list.isRefreshing}
      />
    );
  };

  return (
    <AudienceActionsProvider schedule={deletion.schedule} accountId={accountId}>
      <div
        data-testid={AUDIENCE_TEST_IDS.page}
        className="animate-fade-in mx-auto flex min-h-0 w-full max-w-[86.25rem] flex-1 flex-col px-4 pb-4 md:px-6"
      >
        <h1 className="sr-only">{t(AUDIENCE_KEYS.title)}</h1>
        <AudienceToolbar
          search={search}
          onChange={setSearch}
          tags={tags}
          canWrite={canWrite}
          exporting={exporter.isPending}
          onExport={() => {
            // Only owners and admins export contacts (magnozy-be's rule): say so, never fail silently.
            if (canExport) exporter.mutate({ filter: filterQuery });
            else explainExportOwnersOnly(t);
          }}
          onManageTags={() => setTagsOpen(true)}
          onCreateProperty={() => setPropertyOpen(true)}
          segment={
            <SegmentMenu
              // One menu per account: a rename or delete asked on the last one never carries over.
              key={accountId}
              accountId={accountId}
              search={search}
              rules={rules}
              onRulesChange={applyRules}
              anchor={anchor}
              canWrite={canWrite}
              saveOpen={savingSegment}
              onSaveOpenChange={setSavingSegment}
            />
          }
          filter={
            <FilterPopover
              rules={rules}
              tags={tags}
              properties={properties}
              automations={automations}
              media={media}
              onRulesChange={applyRules}
              open={filterOpen}
              onOpenChange={setFilterOpen}
              editing={editing}
              onEditingChange={setEditing}
              onCreateProperty={canWrite ? () => setPropertyOpen(true) : undefined}
            />
          }
          columns={
            <ColumnsPicker
              columns={pickerColumns}
              visibility={visibility}
              onMove={(id, index) => {
                const ids = pickerColumns.map((column) => column.id);
                const from = ids.indexOf(id);
                if (from === -1 || index < 1 || index >= ids.length) return;
                ids.splice(from, 1);
                ids.splice(index, 0, id);
                setColumnOrder(ids);
              }}
              onToggle={(id, visible) =>
                setVisibility((current) => ({ ...current, [id]: visible }))
              }
              onReset={() => {
                setVisibility(defaultVisibility());
                setColumnOrder([]);
              }}
            />
          }
        />
        <ActiveRules
          rules={rules}
          onEdit={(kind) => {
            setEditing(kind);
            setFilterOpen(true);
          }}
          onRemove={(kind) => applyRules(rules.filter((rule) => rule.kind !== kind))}
          onClear={() => applyRules([])}
          onSaveSegment={
            canWrite && !matchesSegment ? () => setSavingSegment(true) : undefined
          }
        />
        {search.page ? <FirstPageLink onClick={() => setSearch({ page: '' })} /> : null}
        <PhoneSelectHeader
          label={list.isPending ? null : (countLabel ?? null)}
          selection={phoneSelect}
          selectable={canSelectContacts({ canWrite, canDelete, canExport })}
        />
        <PhoneSelectProvider value={phoneSelect}>
          <div className="flex min-h-0 flex-1 flex-col">{renderBody()}</div>
        </PhoneSelectProvider>
      </div>
      <PhoneSelectBar
        selection={phoneSelect}
        total={rows.length}
        canTag={canWrite}
        canDelete={canDelete}
        canExport={canExport}
        onTag={setTagging}
        onExport={(contacts) =>
          exporter.mutate({ contactIds: contacts.map((contact) => contact.id) })
        }
        onDelete={setDeleting}
      />
      <Outlet />
      <ManageTagsDialog
        // One per account: a tag delete confirm opened on the last one never carries over.
        key={accountId}
        open={tagsOpen}
        onOpenChange={setTagsOpen}
        accountId={accountId}
        tags={tags}
        canWrite={canWrite}
        handle={atHandle(account.current ?? null)}
        loading={tagsQuery.isLoading}
      />
      {canWrite ? (
        <CreatePropertyDialog
          open={propertyOpen}
          onOpenChange={setPropertyOpen}
          busy={createProperty.isPending}
          onSubmit={async (values) =>
            setVisibility(switchedOn(await createProperty.mutateAsync(values)))
          }
        />
      ) : null}
      <BulkDialogs
        accountId={accountId}
        tags={tags}
        tagging={tagging}
        onTaggingChange={setTagging}
        deleting={deleting}
        onDeletingChange={setDeleting}
        startDeletion={(input) => void deletion.startUndoable(input)}
      />
    </AudienceActionsProvider>
  );
}
