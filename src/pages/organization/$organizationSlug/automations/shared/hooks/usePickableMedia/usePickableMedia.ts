import {
  type InfiniteData,
  keepPreviousData,
  type Query,
  type QueryClient,
  type QueryKey,
  useQueryClient,
} from '@tanstack/react-query';
import { useEffect } from 'react';

import type { ListPage } from '@/shared/api/fetch-list-page.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useCursorList } from '@/shared/hooks/useCursorList/index.ts';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue/index.ts';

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

/** The picker's list of one account. */
const listKey = (source: MediaSource, accountId: string | null) =>
  [...MEDIA_KEY, source, accountId] as const;

/** The start of every by-ID read of one account; the IDs it names come after it. */
const byIdKey = (accountId: string | null) => [...MEDIA_KEY, 'by-id', accountId] as const;

/** Every read of the account's saved posts on these screens: the picker's list and the by-ID reads. */
export const postQueryKeys = (accountId: string | null): QueryKey[] => [
  listKey('media', accountId),
  byIdKey(accountId),
];

/**
 * The current account's saved posts and reels, or its live stories, 20 at a time, newest first —
 * shared by the picker and the phone preview, so both read the same pages. A post whose picture
 * link ended gets a new one in the background ({@link useFreshPictures}). Not `enabled`, it reads
 * and asks for nothing: it only shows the pages already loaded.
 */
export function usePickableMedia(source: MediaSource, enabled = true) {
  const accountId = useChannelAccounts().current?.id ?? null;
  const list = useCursorList<PickableMedia>({
    queryKey: listKey(source, accountId),
    queryFn: (after) =>
      source === 'media'
        ? listPickableMediaPage(accountId ?? '', after)
        : listPickableStoriesPage(accountId ?? '', after),
    enabled: enabled && accountId !== null,
    notifyOnError: false,
  });
  useFreshPictures(
    accountId,
    !enabled || list.isRefreshing
      ? []
      : list.rows.filter((row) => row.isLinkExpired).map((row) => row.id),
  );
  return list;
}

/** How long a typed post ID must stay the same before it is looked up. */
const TYPING_PAUSE_MS = 400;

/**
 * The picked post or story for the phone preview and the picker's "Selected" tile; `null`
 * while it is being looked for, or when nothing is picked. A post is read by its ID, however far
 * down the account it is; until that read has it, the tile loaded in the picker is shown. A story
 * is looked for in the live stories.
 */
export function usePickedMedia(
  source: MediaSource,
  mediaId: string,
): PickableMedia | null {
  // An ID typed by hand changes with every digit: only the one it ends on is looked up.
  const postId = useDebouncedValue(source === 'media' ? mediaId : '', TYPING_PAUSE_MS);
  const posts = usePostsById(postId ? [postId] : []);
  const loadedPosts = usePickableMedia('media', false).rows;
  const stories = useLiveStories(source === 'stories' ? mediaId : '');
  if (!mediaId) return null;
  if (source === 'stories') return stories.get(mediaId) ?? null;
  return posts.get(mediaId) ?? loadedPosts.find((post) => post.id === mediaId) ?? null;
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
  const ids = [...new Set(postIds)]
    .filter((id) => POST_ID.test(id))
    .sort((left, right) => left.localeCompare(right));
  const query = useAppQuery({
    queryKey: [...byIdKey(accountId), ids],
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
 * Runs `write` once no read of `query` is out. A read that started earlier ends with the rows it
 * started from (a next page brings the pages before it along), so it would undo the write.
 */
function afterItsRead(queryClient: QueryClient, query: Query, write: () => void): void {
  if (query.state.fetchStatus === 'idle') {
    write();
    return;
  }
  const stop = queryClient.getQueryCache().subscribe((event) => {
    if (event.query !== query) return;
    if (event.type !== 'removed' && query.state.fetchStatus !== 'idle') return;
    stop();
    write();
  });
}

/**
 * Puts posts that were just read again where the screens already hold them, so no list is read
 * again for them: `asked` are the IDs that were read, `posts` what came back. A post that did not
 * come back is gone from Instagram, so it leaves the screens too. What nobody has loaded stays
 * unloaded.
 */
function writePosts(
  queryClient: QueryClient,
  {
    accountId,
    asked,
    posts,
  }: { accountId: string; asked: readonly string[]; posts: readonly PickableMedia[] },
): void {
  const cache = queryClient.getQueryCache();
  const askedIds = new Set(asked);
  const readAgain = new Map(posts.map((post) => [post.id, post]));
  const withNewPosts = (rows: readonly PickableMedia[]): PickableMedia[] =>
    rows.flatMap((row) => (askedIds.has(row.id) ? (readAgain.get(row.id) ?? []) : [row]));

  const list = cache.find({ queryKey: listKey('media', accountId) });
  if (list) {
    afterItsRead(queryClient, list, () => {
      queryClient.setQueryData<InfiniteData<ListPage<PickableMedia>>>(
        list.queryKey,
        (loaded) =>
          loaded && {
            ...loaded,
            pages: loaded.pages.map((page) => ({
              ...page,
              rows: withNewPosts(page.rows),
            })),
          },
      );
    });
  }

  for (const read of cache.findAll({ queryKey: byIdKey(accountId) })) {
    const named = (read.queryKey.at(-1) as string[]).filter((id) => askedIds.has(id));
    if (named.length === 0) continue;
    afterItsRead(queryClient, read, () => {
      queryClient.setQueryData<PickableMedia[]>(
        read.queryKey,
        (loaded) =>
          loaded && [
            ...loaded.filter((post) => !askedIds.has(post.id)),
            ...named.flatMap((id) => readAgain.get(id) ?? []),
          ],
      );
    });
  }
}

/**
 * Has magnozy-be read these posts from Instagram again, once and quietly, then reads just them and
 * puts them on the screens that show them ({@link writePosts}). Several screens name the same post,
 * so what was asked is kept per app, not per component. A failure leaves the icon in the picture's
 * place, and its posts may be asked about again: when other posts are wanted, or the screen opens
 * again, never by itself.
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
    for (const id of ids) asked.set(`${accountId}:${id}`, now);
    // Each group on its own: one that fails does not hold back the others.
    for (const some of inReads(ids)) {
      refreshPosts(accountId, some)
        .then(() => listPickableMediaByIds(accountId, some))
        .then((posts) => writePosts(queryClient, { accountId, asked: some, posts }))
        .catch(() => {
          // The pictures keep their icon.
          for (const id of some) asked.delete(`${accountId}:${id}`);
        });
    }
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
