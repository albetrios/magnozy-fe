import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getMock, postMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
}));
vi.mock('@/core/http/fetch-client.ts', () => ({
  apiClient: { get: getMock, post: postMock },
}));

import { tagFixture } from './audience.fixtures.ts';
import {
  bulkDelete,
  listAccountMedia,
  listContactTags,
  restoreBulkDeletion,
} from './audience-api.ts';

beforeEach(() => {
  getMock.mockReset();
  postMock.mockReset();
});

describe('listContactTags', () => {
  it('reads every tag of the account, empty ones included', async () => {
    getMock.mockResolvedValue({
      data: [
        tagFixture(),
        tagFixture({ id: 'ctg_2', tag: 'new', name: 'new', contact_count: 0 }),
      ],
    });
    const tags = await listContactTags('cha_1');
    expect(getMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/contact-tags?channel_account_id=cha_1'),
    );
    expect(tags.map((tag) => [tag.id, tag.contact_count])).toEqual([
      ['ctg_1', 4],
      ['ctg_2', 0],
    ]);
  });
});

describe('bulk delete and its undo (B17)', () => {
  it('starts the delete and answers its id and restore window', async () => {
    postMock.mockResolvedValue({
      data: {
        action: 'delete',
        id: 'cbac_1',
        matched_count: 2,
        is_queued: true,
        restore_until: '2026-12-14T10:00:10.000Z',
      },
    });
    const started = await bulkDelete('cha_1', { contactIds: ['ct_1', 'ct_2'] }, 'key_1');
    expect(postMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/contacts/bulk-deletions'),
      { channel_account_id: 'cha_1', contact_ids: ['ct_1', 'ct_2'] },
      { idempotencyKey: 'key_1' },
    );
    expect(started).toEqual({
      id: 'cbac_1',
      matched_count: 2,
      restore_until: '2026-12-14T10:00:10.000Z',
    });
  });

  it('restores inside the window', async () => {
    postMock.mockResolvedValue({ data: { id: 'cbac_1', status: 'cancelled' } });
    await restoreBulkDeletion('cbac_1', 'key_2');
    expect(postMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/contacts/bulk-deletions/cbac_1/restore'),
      {},
      { idempotencyKey: 'key_2' },
    );
  });
});

describe('listAccountMedia', () => {
  it('reads the account posts and reels for the post picker', async () => {
    getMock.mockResolvedValue({
      data: [
        {
          instagram_media_id: '17900000000000001',
          kind: 'reel',
          caption: 'New drop',
          published_at: '2026-12-01T10:00:00.000Z',
          media_type: 'video',
        },
      ],
    });
    const media = await listAccountMedia('cha_1');
    expect(getMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/social/instagram/accounts/cha_1/media?limit=50'),
    );
    expect(media).toEqual([
      {
        instagram_media_id: '17900000000000001',
        kind: 'reel',
        caption: 'New drop',
        published_at: '2026-12-01T10:00:00.000Z',
      },
    ]);
  });
});
