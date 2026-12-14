import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { parseListTolerant } from '@/lib/parse-list-tolerant.ts';
import { fetchAllPages } from '@/shared/api/fetch-all-pages.ts';
import type { ListPage } from '@/shared/api/fetch-list-page.ts';
import { uploadFile } from '@/shared/api/uploads-api.ts';

import { type Recipient, recipientSchema } from './broadcast-recipients.ts';
import {
  type AudienceCount,
  audienceCountSchema,
  type Broadcast,
  BROADCAST_NAME_MAX_CHARACTERS,
  type BroadcastMessage,
  type BroadcastMode,
  broadcastSchema,
  type ConditionTree,
  type ContactTag,
  contactTagSchema,
  type Segment,
  segmentSchema,
} from './broadcasts-contracts.ts';

const APP_API = `${API_BASE_PATH}/app`;

/** One list page (broadcasts.md: load more after 20). */
const BROADCASTS_PAGE_SIZE = 20;

/** One broadcasts page, with meepzo-be's estimated total on the first page. */
export interface BroadcastPage extends ListPage<Broadcast> {
  estimatedTotal: number | null;
}

/** One page of one account's broadcasts (`status` comma-separated, `q` the name). */
export async function listBroadcasts(
  channelAccountId: string,
  query: Record<string, string>,
  after: string | undefined,
  limit = BROADCASTS_PAGE_SIZE,
): Promise<BroadcastPage> {
  const params = new URLSearchParams({
    channel_account_id: channelAccountId,
    limit: String(limit),
    ...query,
  });
  if (after) params.set('after', after);
  const res = await apiClient.get<unknown>(`${APP_API}/broadcasts?${params.toString()}`);
  const pagination = res.meta?.pagination;
  return {
    rows: parseListTolerant(broadcastSchema, res.data, 'broadcasts'),
    next: pagination?.next ?? null,
    hasMore: pagination?.has_more ?? false,
    estimatedTotal: pagination?.estimated_total ?? null,
  };
}

/** One broadcast with its numbers. */
export async function getBroadcast(broadcastId: string): Promise<Broadcast> {
  const res = await apiClient.get<unknown>(
    `${APP_API}/broadcasts/${encodeURIComponent(broadcastId)}`,
  );
  return broadcastSchema.parse(res.data);
}

/** What a draft holds: its name, audience, messages and the automation setting. */
export interface BroadcastDraft {
  name: string;
  segment_id: string | null;
  conditions: ConditionTree | null;
  messages: BroadcastMessage[];
  skip_in_automation: boolean;
}

/** Make a draft on one account. */
export async function createBroadcast(
  channelAccountId: string,
  draft: BroadcastDraft,
  idempotencyKey: string,
): Promise<Broadcast> {
  const res = await apiClient.post<unknown>(
    `${APP_API}/broadcasts`,
    { channel_account_id: channelAccountId, ...draft },
    { idempotencyKey },
  );
  return broadcastSchema.parse(res.data);
}

/** Change a draft. */
export async function updateBroadcast(
  broadcastId: string,
  draft: Partial<BroadcastDraft>,
): Promise<Broadcast> {
  const res = await apiClient.patch<unknown>(
    `${APP_API}/broadcasts/${encodeURIComponent(broadcastId)}`,
    draft,
  );
  return broadcastSchema.parse(res.data);
}

/** Delete a draft, done or cancelled broadcast (`409 broadcast_active` otherwise). */
export async function deleteBroadcast(broadcastId: string): Promise<void> {
  await apiClient.delete(`${APP_API}/broadcasts/${encodeURIComponent(broadcastId)}`);
}

/** How a draft goes out (BC10). */
export type SendPlan =
  | { mode: Extract<BroadcastMode, 'now'> }
  | { mode: Extract<BroadcastMode, 'scheduled'>; scheduled_at: string }
  | { mode: Extract<BroadcastMode, 'when_chat_opens'>; open_wait_days: number };

/** Send a draft now, at a time, or when each chat opens. */
export async function sendBroadcast(
  broadcastId: string,
  plan: SendPlan,
  idempotencyKey: string,
): Promise<Broadcast> {
  const res = await apiClient.post<unknown>(
    `${APP_API}/broadcasts/${encodeURIComponent(broadcastId)}/send`,
    plan,
    { idempotencyKey },
  );
  return broadcastSchema.parse(res.data);
}

/** Cancel a draft, scheduled, sending or waiting broadcast. */
export async function cancelBroadcast(
  broadcastId: string,
  idempotencyKey: string,
): Promise<Broadcast> {
  const res = await apiClient.post<unknown>(
    `${APP_API}/broadcasts/${encodeURIComponent(broadcastId)}/cancel`,
    undefined,
    { idempotencyKey },
  );
  return broadcastSchema.parse(res.data);
}

