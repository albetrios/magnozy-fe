import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { api } from '@/core/http/api.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

import {
  type AutomationDetail,
  automationDetailWire,
  automationStepsWire,
  type AutomationWriteBody,
} from './edit.contracts.ts';
import { detailFromWire } from './edit.mapping.ts';

/** The answer's record and its `steps`, parsed apart (see {@link automationStepsWire}). */
function detailOf(data: unknown): AutomationDetail {
  return detailFromWire({
    ...automationDetailWire.parse(data),
    steps: automationStepsWire.parse(data).steps,
  });
}

/** `GET /app/automations/{id}` as the builder edits it. */
export async function getAutomation(automationId: string): Promise<AutomationDetail> {
  const res = await api.get('/app/automations/{automation_id}', {
    params: { automation_id: automationId },
  });
  return detailOf(res.data);
}

/**
 * `POST /app/automations` — the first Save of a fresh draft (L26). The idempotency key is the
 * draft's own, so a retried first Save never makes two drafts.
 */
export async function createAutomation(
  channelAccountId: string,
  body: AutomationWriteBody,
  idempotencyKey: string,
): Promise<AutomationDetail> {
  const res = await api.post('/app/automations', {
    body: {
      ...body,
      name: body.name ?? '',
      trigger_type: body.trigger_type ?? 'comment',
      channel_account_id: channelAccountId,
    } as Parameters<typeof api.post<'/app/automations'>>[1]['body'],
    idempotencyKey,
  });
  return detailOf(res.data);
}

/**
 * `PATCH /app/automations/{id}` with `expected_updated_at`, so a change someone else saved
 * meanwhile answers `409 record_changed` instead of being overwritten.
 */
export async function updateAutomation(
  automationId: string,
  body: AutomationWriteBody,
  expectedUpdatedAt: string,
): Promise<AutomationDetail> {
  const res = await api.patch('/app/automations/{automation_id}', {
    params: { automation_id: automationId },
    body: { ...body, expected_updated_at: expectedUpdatedAt },
  });
  return detailOf(res.data);
}

/** The kind of a post in the post picker. */
export type MediaKind = 'reel' | 'carousel' | 'photo';

/** One post or reel the post picker offers. */
export interface PickableMedia {
  id: string;
  kind: MediaKind;
  /** 1-based position, newest first — the tile's "Post 3" / "Reel 5" label. */
  position: number;
}

/** How many recent posts and reels the picker shows (the prototype's grid, two rows of 12). */
const PICKABLE_MEDIA_LIMIT = 24;

const pickableMediaWire = z.object({
  instagram_media_id: z.string(),
  kind: z.enum(['post', 'reel', 'ad_post']),
  media_type: z.enum(['image', 'video', 'carousel_album']).nullable(),
});

/** Pure: the picker's kind of one post — reels as reels, albums as carousels, else photos. */
function mediaKindOf(media: z.output<typeof pickableMediaWire>): MediaKind {
  if (media.kind === 'reel') return 'reel';
  return media.media_type === 'carousel_album' ? 'carousel' : 'photo';
}

/**
 * The account's recent posts and reels for "One post" (`GET /app/social/instagram/accounts/
 * {channel_account_id}/media`, newest first, one page); the post's ID can still be pasted under
 * the grid.
 */
export async function listPickableMedia(
  channelAccountId: string,
): Promise<PickableMedia[]> {
  const res = await api.get('/app/social/instagram/accounts/{channel_account_id}/media', {
    params: { channel_account_id: channelAccountId },
    query: { limit: PICKABLE_MEDIA_LIMIT },
  });
  return pickableMediaWire
    .array()
    .parse(res.data)
    .map((media, index) => ({
      id: media.instagram_media_id,
      kind: mediaKindOf(media),
      position: index + 1,
    }));
}

/** One of the account's tags with how many contacts carry it ("YOUR TAGS"). */
export interface AccountTag {
  name: string;
  count: number;
}

const accountTagWire = z
  .object({ name: z.string(), contact_count: z.number() })
  .transform((tag): AccountTag => ({ name: tag.name, count: tag.contact_count }));

/** `GET /app/contact-tags` — the account's tags with their counts, most used first. */
export async function listAccountTags(channelAccountId: string): Promise<AccountTag[]> {
  const res = await apiClient.get<unknown>(
    `${API_BASE_PATH}/app/contact-tags?channel_account_id=${encodeURIComponent(channelAccountId)}`,
  );
  return accountTagWire.array().parse(res.data);
}

/** What the builder's AI buttons write. */
export type AiTarget = 'keywords' | 'replies' | 'hello' | 'follow' | 'message' | 'tags';

/** The fixture's answers per target (English demo copy until the AI route exists). */
const AI_FIXTURE: Record<AiTarget, readonly string[]> = {
  keywords: ['link', 'price', 'info', 'details', 'send'],
  replies: ['Sent you a DM 💌', 'Check your messages 👀', 'It’s in your inbox ✨'],
  hello: [
    'Hey {name}! Thanks for reaching out 👋 Tap below and I’ll send it right over ✨',
  ],
  follow: ['Follow us first to unlock the link 👀 Then tap “I’m following”.'],
  message: ['Here’s the link you asked for 🎁 Tap the button below to open it.'],
  tags: ['lead', 'interested', 'vip'],
};

/**
 * The AI buttons' suggestions: words, reply lines, tags (several) or a message (one). A
 * frontend fixture after a short "writing" pause — meepzo-be has no AI route yet.
 *
 * // REPLACE_WITH_API: POST /api/v1/app/ai/suggestions { target, trigger_type, context }
 */
export async function suggestWithAi(target: AiTarget): Promise<readonly string[]> {
  await new Promise((resolve) => setTimeout(resolve, AI_FIXTURE_DELAY_MS));
  return AI_FIXTURE[target];
}

const AI_FIXTURE_DELAY_MS = 700;
