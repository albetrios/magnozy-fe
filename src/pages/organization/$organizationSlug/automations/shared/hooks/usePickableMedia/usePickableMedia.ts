import { useEffect } from 'react';

import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useCursorList } from '@/shared/hooks/useCursorList/index.ts';

import {
  listPickableMediaPage,
  listPickableStoriesPage,
  type PickableMedia,
} from '../../account-media.ts';

/** What a media picker lists: the account's posts and reels, or its live stories. */
export type MediaSource = 'media' | 'stories';

/**
 * The current account's posts and reels, or its live stories, 20 at a time, newest first —
 * shared by the picker and the phone preview, so both read the same pages.
 */
export function usePickableMedia(source: MediaSource, enabled = true) {
  const accountId = useChannelAccounts().current?.id ?? null;
  return useCursorList<PickableMedia>({
    queryKey: ['automations', 'media', source, accountId],
    queryFn: (after) =>
      source === 'media'
        ? listPickableMediaPage(accountId ?? '', after)
        : listPickableStoriesPage(accountId ?? '', after),
    enabled: enabled && accountId !== null,
    notifyOnError: false,
  });
}

/**
 * The picked post or story for the phone preview and the picker's "Selected" tile; `null`
 * while it is being looked for, or when nothing is picked. Reads older pages until it is found
 * (see {@link useMediaLookup}), so a post far down the account still shows.
 */
export function usePickedMedia(
  source: MediaSource,
  mediaId: string,
): PickableMedia | null {
  const found = useMediaLookup(source, mediaId ? [mediaId] : []);
  if (!mediaId) return null;
  return found.get(mediaId) ?? null;
}

/**
 * The most posts read (newest first) to find a picked post or an automation's post; an older
 * post keeps the plain icon. 500 covers every account seen so far (the largest has 161 posts).
 */
export const MEDIA_PREVIEW_ROW_LIMIT = 500;

/**
 * The automations' posts by ID (picture, permalink, video), for the automation list's
 * thumbnails — read only when a row listens to one post. Reads page after page, newest first,
 * until every listed post is found, the account has no more, a read fails or
 * {@link MEDIA_PREVIEW_ROW_LIMIT} posts are loaded; a post older than that keeps the icon.
 */
export function useMediaPreviews(
  postIds: readonly string[],
): ReadonlyMap<string, PickableMedia> {
  return useMediaLookup('media', postIds);
}

/**
 * Media by ID from one source's pages: reads page after page, newest first, until every ID is
 * found, the account has no more, a read fails or {@link MEDIA_PREVIEW_ROW_LIMIT} posts are
 * loaded. Shares the picker's query, so pages read here also fill the picker.
 */
function useMediaLookup(
  source: MediaSource,
  postIds: readonly string[],
): ReadonlyMap<string, PickableMedia> {
  const list = usePickableMedia(source, postIds.length > 0);
  const previews = new Map(list.rows.map((row) => [row.id, row]));
  const { fetchNextPage } = list;
  const readMore =
    postIds.some((id) => !previews.has(id)) &&
    list.hasNextPage &&
    !list.isFetchingNextPage &&
    !list.isError &&
    list.rows.length < MEDIA_PREVIEW_ROW_LIMIT;
  const loaded = list.rows.length;
  useEffect(() => {
    if (!readMore) return;
    // A tick later: the list's single-flight guard clears once the last page has settled.
    const timer = setTimeout(fetchNextPage, 0);
    return () => clearTimeout(timer);
  }, [readMore, loaded, fetchNextPage]);
  return previews;
}
