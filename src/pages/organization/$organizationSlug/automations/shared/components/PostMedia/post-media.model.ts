import type { PickableMedia } from '../../account-media.ts';

/** What a post is, as the badge and the popover name it. */
export type PostMediaKind = 'reel' | 'video' | 'carousel' | 'photo' | 'story';

/** Pure: a post's kind for its badge — reels and stories by kind, a video post as video. */
export function postMediaKindOf(
  media: Pick<PickableMedia, 'kind' | 'isVideo'>,
): PostMediaKind {
  if (media.kind === 'reel' || media.kind === 'story' || media.kind === 'carousel') {
    return media.kind;
  }
  return media.isVideo ? 'video' : 'photo';
}

/** Pure: whether the post plays (a reel or a video) — its button reads "Play". */
export function isPlayable(media: Pick<PickableMedia, 'kind' | 'isVideo'>): boolean {
  return media.isVideo || media.kind === 'reel';
}
