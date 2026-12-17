import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { api } from '@/core/http/api.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { fetchListPage, type ListPage } from '@/shared/api/fetch-list-page.ts';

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

/** One post, reel or live story the media picker offers (`GET …/media`, `GET …/stories`). */
export interface PickableMedia {
  id: string;
  kind: MediaKind | 'story';
  /** The picture to show: the thumbnail, else the media link (a video's frame or the photo). */
  picture: string | null;
  caption: string | null;
  /** The post on instagram.com, for "View on Instagram". */
  permalink: string | null;
  publishedAt: string | null;
  likes: number | null;
  comments: number | null;
  isVideo: boolean;
}

const pickableMediaWire = z.object({
  instagram_media_id: z.string(),
  kind: z.enum(['post', 'reel', 'ad_post']),
  media_type: z.enum(['image', 'video', 'carousel_album']).nullable(),
  caption: z.string().nullable().optional(),
  media_url: z.string().nullable().optional(),
  thumbnail_url: z.string().nullable().optional(),
  permalink: z.string().nullable().optional(),
  published_at: z.string().nullable().optional(),
  like_count: z.number().nullable().optional(),
  comments_count: z.number().nullable().optional(),
});

const pickableStoryWire = z.object({
  instagram_story_id: z.string(),
  media_type: z.enum(['image', 'video']).nullable(),
  media_url: z.string().nullable().optional(),
  thumbnail_url: z.string().nullable().optional(),
  permalink: z.string().nullable().optional(),
  published_at: z.string().nullable().optional(),
});

/** Pure: the picker's kind of one post — reels as reels, albums as carousels, else photos. */
function mediaKindOf(media: z.output<typeof pickableMediaWire>): MediaKind {
  if (media.kind === 'reel') return 'reel';
  return media.media_type === 'carousel_album' ? 'carousel' : 'photo';
}

/** Pure: one media wire row as a picker item. */
export function pickableFromWire(
  media: z.output<typeof pickableMediaWire>,
): PickableMedia {
  return {
    id: media.instagram_media_id,
    kind: mediaKindOf(media),
    picture:
      media.thumbnail_url ??
      (media.media_type === 'video' ? null : (media.media_url ?? null)),
    caption: media.caption ?? null,
    permalink: media.permalink ?? null,
    publishedAt: media.published_at ?? null,
    likes: media.like_count ?? null,
    comments: media.comments_count ?? null,
    isVideo: media.media_type === 'video',
  };
}

/** Pure: one live story wire row as a picker item. */
export function pickableStoryFromWire(
  story: z.output<typeof pickableStoryWire>,
): PickableMedia {
  return {
    id: story.instagram_story_id,
    kind: 'story',
    picture:
      story.thumbnail_url ??
      (story.media_type === 'video' ? null : (story.media_url ?? null)),
    caption: null,
    permalink: story.permalink ?? null,
    publishedAt: story.published_at ?? null,
    likes: null,
    comments: null,
    isVideo: story.media_type === 'video',
  };
}

const accountMediaPath = (channelAccountId: string, what: 'media' | 'stories') =>
  `${API_BASE_PATH}/app/social/instagram/accounts/${encodeURIComponent(channelAccountId)}/${what}`;

/**
 * One page (20) of the account's posts and reels, newest first, read live from Meta
 * (`GET /app/social/instagram/accounts/{channel_account_id}/media`, Meta's own cursor).
 */
export async function listPickableMediaPage(
  channelAccountId: string,
  after: string | undefined,
): Promise<ListPage<PickableMedia>> {
  const page = await fetchListPage(
    accountMediaPath(channelAccountId, 'media'),
    pickableMediaWire,
    'instagram-media',
    after ? { after } : {},
  );
  return { ...page, rows: page.rows.map(pickableFromWire) };
}

/** One page (20) of the account's live stories, newest first (`GET …/stories`). */
export async function listPickableStoriesPage(
  channelAccountId: string,
  after: string | undefined,
): Promise<ListPage<PickableMedia>> {
  const page = await fetchListPage(
    accountMediaPath(channelAccountId, 'stories'),
    pickableStoryWire,
    'instagram-stories',
    after ? { after } : {},
  );
  return { ...page, rows: page.rows.map(pickableStoryFromWire) };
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
