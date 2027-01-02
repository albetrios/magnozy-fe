import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { parseListTolerant } from '@/lib/parse-list-tolerant.ts';
import { LIST_PAGE_SIZE, type ListPage } from '@/shared/api/fetch-list-page.ts';

import {
  bulkActionResultSchema,
  type BulkDeletionStarted,
  bulkDeletionStartedSchema,
  type Contact,
  type ContactDetail,
  contactDetailSchema,
  type ContactExport,
  contactExportSchema,
  type ContactProperty,
  contactPropertySchema,
  contactSchema,
  type ContactTag,
  contactTagSchema,
  type InstagramMedia,
  instagramMediaSchema,
  type PropertyType,
  type TagColor,
  tagWarningsSchema,
} from './audience-contracts.ts';

const APP_API = `${API_BASE_PATH}/app`;

/** One list page: the shared 20 every list loads (fix-design-ditto row 9). */
const PAGE_SIZE = LIST_PAGE_SIZE;

/** A filter body the bulk, delete and export calls take: the list's own flat filters. */
type ContactFilterBody = Record<string, string>;

/** Who a bulk call is about: named contacts, or every match of the filters. */
export type ContactSelection = { contactIds: string[] } | { filter: ContactFilterBody };

function selectionBody(selection: ContactSelection) {
  return 'contactIds' in selection
    ? { contact_ids: selection.contactIds }
    : { filter: selection.filter };
}

/** One contacts page, with magnozy-be's estimated total on the first page. */
export interface ContactPage extends ListPage<Contact> {
  /** `meta.pagination.estimated_total` — the first page only, else `null`. */
  estimatedTotal: number | null;
}

/** One page of one account's contacts, filtered and sorted. */
export async function listContacts(
  channelAccountId: string,
  query: Record<string, string>,
  after: string | undefined,
): Promise<ContactPage> {
  const params = new URLSearchParams({
    channel_account_id: channelAccountId,
    limit: String(PAGE_SIZE),
    ...query,
  });
  if (after) params.set('after', after);
  const res = await apiClient.get<unknown>(`${APP_API}/contacts?${params.toString()}`);
  const pagination = res.meta?.pagination;
  return {
    rows: parseListTolerant(contactSchema, res.data, 'contacts'),
    next: pagination?.next ?? null,
    hasMore: pagination?.has_more ?? false,
    estimatedTotal: pagination?.estimated_total ?? null,
  };
}

/** One contact's detail. */
export async function getContact(contactId: string): Promise<ContactDetail> {
  const res = await apiClient.get<unknown>(
    `${APP_API}/contacts/${encodeURIComponent(contactId)}`,
  );
  return contactDetailSchema.parse(res.data);
}

/** The fields `PATCH /app/contacts/{id}` takes. */
export interface ContactPatch {
  note?: string | null;
  add_tags?: string[];
  remove_tags?: string[];
  is_automations_paused?: boolean;
  properties?: Record<string, string | number | boolean | null>;
  /** The version the change builds on — `409 record_changed` when the contact moved since. */
  expected_updated_at?: string;
}

/** Change one contact. */
export async function updateContact(
  contactId: string,
  patch: ContactPatch,
): Promise<ContactDetail> {
  const res = await apiClient.patch<unknown>(
    `${APP_API}/contacts/${encodeURIComponent(contactId)}`,
    patch,
  );
  return contactDetailSchema.parse(res.data);
}

/** Erase one contact. magnozy-be cannot undo it, so callers wait out the undo window (D34). */
export async function deleteContact(contactId: string): Promise<void> {
  await apiClient.delete(`${APP_API}/contacts/${encodeURIComponent(contactId)}`);
}

/** Add or remove one tag on many contacts; returns how many the queued job matched. */
export async function bulkTag(
  channelAccountId: string,
  action: 'add_tag' | 'remove_tag',
  tag: string,
  selection: ContactSelection,
  idempotencyKey: string,
): Promise<number> {
  const res = await apiClient.post<unknown>(
    `${APP_API}/contacts/bulk-actions`,
    { channel_account_id: channelAccountId, action, tag, ...selectionBody(selection) },
    { idempotencyKey },
  );
  return bulkActionResultSchema.parse(res.data).matched_count;
}

/**
 * Start erasing many contacts. magnozy-be waits out a 10-second grace before it
 * erases anything (`restore_until`); {@link restoreBulkDeletion} undoes it
 * inside that window.
 */
export async function bulkDelete(
  channelAccountId: string,
  selection: ContactSelection,
  idempotencyKey: string,
): Promise<BulkDeletionStarted> {
  const res = await apiClient.post<unknown>(
    `${APP_API}/contacts/bulk-deletions`,
    { channel_account_id: channelAccountId, ...selectionBody(selection) },
    { idempotencyKey },
  );
  return bulkDeletionStartedSchema.parse(res.data);
}

/**
 * Undo a bulk delete inside its grace window. `409 contact_bulk_deletion_started`
 * once the window is over (the contacts are being erased), `404
 * contact_bulk_deletion_not_found` for an id that is not the organization's.
 */
export async function restoreBulkDeletion(
  deletionId: string,
  idempotencyKey: string,
): Promise<void> {
  await apiClient.post(
    `${APP_API}/contacts/bulk-deletions/${encodeURIComponent(deletionId)}/restore`,
    {},
    { idempotencyKey },
  );
}

