import {
  keepPreviousData,
  type QueryClient,
  type QueryKey,
  useQueryClient,
} from '@tanstack/react-query';
import { useEffect } from 'react';

import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useCursorList } from '@/shared/hooks/useCursorList/index.ts';

import { refreshPosts } from '../../../../shared/components/RefreshPostsButton/index.ts';
import {
  listPickableMediaByIds,
  listPickableMediaPage,
  listPickableStoriesPage,
  MEDIA_IDS_PER_READ,
  type PickableMedia,
} from '../../account-media.ts';

/** What a media picker lists: the account's posts and reels, or its live stories. */
export type MediaSource = 'media' | 'stories';

const MEDIA_KEY = ['automations', 'media'] as const;

/** Every read of the account's saved posts on these screens: the picker's list and the by-ID reads. */
export const postQueryKeys = (accountId: string | null): QueryKey[] => [
  [...MEDIA_KEY, 'media', accountId],
  [...MEDIA_KEY, 'by-id', accountId],
];

/**
 * The current account's saved posts and reels, or its live stories, 20 at a time, newest first —
 * shared by the picker and the phone preview, so both read the same pages. A post whose picture
 * link ended gets a new one in the background ({@link useFreshPictures}).
 */
export function usePickableMedia(source: MediaSource, enabled = true) {
  const accountId = useChannelAccounts().current?.id ?? null;
  const list = useCursorList<PickableMedia>({
    queryKey: [...MEDIA_KEY, source, accountId],
    queryFn: (after) =>
      source === 'media'
        ? listPickableMediaPage(accountId ?? '', after)
        : listPickableStoriesPage(accountId ?? '', after),
    enabled: enabled && accountId !== null,
    notifyOnError: false,
  });
  useFreshPictures(
    accountId,
    list.isRefreshing
      ? []
      : list.rows.filter((row) => row.isLinkExpired).map((row) => row.id),
  );
  return list;
}

/**
 * The picked post or story for the phone preview and the picker's "Selected" tile; `null`
 * while it is being looked for, or when nothing is picked. A post is read by its ID, however far
 * down the account it is; a story is looked for in the live stories.
 */
export function usePickedMedia(
  source: MediaSource,
  mediaId: string,
): PickableMedia | null {
  const posts = usePostsById(source === 'media' && mediaId ? [mediaId] : []);
  const stories = useLiveStories(source === 'stories' ? mediaId : '');
  if (!mediaId) return null;
  return (source === 'media' ? posts : stories).get(mediaId) ?? null;
}

/**
 * The automations' posts by ID (picture, permalink, video), for the automation list's
 * thumbnails — one read for all of them, and none when no row listens to one post. A post
 * Instagram does not give keeps the icon.
 */
export function useMediaPreviews(
  postIds: readonly string[],
): ReadonlyMap<string, PickableMedia> {
  return usePostsById(postIds);
}

/** An Instagram media ID as magnozy-be takes it; anything else typed or stored is not a post. */
const POST_ID = /^\d{1,64}$/;

/** `ids` in groups one request can name. */
function inReads(ids: readonly string[]): string[][] {
  const reads: string[][] = [];
  for (let start = 0; start < ids.length; start += MEDIA_IDS_PER_READ) {
    reads.push(ids.slice(start, start + MEDIA_IDS_PER_READ));
  }
  return reads;
}

/**
 * The saved posts with these IDs. One that is not saved yet, or whose picture link ended, is asked
 * for in the background ({@link useFreshPictures}); until then it keeps the icon.
 */
function usePostsById(postIds: readonly string[]): ReadonlyMap<string, PickableMedia> {
  const accountId = useChannelAccounts().current?.id ?? null;
  const ids = [...new Set(postIds)].filter((id) => POST_ID.test(id)).sort();
  const query = useAppQuery({
    queryKey: [...MEDIA_KEY, 'by-id', accountId, ids],
    queryFn: async () => {
      const reads = inReads(ids).map((some) =>
        listPickableMediaByIds(accountId ?? '', some),
      );
      return (await Promise.all(reads)).flat();
    },
    enabled: accountId !== null && ids.length > 0,
    placeholderData: keepPreviousData,
    notifyOnError: false, // the icon stays in the picture's place
  });
  const posts = new Map((query.data ?? []).map((post) => [post.id, post]));
  useFreshPictures(
    accountId,
    query.isSuccess && !query.isPlaceholderData
      ? ids.filter((id) => posts.get(id)?.isLinkExpired ?? true)
      : [],
  );
  return posts;
}

/** How long a post is not asked about again: a tab left open for days asks once its links end again. */
const ASK_AGAIN_MS = 60 * 60_000;

/** Per query client, when each post (`<account>:<id>`) was last asked about. */
const askedAt = new WeakMap<QueryClient, Map<string, number>>();

/**
 * Has magnozy-be read these posts from Instagram again, once and quietly, then reads the lists that
 * show them. Several screens name the same post, so what was asked is kept per app, not per
 * component. A failure leaves the icon in the picture's place; Refresh is still there.
 */
function useFreshPictures(accountId: string | null, postIds: readonly string[]): void {
  const queryClient = useQueryClient();
  const wanted = postIds.join(',');
  useEffect(() => {
    if (accountId === null || wanted === '') return;
    const asked = askedAt.get(queryClient) ?? new Map<string, number>();
    askedAt.set(queryClient, asked);
    const now = Date.now();
    const ids = wanted
      .split(',')
      .filter(
        (id) => now - (asked.get(`${accountId}:${id}`) ?? -Infinity) >= ASK_AGAIN_MS,
      );
    if (ids.length === 0) return;
    for (const id of ids) asked.set(`${accountId}:${id}`, now);
    Promise.all(inReads(ids).map((some) => refreshPosts(accountId, some)))
      .then(() =>
        Promise.all(
          postQueryKeys(accountId).map((queryKey) =>
            queryClient.invalidateQueries({ queryKey }),
          ),
        ),
      )
      .catch(() => {
        // The pictures keep their icon.
      });
  }, [accountId, queryClient, wanted]);
}

/** The most live stories read to find a picked one. */
export const STORY_LOOKUP_LIMIT = 500;

/**
 * The live stories by ID, read page after page until `storyId` is found, there are no more, a read
 * fails or {@link STORY_LOOKUP_LIMIT} are loaded. Shares the picker's query, so pages read here also
 * fill the picker.
 */
function useLiveStories(storyId: string): ReadonlyMap<string, PickableMedia> {
  const list = usePickableMedia('stories', storyId !== '');
  const stories = new Map(list.rows.map((row) => [row.id, row]));
  const { fetchNextPage } = list;
  const loaded = list.rows.length;
  const readMore =
    storyId !== '' &&
    !stories.has(storyId) &&
    list.hasNextPage &&
    !list.isFetchingNextPage &&
    !list.isError &&
    loaded < STORY_LOOKUP_LIMIT;
  useEffect(() => {
    if (!readMore) return;
    // A tick later: the list's single-flight guard clears once the last page has settled.
    const timer = setTimeout(fetchNextPage, 0);
    return () => clearTimeout(timer);
  }, [readMore, loaded, fetchNextPage]);
  return stories;
}
