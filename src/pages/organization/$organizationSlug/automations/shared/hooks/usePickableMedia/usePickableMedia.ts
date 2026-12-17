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
 * The picked post or story for the phone preview, from the picker's pages (no extra
 * request); `null` until it is loaded, or when nothing is picked.
 */
export function usePickedMedia(
  source: MediaSource,
  mediaId: string,
): PickableMedia | null {
  const list = usePickableMedia(source, mediaId !== '');
  if (!mediaId) return null;
  return list.rows.find((row) => row.id === mediaId) ?? null;
}

/**
 * Pictures of the account's recent posts by ID, for the automation list's thumbnails — read
 * only when a row listens to one post (the first page, 20 newest; older posts keep the icon).
 */
export function useMediaPictures(needed: boolean): ReadonlyMap<string, string> {
  const list = usePickableMedia('media', needed);
  const pictures = new Map<string, string>();
  for (const row of list.rows) if (row.picture) pictures.set(row.id, row.picture);
  return pictures;
}
