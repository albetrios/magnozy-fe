import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { get } }));

import {
  conversationCountsQueryKey,
  getConversationCounts,
  INBOX_CHANGES_POLL_MS,
} from './conversation-counts-api.ts';

describe('conversation counts', () => {
  beforeEach(() => get.mockReset());

  it('parses the counts route', async () => {
    const counts = { unread: 4, mine: 1, unassigned: 2, waiting_on_us: 0 };
    get.mockResolvedValue({ data: counts });
    await expect(getConversationCounts()).resolves.toEqual(counts);
    expect(get.mock.calls[0]?.[0]).toMatch(
      /\/app\/social\/instagram\/conversations\/counts$/,
    );
  });

  it('keys the counts inside the inbox family', () => {
    expect(conversationCountsQueryKey('org_1')).toEqual(['inbox', 'org_1', 'counts']);
  });

  it('polls the inbox and its counts every 15 seconds (#62)', () => {
    expect(INBOX_CHANGES_POLL_MS).toBe(15_000);
  });
});
