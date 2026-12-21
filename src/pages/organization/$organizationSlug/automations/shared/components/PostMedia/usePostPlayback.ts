import { useState } from 'react';

import type { PickableMedia } from '../../account-media.ts';
import { isPlayable } from './post-media.model.ts';

/** What {@link usePostPlayback} gives a {@link PostFrame} and its {@link PostPlayToggle}. */
export interface PostPlayback {
  /** The post is a reel or video with a file that has not failed — offer Play. */
  canPlay: boolean;
  playing: boolean;
  toggle: () => void;
  /** Hand to `PostFrame`'s `onVideoError`: stops, and stops offering Play for that file. */
  onVideoError: () => void;
}

/**
 * The inline play state of one post: off until the user presses Play, and forced off while
 * `hold` is set (the list is scrolling) so a video never runs under a moving pointer.
 */
export function usePostPlayback(
  media: Pick<PickableMedia, 'kind' | 'isVideo' | 'videoUrl'> | null,
  { hold = false }: { hold?: boolean } = {},
): PostPlayback {
  const [playing, setPlaying] = useState(false);
  const [failedVideo, setFailedVideo] = useState<string | null>(null);
  const video = media?.videoUrl ?? null;
  const canPlay = media !== null && isPlayable(media) && !!video && video !== failedVideo;
  // Adjusting state while rendering (React's documented pattern), not in an effect: a scroll
  // stops the video in the same paint.
  if (hold && playing) setPlaying(false);
  return {
    canPlay,
    playing: playing && canPlay && !hold,
    toggle: () => setPlaying((on) => !on),
    onVideoError: () => {
      setFailedVideo(video);
      setPlaying(false);
    },
  };
}
