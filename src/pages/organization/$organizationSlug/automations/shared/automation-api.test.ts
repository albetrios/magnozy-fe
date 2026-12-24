import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { get, post } }));

import { HttpError } from '@/shared/errors/HttpError.ts';

import {
  duplicateAutomation,
  getAutomationContent,
  getOnboardingChecklist,
  getOpenAutomationBackfill,
  goLiveAutomation,
  listAutomationSuggestions,
  listHealthProblems,
  restoreAutomation,
  startAutomationBackfill,
} from './automation-api.ts';
import {
  automationRowWire,
  toAutomationRow,
  toHealthProblem,
} from './automation-contracts.ts';

describe('the warnings of a go-live and a restore (AU-T1)', () => {
  const detail = '"offer" is also used by "Sale C". "Sale D" answers it.';
  beforeEach(() => post.mockReset());

  it('answers what magnozy-be warns about, none when it warns of nothing', async () => {
    post.mockResolvedValue({
      data: {},
      meta: { warnings: [{ reason: 'keyword_shared', field: 'keywords', detail }] },
    });
    await expect(goLiveAutomation('aut_1')).resolves.toEqual([detail]);
    await expect(restoreAutomation('aut_1', 'key')).resolves.toEqual([detail]);
    post.mockResolvedValue({ data: {}, meta: {} });
    await expect(goLiveAutomation('aut_1')).resolves.toEqual([]);
  });
});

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

describe('getAutomationContent', () => {
  beforeEach(() => get.mockReset());

  it('reads the words, the hello and each message with whether it has a link', async () => {
    get.mockResolvedValue({
      data: {
        keywords: ['guide'],
        steps: {
          hello: {
            on: true,
            versions: [
              { text: 'Hey', buttons: [{ title: 'Send it', action: 'next' }] },
              { text: 'Kept as saved', buttons: [] },
            ],
          },
          follow: { on: true, versions: [{ text: 'Follow us' }] },
          messages: [
            {
              kind: 'text',
              text: 'Hi',
              buttons: [{ title: 'Go', url: 'https://a.com' }],
            },
            { kind: 'text', text: 'Bye' },
            { kind: 'quick_replies', text: 'Pick one', replies: ['A'] },
            { kind: 'cards', cards: [{ title: 'Guide', url: 'https://a.com' }] },
          ],
        },
      },
    });
    await expect(getAutomationContent('aut_1')).resolves.toEqual({
      stoppedReason: null,
      publicReplyOn: false,
      humanOn: false,
      emailOn: false,
      phoneOn: false,
      keywords: ['guide'],
      helloOn: true,
      helloText: 'Hey',
      helloButtons: [{ title: 'Send it', action: 'next' }],
      followOn: true,
      followText: 'Follow us',
      messages: [
        { text: 'Hi', hasLink: true },
        { text: 'Bye', hasLink: false },
        { text: null, hasLink: false },
        { text: null, hasLink: true },
      ],
    });
  });

  it('reads the parts a plan can lock (AU-L3)', async () => {
    get.mockResolvedValue({
      data: {
        keywords: [],
        is_public_reply_enabled: true,
        is_reply_like_person_enabled: true,
        steps: { email: { on: true, versions: [] }, phone: { on: false } },
      },
    });
    await expect(getAutomationContent('aut_1')).resolves.toMatchObject({
      publicReplyOn: true,
      humanOn: true,
      emailOn: true,
      phoneOn: false,
    });
  });

  it('still reads the words when the steps have a shape it does not know', async () => {
    get.mockResolvedValue({ data: { keywords: [], steps: { messages: 'none' } } });
    await expect(getAutomationContent('aut_1')).resolves.toEqual({
      keywords: [],
      stoppedReason: null,
      publicReplyOn: false,
      humanOn: false,
      emailOn: false,
      phoneOn: false,
      helloOn: false,
      helloText: '',
      helloButtons: [],
      followOn: false,
      followText: '',
      messages: [],
    });
  });
});

// The list never writes an automation's steps, so it can store no hidden hello (bug 35).
describe('the list’s "Go live" and "Duplicate" send no steps', () => {
  beforeEach(() => post.mockReset());

  it('go live', async () => {
    post.mockResolvedValue({ data: {} });
    await goLiveAutomation('aut_1');
    expect(post.mock.calls[0]?.slice(0, 2)).toEqual([
      expect.stringMatching(/\/app\/automations\/aut_1\/go-live$/),
      {},
    ]);
  });

  it('duplicate', async () => {
    post.mockResolvedValue({ data: { id: 'aut_2' } });
    await expect(duplicateAutomation('aut_1', 'key')).resolves.toBe('aut_2');
    expect(post.mock.calls[0]?.slice(0, 2)).toEqual([
      expect.stringMatching(/\/app\/automations\/aut_1\/duplicate$/),
      {},
    ]);
  });
});

