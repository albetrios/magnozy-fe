import type { Broadcast, Segment } from './broadcasts-contracts.ts';

/** A broadcast for tests and fixtures; override what the case needs. */
export function broadcastFixture(overrides: Partial<Broadcast> = {}): Broadcast {
  return {
    id: 'bc_1',
    channel_account_id: 'cha_1',
    name: 'Spring drop',
    status: 'draft',
    mode: 'now',
    segment_id: null,
    conditions: null,
    messages: [{ kind: 'text', wait_minutes: 0, text: 'Hi there' }],
    skip_in_automation: true,
    scheduled_at: null,
    ends_at: null,
    started_at: null,
    finished_at: null,
    cancelled_at: null,
    cancel_reason: null,
    numbers: {
      matched: 0,
      sent: 0,
      unconfirmed: 0,
      skipped: 0,
      failed: 0,
      replies: 0,
      taps: 0,
    },
    sending_stop: null,
    created_at: '2026-12-01T10:00:00.000Z',
    updated_at: '2026-12-01T10:00:00.000Z',
    ...overrides,
  };
}

/** A saved segment for tests. */
export function segmentFixture(overrides: Partial<Segment> = {}): Segment {
  return {
    id: 'seg_1',
    name: 'Warm leads',
    conditions: null,
    condition_count: 1,
    ...overrides,
  };
}
