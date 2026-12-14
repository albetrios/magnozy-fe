import { beforeEach, describe, expect, it, vi } from 'vitest';

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { post } }));
const { uploadFile } = vi.hoisted(() => ({ uploadFile: vi.fn() }));
vi.mock('@/shared/api/uploads-api.ts', () => ({ uploadFile }));

import { conversationFixture, messageFixture } from './inbox.fixtures.ts';
import { markConversationUnread, sendAttachment } from './inbox-api.ts';

describe('markConversationUnread', () => {
  beforeEach(() => post.mockReset());

  it('posts an empty body to the unread route and answers the conversation', async () => {
    const answer = conversationFixture({ id: 'igc_1', unread_count: 1 });
    post.mockResolvedValue({ data: answer });
    await expect(markConversationUnread('igc_1')).resolves.toEqual(answer);
    expect(post).toHaveBeenCalledWith(
      expect.stringMatching(/\/app\/social\/instagram\/conversations\/igc_1\/unread$/),
      {},
    );
  });

  it('fails on an answer that is not a conversation', async () => {
    post.mockResolvedValue({ data: {} });
    await expect(markConversationUnread('igc_1')).rejects.toThrow();
  });
});

describe('sendAttachment', () => {
  beforeEach(() => {
    post.mockReset();
    uploadFile.mockReset();
  });

  it('uploads the file as message media, then sends its upload id under the action key', async () => {
    const file = new File(['bytes'], 'photo.jpg', { type: 'image/jpeg' });
    uploadFile.mockResolvedValue({ id: 'upl_1', key: 'message-media/org_1/a.jpg' });
    const answer = messageFixture({ kind: 'image' });
    post.mockResolvedValue({ data: answer });
    await expect(
      sendAttachment({
        conversationId: 'igc_1',
        organizationId: 'org_1',
        file,
        idempotencyKey: 'key-1',
      }),
    ).resolves.toEqual(answer);
    expect(uploadFile).toHaveBeenCalledWith({
      file,
      purpose: 'message-media',
      organizationId: 'org_1',
    });
    expect(post).toHaveBeenCalledWith(
      expect.stringMatching(/\/app\/social\/instagram\/conversations\/igc_1\/messages$/),
      { upload_id: 'upl_1' },
      { idempotencyKey: 'key-1' },
    );
  });

  it('sends nothing when the upload fails', async () => {
    uploadFile.mockRejectedValue(new Error('storage down'));
    await expect(
      sendAttachment({
        conversationId: 'igc_1',
        organizationId: 'org_1',
        file: new File(['bytes'], 'a.pdf', { type: 'application/pdf' }),
        idempotencyKey: 'key-1',
      }),
    ).rejects.toThrow('storage down');
    expect(post).not.toHaveBeenCalled();
  });
});
