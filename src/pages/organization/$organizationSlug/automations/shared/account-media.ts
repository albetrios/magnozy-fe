import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { fetchListPage, type ListPage } from '@/shared/api/fetch-list-page.ts';

/** The kind of a post in the post picker. */
export type MediaKind = 'reel' | 'carousel' | 'photo';

/** One post, reel or live story the media picker offers (`GET …/media`, `GET …/stories`). */
export interface PickableMedia {
  id: string;
  kind: MediaKind | 'story';
  /** The picture to show: the thumbnail, else the media link (a video's frame or the photo). */
  picture: string | null;
  caption: string | null;
  /** The video file (a reel's or video post's `media_url`), played in the post popover; else `null`. */
  videoUrl: string | null;
  /** The post on instagram.com, for "View on Instagram". */
  permalink: string | null;
  publishedAt: string | null;
  likes: number | null;
  comments: number | null;
  isVideo: boolean;
  /** The picture and video links ended: Instagram's links last days, then answer 403. */
  isLinkExpired: boolean;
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
  is_link_expired: z.boolean().optional(),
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
function pickableFromWire(media: z.output<typeof pickableMediaWire>): PickableMedia {
  return {
    id: media.instagram_media_id,
    kind: mediaKindOf(media),
    picture:
      media.thumbnail_url ??
      (media.media_type === 'video' ? null : (media.media_url ?? null)),
    caption: media.caption ?? null,
    videoUrl: media.media_type === 'video' ? (media.media_url ?? null) : null,
    permalink: media.permalink ?? null,
    publishedAt: media.published_at ?? null,
    likes: media.like_count ?? null,
    comments: media.comments_count ?? null,
    isVideo: media.media_type === 'video',
    isLinkExpired: media.is_link_expired ?? false,
  };
}

/** Pure: one live story wire row as a picker item. */
function pickableStoryFromWire(story: z.output<typeof pickableStoryWire>): PickableMedia {
  return {
    id: story.instagram_story_id,
    kind: 'story',
    picture:
      story.thumbnail_url ??
      (story.media_type === 'video' ? null : (story.media_url ?? null)),
    caption: null,
    videoUrl: story.media_type === 'video' ? (story.media_url ?? null) : null,
    permalink: story.permalink ?? null,
    publishedAt: story.published_at ?? null,
    likes: null,
    comments: null,
    isVideo: story.media_type === 'video',
    isLinkExpired: false, // read live
  };
}

const accountMediaPath = (channelAccountId: string, what: 'media' | 'stories') =>
  `${API_BASE_PATH}/app/social/instagram/accounts/${encodeURIComponent(channelAccountId)}/${what}`;

/**
 * One page (20) of the account's saved posts and reels, newest first
 * (`GET /app/social/instagram/accounts/{channel_account_id}/media`). magnozy-be answers from its
 * database; it asks Instagram only for an account whose posts were never read, or for posts older
 * than it has read so far.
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

/** The most posts one by-ID read names (magnozy-be's `instagram_media_ids`). */
export const MEDIA_IDS_PER_READ = 50;

/**
 * The saved posts with these IDs (at most {@link MEDIA_IDS_PER_READ}), in one read however far down
 * the account they are; one that is not saved is left out. Never asks Instagram.
 */
export async function listPickableMediaByIds(
  channelAccountId: string,
  mediaIds: readonly string[],
): Promise<PickableMedia[]> {
  const ids = new URLSearchParams({ instagram_media_ids: mediaIds.join(',') });
  const page = await fetchListPage(
    `${accountMediaPath(channelAccountId, 'media')}?${ids.toString()}`,
    pickableMediaWire,
    'instagram-media',
  );
  return page.rows.map(pickableFromWire);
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