/** The account's saved segments (up to 100 — the picker's list). */
export async function listSegments(channelAccountId: string): Promise<Segment[]> {
  const params = new URLSearchParams({
    channel_account_id: channelAccountId,
    limit: '100',
  });
  const res = await apiClient.get<unknown>(`${APP_API}/segments?${params.toString()}`);
  return parseListTolerant(segmentSchema, res.data, 'segments');
}

/**
 * The account's tags with their counts — every tag of the account, the ones no
 * contact carries yet included (count 0, listed last).
 */
export async function listContactTags(channelAccountId: string): Promise<ContactTag[]> {
  const res = await apiClient.get<unknown>(
    `${APP_API}/contact-tags?channel_account_id=${encodeURIComponent(channelAccountId)}`,
  );
  return parseListTolerant(contactTagSchema, res.data, 'contact-tags');
}

/** Who an audience reaches: a saved segment or unsaved conditions. */
export type AudienceSelection = { segment_id: string } | { conditions: ConditionTree };

/** A saved segment as a selection. */
export function segmentSelection(segmentId: string): AudienceSelection {
  return { segment_id: segmentId };
}

/** Count an audience (`is_counting` true → ask again with a fresh key). */
export async function countAudience(
  channelAccountId: string,
  selection: AudienceSelection,
  idempotencyKey: string,
): Promise<AudienceCount> {
  const res = await apiClient.post<unknown>(
    `${APP_API}/segments/audience-count`,
    { channel_account_id: channelAccountId, ...selection },
    { idempotencyKey },
  );
  return audienceCountSchema.parse(res.data);
}

/**
 * Copy a broadcast into a new draft on the same account: its audience
 * (the live segment, else its conditions), messages and automation setting,
 * with no schedule and its numbers at 0. `name` is the copy's name (meepzo-be
 * names it "<name> (copy)" without one). `404 broadcast_not_found` when the
 * source is gone, `404 instagram_not_connected` when its account is.
 */
export async function duplicateBroadcast(
  broadcastId: string,
  name: string,
  idempotencyKey: string,
): Promise<Broadcast> {
  const res = await apiClient.post<unknown>(
    `${APP_API}/broadcasts/${encodeURIComponent(broadcastId)}/duplicate`,
    { name: name.trim().slice(0, BROADCAST_NAME_MAX_CHARACTERS) },
    { idempotencyKey },
  );
  return broadcastSchema.parse(res.data);
}

/**
 * A broadcast's recipients and what happened to each, every page of them
 * (`GET /app/broadcasts/{broadcast_id}/recipients`): waiting last, then the
 * newest sent first. The report filters and counts them on the screen. A
 * draft, a broadcast never started, or one past its 90-day keep has none.
 */
export async function listBroadcastRecipients(broadcastId: string): Promise<Recipient[]> {
  return fetchAllPages(
    `${APP_API}/broadcasts/${encodeURIComponent(broadcastId)}/recipients`,
    recipientSchema,
    'broadcast-recipients',
  );
}

/**
 * Uploads a message picture (`message-media`: png or jpeg, up to 8 MB) and answers its upload id,
 * which a `kind: 'image'` broadcast message carries.
 */
export async function uploadMessagePicture(
  file: File,
  organizationId: string,
): Promise<string> {
  const upload = await uploadFile({ file, purpose: 'message-media', organizationId });
  return upload.id;
}

/** Texts the AI fixture writes from (the prototype's own DM templates). */
const AI_FIXTURE_TEXTS = [
  "Hey! Thanks so much for reaching out 💜 Here's what's new this week — tap below to see it first.",
  "It's back! 🔔 You asked to hear first, so here it is. Tap below before it sells out again.",
  "You're in! 🎉 Here's a little thank-you for being here — your code inside, just for today.",
] as const;

/**
 * Writes a broadcast message with AI (the message card's ✨ tool).
 * REPLACE_WITH_API: POST /api/v1/app/ai/broadcast-message
 * { channel_account_id, broadcast_name, current_text } → { text } — meepzo-be
 * has no AI writing route yet. The fixture answers one of three texts after a
 * short wait, picked from the current text's length.
 */
export function writeMessageWithAi(currentText: string): Promise<string> {
  const text = AI_FIXTURE_TEXTS[currentText.length % AI_FIXTURE_TEXTS.length] ?? '';
  return new Promise((resolve) => {
    setTimeout(() => resolve(text), 600);
  });
}
