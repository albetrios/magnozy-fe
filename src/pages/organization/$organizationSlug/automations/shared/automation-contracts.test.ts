import { describe, expect, it } from 'vitest';

import {
  displayStatusOf,
  type HealthProblem,
  stoppedReasonOf,
  withTextRefusals,
} from './automation-contracts.ts';

const problem = (over: Partial<HealthProblem>): HealthProblem => ({
  id: 'p1',
  kind: 'delivery_failing',
  automation: { id: 'aut_1', name: 'Guide' },
  channelConnectionId: null,
  reasons: [],
  ...over,
});
const automation = {
  id: 'aut_1',
  name: 'Guide',
  status: 'live',
  stoppedReason: 'bad_text',
} as const;

describe('withTextRefusals (#25)', () => {
  it('puts the refusal first and drops the delivery problems a retry cannot help', () => {
    const others = [
      problem({ id: 'p2', kind: 'post_unavailable' }),
      problem({ id: 'p3', automation: { id: 'aut_2', name: 'Other' } }),
      problem({ id: 'p4', kind: 'token_expired', automation: null }),
    ];
    const shown = withTextRefusals(
      [problem({}), problem({ id: 'p5', kind: 'delivery_stopped' }), ...others],
      [automation],
    );
    expect(shown.map((entry) => entry.kind)).toEqual([
      'text_refused',
      'post_unavailable',
      'delivery_failing',
      'token_expired',
    ]);
    expect(shown[0]?.automation).toEqual({ id: 'aut_1', name: 'Guide' });
  });

  it('adds nothing for a paused one, another stop or none', () => {
    const problems = [problem({})];
    expect(
      withTextRefusals(problems, [
        { ...automation, status: 'paused' },
        { ...automation, stoppedReason: 'post_deleted' },
        { ...automation, stoppedReason: null },
      ]),
    ).toEqual(problems);
  });
});

it('words the stops it knows and one general line for any other', () => {
  expect(stoppedReasonOf('bad_text')).toBe('bad_text');
  expect(stoppedReasonOf('post_deleted')).toBe('post_deleted');
  expect(stoppedReasonOf('something_new')).toBe('other');
});

const NOW = Date.parse('2026-12-23T12:00:00Z');
const BEFORE = '2026-12-23T11:00:00Z';
const AFTER = '2026-12-23T13:00:00Z';
const live = { status: 'live', health: 'healthy', stoppedReason: null } as const;

const statusOf = (
  row: Parameters<typeof displayStatusOf>[0],
  { accountPaused = false }: { accountPaused?: boolean } = {},
) => displayStatusOf(row, { accountPaused, now: NOW });

describe('displayStatusOf — is it really answering (AU-L2, AU-S1)', () => {
  it('is Live with no dates and inside its dates', () => {
    expect(statusOf(live)).toBe('live');
    expect(statusOf({ ...live, windowStartsAt: null, windowEndsAt: null })).toBe('live');
    expect(statusOf({ ...live, windowStartsAt: BEFORE, windowEndsAt: AFTER })).toBe(
      'live',
    );
  });

  it('says the dates are over, or have not started', () => {
    expect(statusOf({ ...live, windowStartsAt: BEFORE, windowEndsAt: BEFORE })).toBe(
      'datesEnded',
    );
    expect(statusOf({ ...live, windowStartsAt: AFTER, windowEndsAt: null })).toBe(
      'notStarted',
    );
  });

  it('starts at its first moment and ends at its last, as magnozy-be matches', () => {
    const at = new Date(NOW).toISOString();
    expect(statusOf({ ...live, windowStartsAt: at })).toBe('live');
    expect(statusOf({ ...live, windowEndsAt: at })).toBe('datesEnded');
  });

  it('says the account is paused before anything about the dates', () => {
    expect(statusOf(live, { accountPaused: true })).toBe('accountPaused');
    expect(statusOf({ ...live, windowEndsAt: BEFORE }, { accountPaused: true })).toBe(
      'accountPaused',
    );
  });

  it('is Stopped when magnozy-be stopped it, whatever its health says', () => {
    for (const health of ['healthy', 'degraded'] as const) {
      expect(statusOf({ status: 'live', health, stoppedReason: 'bad_text' })).toBe(
        'stopped',
      );
    }
    expect(statusOf({ status: 'paused', health: null, stoppedReason: 'bad_text' })).toBe(
      'paused',
    );
  });

  it('keeps Stopped first, and Paused and Draft as they are', () => {
    expect(statusOf({ ...live, health: 'stopped' }, { accountPaused: true })).toBe(
      'stopped',
    );
    for (const status of ['paused', 'draft'] as const) {
      expect(
        statusOf(
          { ...live, status, health: null, windowEndsAt: BEFORE },
          { accountPaused: true },
        ),
      ).toBe(status);
    }
  });
});
