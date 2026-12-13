import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { parseListTolerant } from '@/lib/parse-list-tolerant.ts';
import type { ListPage } from '@/shared/api/fetch-list-page.ts';

import {
  bulkActionResultSchema,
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
  type PropertyType,
  type TagColor,
} from './audience-contracts.ts';

const APP_API = `${API_BASE_PATH}/app`;

/** One list page — the most `GET /app/contacts` gives (`limit` 1–100). */
const PAGE_SIZE = 100;

/** A filter body the bulk, delete and export calls take: the list's own flat filters. */
type ContactFilterBody = Record<string, string>;

/** Who a bulk call is about: named contacts, or every match of the filters. */
export type ContactSelection = { contactIds: string[] } | { filter: ContactFilterBody };

function selectionBody(selection: ContactSelection) {
  return 'contactIds' in selection
    ? { contact_ids: selection.contactIds }
    : { filter: selection.filter };
}

/** One contacts page, with meepzo-be's estimated total on the first page. */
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

/** Erase one contact. meepzo-be cannot undo it, so callers wait out the undo window (D34). */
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

/** Erase many contacts (cannot be undone — callers wait out the undo window, D34). */
export async function bulkDelete(
  channelAccountId: string,
  selection: ContactSelection,
  idempotencyKey: string,
): Promise<number> {
  const res = await apiClient.post<unknown>(
    `${APP_API}/contacts/bulk-deletions`,
    { channel_account_id: channelAccountId, ...selectionBody(selection) },
    { idempotencyKey },
  );
  return bulkActionResultSchema.parse(res.data).matched_count;
}

/** One account's tags with their counts, most used first. */
export async function listContactTags(channelAccountId: string): Promise<ContactTag[]> {
  const res = await apiClient.get<unknown>(
    `${APP_API}/contact-tags?channel_account_id=${encodeURIComponent(channelAccountId)}`,
  );
  const tags = contactTagSchema.array().parse(res.data);
  if (tags.length > 0) return tags;
  // REPLACE_WITH_API: GET /api/v1/app/contact-tags answers only catalog tags;
  // tags written straight onto contacts are counted from the first page here.
  const page = await listContacts(channelAccountId, {}, undefined);
  return tagsOfContacts(page.rows).map((tag) => ({
    ...tag,
    color: localTagColors.get(`${channelAccountId}:${tag.tag}`) ?? undefined,
  }));
}

/**
 * Colours picked for tags that have no catalog id yet, kept for this tab.
 * REPLACE_WITH_API: PATCH /api/v1/app/contact-tags/{id} { color } once the
 * tag catalog lists every tag.
 */
const localTagColors = new Map<string, TagColor>();

/** Remember a colour for a tag without a catalog id (this tab only). */
export function setLocalTagColor(channelAccountId: string, tag: string, color: TagColor) {
  localTagColors.set(`${channelAccountId}:${tag}`, color);
}

/** Pure: each tag on the contacts with how many carry it, most used first. */
function tagsOfContacts(contacts: readonly Pick<Contact, 'tags'>[]): ContactTag[] {
  const counts = new Map<string, number>();
  for (const contact of contacts) {
    for (const tag of new Set(contact.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, name: tag, contact_count: count }))
    .sort(
      (left, right) =>
        right.contact_count - left.contact_count || left.tag.localeCompare(right.tag),
    );
}

/** The flat filter that matches every contact carrying one tag. */
export function tagFilter(tag: string): ContactSelection {
  return { filter: { tags: tag, tags_match: 'any' } };
}

/**
 * Create an empty tag.
 *
 * REPLACE_WITH_API: POST /api/v1/app/contact-tags — meepzo-be has no create
 * route (a tag is born when a contact first gets it). Until it does, the tag
 * lives in this tab's cache only, with no id (so it cannot be renamed yet).
 */
export async function createContactTag(
  name: string,
  color: TagColor,
): Promise<ContactTag> {
  return Promise.resolve({ tag: name, name, color, contact_count: 0 });
}

/** Rename or recolour a tag. */
export async function updateContactTag(
  tagId: string,
  patch: { name?: string; color?: TagColor },
): Promise<void> {
  await apiClient.patch(`${APP_API}/contact-tags/${encodeURIComponent(tagId)}`, patch);
}

/** Merge tags into one. */
export async function mergeContactTags(
  sourceIds: string[],
  targetId: string,
): Promise<void> {
  await apiClient.post(`${APP_API}/contact-tags/merge`, {
    source_tag_ids: sourceIds,
    target_tag_id: targetId,
  });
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
