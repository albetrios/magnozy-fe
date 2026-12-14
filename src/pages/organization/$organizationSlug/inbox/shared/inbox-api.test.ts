import { beforeEach, describe, expect, it, vi } from 'vitest';

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { post } }));

import { conversationFixture } from './inbox.fixtures.ts';
import { markConversationUnread } from './inbox-api.ts';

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
