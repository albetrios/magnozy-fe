import { describe, expect, it } from 'vitest';

import {
  filterCounts,
  matchesFilter,
  outcomeOf,
  reasonKeyOf,
  type Recipient,
} from './broadcast-recipients.ts';

function recipient(overrides: Partial<Recipient>): Recipient {
  return {
    id: 'r1',
    contact_id: 'ct_1',
    username: 'sunny',
    full_name: null,
    profile_picture_url: null,
    status: 'sent',
    reason: null,
    replied: false,
    tapped: false,
    sent_at: '2026-12-10T10:00:00.000Z',
    conversation_id: null,
    ...overrides,
  };
}

describe('broadcast-recipients', () => {
  it('reads the outcome in the design’s order', () => {
    expect(outcomeOf(recipient({ status: 'waiting' }))).toBe('waiting');
    expect(outcomeOf(recipient({ tapped: true, replied: true }))).toBe('tapped');
    expect(outcomeOf(recipient({ replied: true }))).toBe('replied');
    expect(outcomeOf(recipient({}))).toBe('delivered');
    expect(outcomeOf(recipient({ status: 'unknown' }))).toBe('failed');
  });

  it('counts each filter', () => {
    const rows = [
      recipient({ id: 'a', replied: true }),
      recipient({ id: 'b', status: 'skipped', reason: 'window_closed' }),
    ];
    expect(filterCounts(rows)).toMatchObject({ all: 2, sent: 1, replied: 1, skipped: 1 });
    expect(matchesFilter(rows[1] as Recipient, 'failed')).toBe(false);
  });

  it('names known reasons only', () => {
    expect(reasonKeyOf('already_received')).toBe('already_received');
    expect(reasonKeyOf('window_closed')).toBe('window_closed');
    expect(reasonKeyOf('mystery')).toBe('unknown');
  });
});
