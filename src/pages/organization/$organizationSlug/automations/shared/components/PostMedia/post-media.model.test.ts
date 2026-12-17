import { describe, expect, it } from 'vitest';

import { isPlayable, postAspectClass, postMediaKindOf } from './post-media.model.ts';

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

describe('postAspectClass', () => {
  it('draws reels, stories and videos tall, photos and carousels 4:5', () => {
    expect(postAspectClass({ kind: 'reel', isVideo: true })).toBe('aspect-[9/16]');
    expect(postAspectClass({ kind: 'story', isVideo: false })).toBe('aspect-[9/16]');
    expect(postAspectClass({ kind: 'photo', isVideo: true })).toBe('aspect-[9/16]');
    expect(postAspectClass({ kind: 'photo', isVideo: false })).toBe('aspect-[4/5]');
    expect(postAspectClass({ kind: 'carousel', isVideo: false })).toBe('aspect-[4/5]');
  });
});
