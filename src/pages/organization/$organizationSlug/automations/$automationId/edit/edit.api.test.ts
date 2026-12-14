import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { get } }));

import { listPickableMedia } from './edit.api.ts';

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

describe('listPickableMedia', () => {
  beforeEach(() => get.mockReset());

  it('reads one page of the account media, newest first, as picker tiles', async () => {
    get.mockResolvedValue({
      data: [
        media({ instagram_media_id: '11', kind: 'reel', media_type: 'video' }),
        media({ instagram_media_id: '12', media_type: 'carousel_album' }),
        media({ instagram_media_id: '13' }),
        media({ instagram_media_id: '14', kind: 'ad_post', media_type: null }),
      ],
    });
    await expect(listPickableMedia('cha_1')).resolves.toEqual([
      { id: '11', kind: 'reel', position: 1 },
      { id: '12', kind: 'carousel', position: 2 },
      { id: '13', kind: 'photo', position: 3 },
      { id: '14', kind: 'photo', position: 4 },
    ]);
    expect(get.mock.calls[0]?.[0]).toMatch(
      /\/app\/social\/instagram\/accounts\/cha_1\/media\?limit=24$/,
    );
  });
});
