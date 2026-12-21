import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getMock, postMock, patchMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
  patchMock: vi.fn(),
}));
vi.mock('@/core/http/fetch-client.ts', () => ({
  apiClient: { get: getMock, post: postMock, patch: patchMock },
}));
const { uploadFileMock } = vi.hoisted(() => ({ uploadFileMock: vi.fn() }));
vi.mock('@/shared/api/uploads-api.ts', () => ({ uploadFile: uploadFileMock }));

import { broadcastFixture } from './broadcasts.fixtures.ts';
import {
  duplicateBroadcast,
  listBroadcastRecipients,
  listContactTags,
  listSegments,
  segmentSelection,
  updateBroadcast,
  uploadMessagePicture,
} from './broadcasts-api.ts';

beforeEach(() => {
  getMock.mockReset();
  postMock.mockReset();
  patchMock.mockReset();
});

/** One wire recipient row; override what the case needs. */
function recipientRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 'brr_1',
    contact_id: 'con_1',
    username: 'ana',
    full_name: 'Ana',
    profile_picture_url: null,
    status: 'sent',
    reason: null,
    replied: true,
    tapped: false,
    sent_at: '2026-12-01T10:00:00.000Z',
    conversation_id: 'igcv_1',
    ...overrides,
  };
}

describe('listBroadcastRecipients', () => {
  it('reads every page of the recipients route', async () => {
    getMock
      .mockResolvedValueOnce({
        data: [recipientRow()],
        meta: { pagination: { next: 'cur_2', has_more: true } },
      })
      .mockResolvedValueOnce({
        data: [
          recipientRow({
            id: 'brr_2',
            contact_id: null,
            username: null,
            full_name: null,
            status: 'skipped',
            reason: 'window_closed',
            replied: false,
            sent_at: null,
            conversation_id: null,
          }),
        ],
        meta: { pagination: { next: null, has_more: false } },
      });

    const rows = await listBroadcastRecipients('bc_1');

    expect(getMock).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('/app/broadcasts/bc_1/recipients?limit=100'),
    );
    expect(getMock).toHaveBeenNthCalledWith(2, expect.stringContaining('after=cur_2'));
    expect(rows.map((row) => row.id)).toEqual(['brr_1', 'brr_2']);
    expect(rows[0]?.conversation_id).toBe('igcv_1');
    expect(rows[1]?.contact_id).toBeNull();
  });
});

describe('updateBroadcast', () => {
  it('sends the updated_at it builds on as expected_updated_at', async () => {
    const saved = broadcastFixture({ updated_at: '2026-12-02T09:00:00.000Z' });
    patchMock.mockResolvedValue({ data: saved });

    const result = await updateBroadcast(
      'bc_1',
      { name: 'Spring drop' },
      '2026-12-01T10:00:00.000Z',
    );

    expect(patchMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/broadcasts/bc_1'),
      { name: 'Spring drop', expected_updated_at: '2026-12-01T10:00:00.000Z' },
    );
    expect(result).toEqual(saved);
  });
});

describe('duplicateBroadcast', () => {
  it('posts the copy name to the duplicate route with the idempotency key', async () => {
    const copy = broadcastFixture({ id: 'bc_2', name: 'Copy of Spring drop' });
    postMock.mockResolvedValue({ data: copy });

    const result = await duplicateBroadcast('bc_1', ' Copy of Spring drop ', 'key-1');

    expect(postMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/broadcasts/bc_1/duplicate'),
      { name: 'Copy of Spring drop' },
      { idempotencyKey: 'key-1' },
    );
    expect(result).toEqual(copy);
  });
});

describe('audience catalogs', () => {
  it('lists the saved segments as magnozy-be answers them, empty included', async () => {
    getMock.mockResolvedValue({ data: [] });
    await expect(listSegments('cha_1')).resolves.toEqual([]);
    expect(getMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/segments?channel_account_id=cha_1'),
    );
  });

  it('lists the tags from the tag catalog only', async () => {
    getMock.mockResolvedValue({
      data: [
        { tag: 'vip', contact_count: 3, color: 'mint' },
        { tag: 'new', contact_count: 0 },
      ],
    });
    const tags = await listContactTags('cha_1');
    expect(tags.map((tag) => tag.tag)).toEqual(['vip', 'new']);
    expect(getMock).toHaveBeenCalledTimes(1);
  });

  it('sends a segment as its id', () => {
    expect(segmentSelection('seg_1')).toEqual({ segment_id: 'seg_1' });
  });
});

describe('uploadMessagePicture', () => {
  it('uploads the picture as message media and answers its upload id', async () => {
    uploadFileMock.mockResolvedValue({ id: 'upl_1', key: 'message-media/org_1/a.png' });
    const file = new File(['bytes'], 'a.png', { type: 'image/png' });
    await expect(uploadMessagePicture(file, 'org_1')).resolves.toBe('upl_1');
    expect(uploadFileMock).toHaveBeenCalledWith({
      file,
      purpose: 'message-media',
      organizationId: 'org_1',
    });
  });
});