describe('listHealthProblems', () => {
  beforeEach(() => get.mockReset());

  const problem = (
    id: string,
    kind: string,
    channelAccountId: string | null,
    channelConnectionId: string | null,
  ) => ({
    id,
    kind,
    subject: channelAccountId === null ? 'channel_connection' : 'instagram_account',
    automation: null,
    channel_account_id: channelAccountId,
    channel_connection_id: channelConnectionId,
    is_open: true,
  });
  const answer = {
    data: [
      problem('hlpr_own', 'account_disconnected', 'cha_1', 'chc_1'),
      problem('hlpr_business', 'token_expiring', null, 'chc_1'),
      problem('hlpr_business_out', 'token_expired', null, 'chc_1'),
      problem('hlpr_other_business', 'permission_missing', null, 'chc_2'),
      problem('hlpr_other_account', 'account_disconnected', 'cha_2', 'chc_1'),
    ],
    meta: { pagination: { per_page: 100, next: null, has_more: false } },
  };

  it("keeps the account's own problems and its business's (bug 11)", async () => {
    get.mockResolvedValue(answer);
    const rows = await listHealthProblems({ accountId: 'cha_1', connectionId: 'chc_1' });
    expect(rows.map((row) => row.id)).toEqual([
      'hlpr_own',
      'hlpr_business',
      'hlpr_business_out',
    ]);
    expect(rows[1]).toMatchObject({
      kind: 'token_expiring',
      channelConnectionId: 'chc_1',
    });
    const path = String(get.mock.calls[0]?.[0]);
    expect(path).toMatch(/\/app\/health\/problems\?/);
    expect(path).toContain('state=open');
    expect(path).not.toContain('channel_account_id');
  });

  it("keeps only the account's own problems without a connection", async () => {
    get.mockResolvedValue(answer);
    const rows = await listHealthProblems({ accountId: 'cha_1', connectionId: null });
    expect(rows.map((row) => row.id)).toEqual(['hlpr_own']);
  });
});

describe('toHealthProblem — why (#29, contract C1)', () => {
  const wire = (detail?: Record<string, unknown>) => ({
    id: 'hlpr_1',
    kind: 'delivery_stopped',
    subject: 'automation' as const,
    automation: { id: 'aut_1', name: 'Guide' },
    channel_account_id: 'cha_1',
    channel_connection_id: null,
    ...(detail ? { detail } : {}),
    is_open: true,
  });

  it('reads the reasons with their counts', () => {
    const reasons = [{ reason: 'wrong_permission', count: 3 }];
    expect(toHealthProblem(wire({ run_count: 3, reasons }))?.reasons).toEqual(reasons);
  });

  it.each([
    ['an episode opened before they were sent', { run_count: 3 }],
    ['no detail', undefined],
    ['a shape it does not know', { reasons: 'wrong_permission' }],
  ])('reads none from %s', (_case, detail) => {
    expect(toHealthProblem(wire(detail))?.reasons).toEqual([]);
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
    // An older server sends no post scope and no follow step: the row says what it said before.
    expect(row).not.toHaveProperty('targetScope');
    expect(row).not.toHaveProperty('hasFollowStep');
  });

  it('maps which posts a row answers, with a date range (partly fixed bugs #20), and its follow step (AU-S3)', () => {
    const row = toAutomationRow(
      automationRowWire.parse({
        id: 'aut_1',
        channel_account_id: 'cha_1',
        name: 'December posts',
        status: 'live',
        trigger_type: 'comment',
        keyword_match: 'contains',
        active_starts_at: null,
        active_ends_at: null,
        window_state: null,
        stopped_reason: null,
        health: { status: 'healthy', reason: null, since: null },
        runs_started: 0,
        tapped_percent: null,
        followers_count: 0,
        messages_count: 0,
        summary: {
          keywords: [],
          first_message: null,
          first_button_title: null,
          message_count: 0,
          has_follow_step: true,
        },
        target_instagram_media_id: null,
        target_scope: 'between',
        target_starts_at: '2026-12-01T00:00:00.000Z',
        target_ends_at: '2026-12-31T23:59:00.000Z',
        last_triggered_at: null,
        updated_at: '2026-12-01T00:00:00.000Z',
        created_at: '2026-12-01T00:00:00.000Z',
      }),
    );
    expect(row.hasFollowStep).toBe(true);
    expect(row).toMatchObject({
      postId: null,
      targetScope: 'between',
      targetStartsAt: '2026-12-01T00:00:00.000Z',
      targetEndsAt: '2026-12-31T23:59:00.000Z',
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

const backfillWire = {
  id: 'abf_1',
  automation_id: 'aut_1',
  days: 3,
  status: 'queued',
  posts_read: 0,
  found: 0,
  matched: 0,
  queued_count: 0,
  fail_reason: null,
  requested_by_user_id: 'usr_1',
  started_at: null,
  done_at: null,
  created_at: '2026-12-17T10:00:00.000Z',
  updated_at: '2026-12-17T10:00:00.000Z',
};

describe('startAutomationBackfill', () => {
  beforeEach(() => post.mockReset());

  it('asks for a read of the chosen days with an idempotency key', async () => {
    post.mockResolvedValue({ data: backfillWire });
    await expect(startAutomationBackfill('aut_1', 3, 'key-1')).resolves.toMatchObject({
      id: 'abf_1',
      days: 3,
      status: 'queued',
      automatic: false,
    });
    const [path, body, options] = post.mock.calls[0] ?? [];
    expect(path).toMatch(/\/app\/automations\/aut_1\/backfills$/);
    expect(body).toEqual({ days: 3 });
    expect(options).toEqual({ idempotencyKey: 'key-1' });
  });
});

describe('getOpenAutomationBackfill', () => {
  beforeEach(() => get.mockReset());

  it('reads the open read off the automation, the automatic go-live one included', async () => {
    get.mockResolvedValue({
      data: {
        id: 'aut_1',
        open_backfill: { ...backfillWire, days: 7, requested_by_user_id: null },
      },
    });
    await expect(getOpenAutomationBackfill('aut_1')).resolves.toMatchObject({
      days: 7,
      automatic: true,
    });
    expect(get.mock.calls[0]?.[0]).toMatch(/\/app\/automations\/aut_1$/);
  });

  it('answers null when none is open or magnozy-be does not send the field yet', async () => {
    get.mockResolvedValueOnce({ data: { id: 'aut_1', open_backfill: null } });
    await expect(getOpenAutomationBackfill('aut_1')).resolves.toBeNull();
    get.mockResolvedValueOnce({ data: { id: 'aut_1' } });
    await expect(getOpenAutomationBackfill('aut_1')).resolves.toBeNull();
  });
});
