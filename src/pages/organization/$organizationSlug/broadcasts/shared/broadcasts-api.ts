import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { parseListTolerant } from '@/lib/parse-list-tolerant.ts';
import type { ListPage } from '@/shared/api/fetch-list-page.ts';

import {
  fixtureSegments,
  fixtureSegmentTree,
  tagsFromContacts,
} from './broadcast-audience-fallback.ts';
import type { Recipient } from './broadcast-recipients.ts';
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
  const segments = parseListTolerant(segmentSchema, res.data, 'segments');
  // REPLACE_WITH_API: Audience's saved segments are a frontend fixture until
  // meepzo-be stores them (broadcast-audience-fallback.ts).
  return segments.length > 0 ? segments : fixtureSegments();
}

/** The account's first contacts page, read only for their tags. */
async function listContactTagsOfContacts(
  channelAccountId: string,
): Promise<ContactTag[]> {
  const params = new URLSearchParams({
    channel_account_id: channelAccountId,
    limit: '100',
  });
  const res = await apiClient.get<unknown>(`${APP_API}/contacts?${params.toString()}`);
  const rows = Array.isArray(res.data) ? (res.data as { tags?: unknown }[]) : [];
  return tagsFromContacts(
    rows.map((row) => ({
      tags: Array.isArray(row.tags)
        ? row.tags.filter((tag): tag is string => typeof tag === 'string')
        : [],
    })),
  );
}

/** The account's tags with their counts. */
export async function listContactTags(channelAccountId: string): Promise<ContactTag[]> {
  const res = await apiClient.get<unknown>(
    `${APP_API}/contact-tags?channel_account_id=${encodeURIComponent(channelAccountId)}`,
  );
  const tags = parseListTolerant(contactTagSchema, res.data, 'contact-tags');
  // REPLACE_WITH_API: tags written straight onto contacts can miss the catalog.
  return tags.length > 0 ? tags : listContactTagsOfContacts(channelAccountId);
}

/** Who an audience reaches: a saved segment or unsaved conditions. */
export type AudienceSelection = { segment_id: string } | { conditions: ConditionTree };

/** A segment as a selection — a fixture segment travels as its conditions. */
export function segmentSelection(segmentId: string): AudienceSelection {
  const tree = fixtureSegmentTree(segmentId);
  return tree ? { conditions: tree } : { segment_id: segmentId };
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
 * Copy a broadcast into a new draft on the same account: its audience,
 * messages and automation setting, named "Copy of …".
 *
 * REPLACE_WITH_API: POST /api/v1/app/broadcasts/{broadcast_id}/duplicate —
 * in schema-routes only; meepzo-be has no duplicate route yet (reader C §6).
 * Until it does, the copy is made here with the create route.
 */
export async function duplicateBroadcast(
  broadcast: Broadcast,
  name: string,
  idempotencyKey: string,
): Promise<Broadcast> {
  return createBroadcast(
    broadcast.channel_account_id,
    {
      name: name.slice(0, BROADCAST_NAME_MAX_CHARACTERS),
      segment_id: broadcast.segment_id,
      conditions: broadcast.segment_id ? null : broadcast.conditions,
      messages: broadcast.messages,
      skip_in_automation: broadcast.skip_in_automation,
    },
    idempotencyKey,
  );
}

/** The most fixture recipients the report shows. */
const RECIPIENTS_FIXTURE_MAX = 50;

/** The outcomes, in order, a fixture recipient takes (from the numbers). */
function fixtureRecipient(broadcast: Broadcast, index: number): Recipient {
  const { sent, skipped, failed, replies, taps } = broadcast.numbers;
  let status: Recipient['status'] = 'waiting';
  let reason: string | null = null;
  if (index < sent) status = 'sent';
  else if (index < sent + skipped) {
    status = 'skipped';
    reason = 'window_closed';
  } else if (index < sent + skipped + failed) status = 'failed';
  const replied = status === 'sent' && index < replies;
  return {
    id: `${broadcast.id}-recipient-${String(index)}`,
    contact_id: `${broadcast.id}-contact-${String(index)}`,
    username: `contact.${String(index + 1)}`,
    full_name: null,
    profile_picture_url: null,
    status,
    reason,
    replied,
    tapped: status === 'sent' && index < taps,
    sent_at: status === 'waiting' ? null : (broadcast.started_at ?? broadcast.updated_at),
    // A mock conversation for each recipient who replied, so the report shows the
    // prototype's "Open chat" (`canChat: !!r.replied`); the real id comes with the route.
    conversation_id: replied ? `${broadcast.id}-conversation-${String(index)}` : null,
  };
}

/**
 * A broadcast's recipients and what happened to each.
 *
 * REPLACE_WITH_API: GET /api/v1/app/broadcasts/{broadcast_id}/recipients —
 * meepzo-be has no recipients route yet (reader C §6). Until it does, the
 * rows are made up here from the broadcast's own numbers (at most 50); a
 * recipient who replied carries a mock conversation id (backend B21/B53).
 */
export async function listBroadcastRecipients(
  broadcast: Broadcast,
): Promise<Recipient[]> {
  const total = Math.min(RECIPIENTS_FIXTURE_MAX, broadcast.numbers.matched);
  return Array.from({ length: total }, (_, index) => fixtureRecipient(broadcast, index));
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
