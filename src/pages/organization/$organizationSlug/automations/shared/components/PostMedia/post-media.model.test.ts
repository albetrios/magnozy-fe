import { describe, expect, it } from 'vitest';

import { isPlayable, postMediaKindOf, previewFrameOf } from './post-media.model.ts';

describe('postMediaKindOf', () => {
  it.each([
    [{ kind: 'reel', isVideo: true }, 'reel'],
    [{ kind: 'story', isVideo: false }, 'story'],
    [{ kind: 'carousel', isVideo: false }, 'carousel'],
    [{ kind: 'photo', isVideo: true }, 'video'],
    [{ kind: 'photo', isVideo: false }, 'photo'],
  ] as const)('names %o as %s', (media, kind) => {
    expect(postMediaKindOf(media)).toBe(kind);
  });
});

describe('isPlayable', () => {
  it('plays reels and videos, not photos or carousels', () => {
    expect(isPlayable({ kind: 'reel', isVideo: false })).toBe(true);
    expect(isPlayable({ kind: 'photo', isVideo: true })).toBe(true);
    expect(isPlayable({ kind: 'photo', isVideo: false })).toBe(false);
    expect(isPlayable({ kind: 'carousel', isVideo: false })).toBe(false);
  });
});

describe('previewFrameOf', () => {
  it('frames reels and stories full height, whatever the picture', () => {
    expect(previewFrameOf('reel', 1)).toBe('tall');
    expect(previewFrameOf('story', null)).toBe('tall');
  });

  it('keeps a feed post square until its picture has loaded', () => {
    expect(previewFrameOf('photo', null)).toBe('square');
    expect(previewFrameOf('carousel', Number.NaN)).toBe('square');
    expect(previewFrameOf(null, 0)).toBe('square');
  });

  it('follows the picture: portrait 4:5, square, landscape 1.91:1', () => {
    expect(previewFrameOf('photo', 1080 / 1350)).toBe('portrait');
    expect(previewFrameOf('carousel', 1)).toBe('square');
    expect(previewFrameOf('video', 1920 / 1080)).toBe('landscape');
  });
});
