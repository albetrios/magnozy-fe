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

/**
 * How a post's media is framed in the phone preview, as Instagram frames it: a reel or a story
 * full height (9:16); a photo, carousel or video post at its own shape, held inside the feed's
 * limits — no taller than portrait 4:5, no wider than landscape 1.91:1 — and square until its
 * picture has loaded.
 */
export type PreviewFrame = 'tall' | 'portrait' | 'square' | 'landscape';

/** Width ÷ height where a feed post stops being square-ish (Instagram's 4:5 and 1.91:1 limits). */
const PORTRAIT_BELOW = 0.9;
const LANDSCAPE_ABOVE = 1.2;

/** Pure: the preview frame of a post from its kind and, once loaded, its picture's width ÷ height. */
export function previewFrameOf(
  kind: PostMediaKind | null,
  ratio: number | null,
): PreviewFrame {
  if (kind === 'reel' || kind === 'story') return 'tall';
  if (ratio === null || !Number.isFinite(ratio) || ratio <= 0) return 'square';
  if (ratio < PORTRAIT_BELOW) return 'portrait';
  if (ratio > LANDSCAPE_ABOVE) return 'landscape';
  return 'square';
}
