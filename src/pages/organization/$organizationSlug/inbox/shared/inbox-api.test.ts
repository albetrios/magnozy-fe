import { beforeEach, describe, expect, it, vi } from 'vitest';

const { patch, post } = vi.hoisted(() => ({ patch: vi.fn(), post: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { patch, post } }));
const { uploadFile } = vi.hoisted(() => ({ uploadFile: vi.fn() }));
vi.mock('@/shared/api/uploads-api.ts', () => ({ uploadFile }));
const { fetchListPage } = vi.hoisted(() => ({ fetchListPage: vi.fn() }));
vi.mock('@/shared/api/fetch-list-page.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof FetchListPageModule>()),
  fetchListPage,
}));

import type * as FetchListPageModule from '@/shared/api/fetch-list-page.ts';

import { conversationFixture, messageFixture } from './inbox.fixtures.ts';
import {
  assignConversation,
  listConversations,
  markConversationUnread,
  retryReply,
  sendAttachment,
} from './inbox-api.ts';

describe('listConversations — the search floor (#65)', () => {
  beforeEach(() => {
    fetchListPage.mockReset().mockResolvedValue({ rows: [], next: null, hasMore: false });
  });

  /** The params the one list read was sent with. */
  async function paramsFor(q: string) {
    await listConversations('all', q, undefined);
    return fetchListPage.mock.calls[0]?.[3];
  }

  it.each(['', '@', '@q', '@ q', '@@q', '  @ q  ', 'q'])(
    'sends no q for %j: under 2 characters after leading @ signs and spaces',
    async (q) => {
      const params = await paramsFor(q);
      expect(params).toEqual({ limit: 20 });
      expect(params).not.toHaveProperty('q');
    },
  );

  it.each([
    ['@qa', '@qa'],
    ['qa', 'qa'],
    ['@ qa', '@ qa'],
    ['  sunny  ', 'sunny'],
  ])('sends %j as q=%j, trimmed and otherwise as typed', async (q, sent) => {
    expect(await paramsFor(q)).toEqual({ limit: 20, q: sent });
  });
});

describe('assignConversation', () => {
  beforeEach(() => patch.mockReset());

  it('patches the conversation with my membership id, no expected_updated_at (#60)', async () => {
    const answer = conversationFixture({ id: 'igc_1', taken_by_member_id: 'mem_me' });
    patch.mockResolvedValue({ data: answer });
    await expect(assignConversation('igc_1', 'mem_me')).resolves.toEqual(answer);
    expect(patch).toHaveBeenCalledWith(
      expect.stringMatching(/\/app\/social\/instagram\/conversations\/igc_1$/),
      { taken_by_member_id: 'mem_me' },
    );
  });

  it('fails on an answer that is not a conversation', async () => {
    patch.mockResolvedValue({ data: {} });
    await expect(assignConversation('igc_1', 'mem_me')).rejects.toThrow();
  });
});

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
      // An upload that hangs ends, so the chat's next replies go.
      signal: expect.any(AbortSignal),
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

describe('retryReply', () => {
  beforeEach(() => post.mockReset());

  it('posts an empty body for a plain retry (#2)', async () => {
    const answer = messageFixture({
      id: 'igcm_1',
      sender_type: 'team_member',
      send_status: 'sent',
    });
    post.mockResolvedValue({ data: answer });
    await expect(
      retryReply('igc_1', 'igcm_1', { confirmResend: false, idempotencyKey: 'key-1' }),
    ).resolves.toEqual(answer);
    expect(post).toHaveBeenCalledWith(
      expect.stringMatching(
        /\/app\/social\/instagram\/conversations\/igc_1\/messages\/igcm_1\/retry$/,
      ),
      {},
      { idempotencyKey: 'key-1' },
    );
  });

  it('posts confirm_resend: true once the member confirmed "Send again" (#2)', async () => {
    post.mockResolvedValue({ data: messageFixture({ id: 'igcm_1' }) });
    await retryReply('igc_1', 'igcm_1', { confirmResend: true, idempotencyKey: 'key-2' });
    expect(post).toHaveBeenCalledWith(
      expect.stringMatching(/\/messages\/igcm_1\/retry$/),
      { confirm_resend: true },
      { idempotencyKey: 'key-2' },
    );
  });
});
