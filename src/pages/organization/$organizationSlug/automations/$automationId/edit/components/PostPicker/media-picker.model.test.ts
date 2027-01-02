import { describe, expect, it } from 'vitest';

import type { PickableMedia } from '../../../../shared/account-media.ts';
import { mediaLabel, pickedMedia } from './media-picker.model.ts';

const item = (id: string, kind: PickableMedia['kind']): PickableMedia => ({
  id,
  kind,
  picture: `https://cdn.example/${id}.jpg`,
  caption: null,
  videoUrl: null,
  permalink: null,
  publishedAt: null,
  likes: null,
  comments: null,
  isVideo: kind === 'reel',
  isLinkExpired: false,
});

const LABELS = {
  post: (n: number) => `Post ${String(n)}`,
  reel: (n: number) => `Reel ${String(n)}`,
  story: (n: number) => `Story ${String(n)}`,
  unloaded: () => 'Picked post',
};

const ROWS = [
  item('a', 'reel'),
  item('b', 'photo'),
  item('c', 'carousel'),
  item('d', 'reel'),
];

describe('pickedMedia', () => {
  it('returns nothing when nothing is picked', () => {
    expect(pickedMedia(ROWS, '')).toBeNull();
  });

  it('returns the loaded row for the top of the picker', () => {
    expect(pickedMedia(ROWS, 'c')).toBe(ROWS[2]);
  });

  it('stands in for a picked post older than the loaded pages', () => {
    expect(pickedMedia(ROWS, 'zz')).toMatchObject({ id: 'zz', picture: null });
  });
});

describe('mediaLabel', () => {
  it('numbers each kind newest first', () => {
    expect(mediaLabel(ROWS[3] as PickableMedia, ROWS, LABELS)).toBe('Reel 2');
    expect(mediaLabel(ROWS[2] as PickableMedia, ROWS, LABELS)).toBe('Post 2');
  });

  it('names a post that is not loaded yet', () => {
    expect(mediaLabel(item('zz', 'photo'), ROWS, LABELS)).toBe('Picked post');
  });
});