/**
 * One account's tags with their counts, most used first — every tag, the
 * ones no contact carries yet included (count 0, listed last).
 */
export async function listContactTags(channelAccountId: string): Promise<ContactTag[]> {
  const res = await apiClient.get<unknown>(
    `${APP_API}/contact-tags?channel_account_id=${encodeURIComponent(channelAccountId)}`,
  );
  return contactTagSchema.array().parse(res.data);
}

/** The names of the saved segments a tag change's answer warns about, each once. */
function warnedSegmentNames(meta: unknown): string[] {
  const { warnings } = tagWarningsSchema.parse(meta);
  const names = warnings.flatMap((warning) => warning.segments.map(({ name }) => name));
  return [...new Set(names)];
}

/** Rename or recolour a tag; answers the saved segments that still name the old tag. */
export async function updateContactTag(
  tagId: string,
  patch: { name?: string; color?: TagColor },
): Promise<string[]> {
  const res = await apiClient.patch<unknown>(
    `${APP_API}/contact-tags/${encodeURIComponent(tagId)}`,
    patch,
  );
  return warnedSegmentNames(res.meta);
}

/** Merge tags into one; answers the saved segments that still name a merged tag. */
export async function mergeContactTags(
  sourceIds: string[],
  targetId: string,
): Promise<string[]> {
  const res = await apiClient.post<unknown>(`${APP_API}/contact-tags/merge`, {
    source_tag_ids: sourceIds,
    target_tag_id: targetId,
  });
  return warnedSegmentNames(res.meta);
}

/** Delete a tag (it comes off every contact). */
export async function deleteContactTag(tagId: string): Promise<void> {
  await apiClient.delete(`${APP_API}/contact-tags/${encodeURIComponent(tagId)}`);
}

/** One account's custom properties (at most 20, oldest first). */
export async function listContactProperties(
  channelAccountId: string,
): Promise<ContactProperty[]> {
  const res = await apiClient.get<unknown>(
    `${APP_API}/contact-properties?channel_account_id=${encodeURIComponent(channelAccountId)}`,
  );
  return contactPropertySchema.array().parse(res.data);
}

/** Create a custom property. */
export async function createContactProperty(input: {
  channelAccountId: string;
  key: string;
  label: string;
  type: PropertyType;
  options: { value: string; label: string }[] | undefined;
}): Promise<ContactProperty> {
  const res = await apiClient.post<unknown>(`${APP_API}/contact-properties`, {
    channel_account_id: input.channelAccountId,
    key: input.key,
    label: input.label,
    type: input.type,
    ...(input.options ? { options: input.options } : {}),
  });
  return contactPropertySchema.parse(res.data);
}

/** Start a CSV export of the selection (or every contact of the account). */
export async function startContactExport(
  channelAccountId: string,
  selection: ContactSelection,
  idempotencyKey: string,
): Promise<ContactExport> {
  const res = await apiClient.post<unknown>(
    `${APP_API}/contact-exports`,
    { channel_account_id: channelAccountId, ...selectionBody(selection) },
    { idempotencyKey },
  );
  return contactExportSchema.parse(res.data);
}

/** A finished export: its download link (15 minutes) and how many rows it holds. */
export interface ContactExportReady {
  url: string;
  rows: number;
}

/** An export's state, and its download link once completed. */
export async function getContactExport(exportId: string): Promise<ContactExport> {
  const res = await apiClient.get<unknown>(
    `${APP_API}/contact-exports/${encodeURIComponent(exportId)}`,
  );
  return contactExportSchema.parse(res.data);
}

/** One automation as the filter's pickers name it. */
export interface AutomationName {
  id: string;
  name: string;
}

/** The account's automations, by name (the filter's "Automation" and "Source automation" selects). */
export async function listAutomationNames(
  channelAccountId: string,
): Promise<AutomationName[]> {
  const params = new URLSearchParams({
    channel_account_id: channelAccountId,
    limit: '100',
    sort: 'name',
    order: 'asc',
  });
  const res = await apiClient.get<unknown>(`${APP_API}/automations?${params.toString()}`);
  const rows = Array.isArray(res.data) ? (res.data as Record<string, unknown>[]) : [];
  return rows.flatMap((row) =>
    typeof row.id === 'string' && typeof row.name === 'string'
      ? [{ id: row.id, name: row.name }]
      : [],
  );
}

/** How many of the account's latest posts and reels the post picker offers. */
const MEDIA_PAGE_SIZE = 50;

/**
 * The account's latest saved posts and reels, newest first (one page of
 * `GET /app/social/instagram/accounts/{channel_account_id}/media`) — the engagement
 * rule's post picker, whose Refresh reads the newest ones from Instagram.
 */
export async function listAccountMedia(
  channelAccountId: string,
): Promise<InstagramMedia[]> {
  const res = await apiClient.get<unknown>(
    `${APP_API}/social/instagram/accounts/${encodeURIComponent(channelAccountId)}/media?limit=${String(MEDIA_PAGE_SIZE)}`,
  );
  return parseListTolerant(instagramMediaSchema, res.data, 'instagram-media');
}
