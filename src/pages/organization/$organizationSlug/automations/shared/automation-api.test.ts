import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { get } }));

import { HttpError } from '@/shared/errors/HttpError.ts';

import { getOnboardingChecklist, listAutomationSuggestions } from './automation-api.ts';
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
  it('maps the row counts (B9) and summary', () => {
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
        summary: {
          keywords: ['guide'],
          first_message: 'Here is the guide.',
          first_button_title: 'Get the guide',
          message_count: 2,
        },
        target_instagram_media_id: '17890001',
        last_triggered_at: null,
        updated_at: '2026-12-01T00:00:00.000Z',
        created_at: '2026-12-01T00:00:00.000Z',
      }),
    );
    expect(row.followersCount).toBe(7);
    expect(row.messagesCount).toBe(52);
    expect(row).toMatchObject({
      keywords: ['guide'],
      firstMessage: 'Here is the guide.',
      firstButtonTitle: 'Get the guide',
      messageCount: 2,
      postId: '17890001',
    });
  });
});

describe('getOnboardingChecklist', () => {
  // A block body: a returned function would run as the hook's teardown (the throwing mock).
  beforeEach(() => {
    get.mockReset();
  });

  it('reads the organization first steps', async () => {
    get.mockResolvedValue({
      data: {
        account_connected: true,
        first_automation_live: true,
        first_inbox_reply: false,
        first_broadcast_sent: false,
      },
    });
    await expect(getOnboardingChecklist()).resolves.toEqual({
      accountConnected: true,
      firstAutomationLive: true,
      firstInboxReply: false,
      firstBroadcastSent: false,
    });
    expect(get.mock.calls[0]?.[0]).toMatch(/\/app\/onboarding\/checklist$/);
  });

  it('answers null on a personal organization', async () => {
    const refusal = new HttpError('Team organization not found', 404, '/x', 'GET', {
      error: { reason: 'team_organization_required' },
    });
    get.mockImplementation(async () => {
      throw refusal;
    });
    await expect(getOnboardingChecklist()).resolves.toBeNull();
  });

  it('throws any other failure', async () => {
    get.mockImplementation(async () => {
      throw new HttpError('Boom', 500, '/x', 'GET', {});
    });
    await expect(getOnboardingChecklist()).rejects.toThrow('Boom');
  });
});
