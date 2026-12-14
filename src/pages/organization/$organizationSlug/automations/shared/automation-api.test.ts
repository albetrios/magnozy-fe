import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { get } }));

import { listAutomationSuggestions } from './automation-api.ts';
import { automationRowWire, toAutomationRow } from './automation-contracts.ts';

describe('listAutomationSuggestions', () => {
  beforeEach(() => get.mockReset());

  it('reads the unused ways to start of one account', async () => {
    get.mockResolvedValue({
      data: [
        { trigger_type: 'story_reply', reason: 'unused' },
        { trigger_type: 'first_message', reason: 'unused' },
      ],
    });
    await expect(listAutomationSuggestions('cha_1')).resolves.toEqual([
      'story_reply',
      'first_message',
    ]);
    expect(get.mock.calls[0]?.[0]).toMatch(
      /\/app\/automations\/suggestions\?channel_account_id=cha_1$/,
    );
  });

  it('drops a way to start this frontend does not know', async () => {
    get.mockResolvedValue({
      data: [
        { trigger_type: 'new_follower', reason: 'unused' },
        { trigger_type: 'comment', reason: 'unused' },
      ],
    });
    await expect(listAutomationSuggestions('cha_1')).resolves.toEqual(['comment']);
  });
});

describe('automationRowWire', () => {
  it('maps the row counts (B9)', () => {
    const row = toAutomationRow(
      automationRowWire.parse({
        id: 'aut_1',
        channel_account_id: 'cha_1',
        name: 'Send the guide',
        status: 'live',
        trigger_type: 'comment',
        keyword_match: 'contains',
        active_starts_at: null,
        active_ends_at: null,
        window_state: null,
        stopped_reason: null,
        health: { status: 'healthy', reason: null, since: null },
        runs_started: 40,
        tapped_percent: null,
        followers_count: 7,
        messages_count: 52,
        last_triggered_at: null,
        updated_at: '2026-12-01T00:00:00.000Z',
        created_at: '2026-12-01T00:00:00.000Z',
      }),
    );
    expect(row.followersCount).toBe(7);
    expect(row.messagesCount).toBe(52);
  });
});
