import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { get } }));

import { listPickableMediaPage, listPickableStoriesPage } from './account-media.ts';

const media = (over: Record<string, unknown>) => ({
  instagram_media_id: '1789',
  kind: 'post',
  media_type: 'image',
  caption: null,
  media_url: null,
  thumbnail_url: null,
  permalink: null,
  published_at: null,
  ...over,
});

describe('listPickableMediaPage', () => {
  beforeEach(() => get.mockReset());

  it('reads 20 posts with their pictures, newest first, and the next cursor', async () => {
    get.mockResolvedValue({
      data: [
        media({
          instagram_media_id: '11',
          kind: 'reel',
          media_type: 'video',
          thumbnail_url: 'https://cdn/11.jpg',
          media_url: 'https://cdn/11.mp4',
        }),
        media({
          instagram_media_id: '12',
          media_type: 'carousel_album',
          thumbnail_url: 'https://cdn/12.jpg',
        }),
        media({
          instagram_media_id: '13',
          media_url: 'https://cdn/13.jpg',
          permalink: 'https://www.instagram.com/p/13/',
          like_count: 4,
          comments_count: 2,
        }),
        media({ instagram_media_id: '14', kind: 'ad_post', media_type: null }),
      ],
      meta: { pagination: { next: 'cur_2', has_more: true } },
    });
    const page = await listPickableMediaPage('cha_1', undefined);
    expect(page.next).toBe('cur_2');
    expect(page.hasMore).toBe(true);
    expect(page.rows.map((row) => [row.id, row.kind, row.picture])).toEqual([
      ['11', 'reel', 'https://cdn/11.jpg'],
      ['12', 'carousel', 'https://cdn/12.jpg'],
      ['13', 'photo', 'https://cdn/13.jpg'],
      ['14', 'photo', null],
    ]);
    expect(page.rows.map((row) => row.videoUrl)).toEqual([
      'https://cdn/11.mp4',
      null,
      null,
      null,
    ]);
    expect(page.rows[2]).toMatchObject({
      permalink: 'https://www.instagram.com/p/13/',
      likes: 4,
      comments: 2,
    });
    expect(get.mock.calls[0]?.[0]).toMatch(
      /\/app\/social\/instagram\/accounts\/cha_1\/media\?limit=20$/,
    );
  });

  it('passes the cursor for the next page', async () => {
    get.mockResolvedValue({
      data: [],
      meta: { pagination: { next: null, has_more: false } },
    });
    await listPickableMediaPage('cha_1', 'cur_2');
    expect(get.mock.calls[0]?.[0]).toMatch(/limit=20&after=cur_2$/);
  });
});

describe('listPickableStoriesPage', () => {
  beforeEach(() => get.mockReset());

  it('reads the live stories with their pictures', async () => {
    get.mockResolvedValue({
      data: [
        {
          instagram_story_id: 's1',
          media_type: 'image',
          media_url: 'https://cdn/s1.jpg',
          thumbnail_url: null,
          permalink: null,
          published_at: null,
        },
      ],
    });
    const page = await listPickableStoriesPage('cha_1', undefined);
    expect(page.rows).toEqual([
      expect.objectContaining({ id: 's1', kind: 'story', picture: 'https://cdn/s1.jpg' }),
    ]);
    expect(get.mock.calls[0]?.[0]).toMatch(/\/accounts\/cha_1\/stories\?limit=20$/);
  });
});
