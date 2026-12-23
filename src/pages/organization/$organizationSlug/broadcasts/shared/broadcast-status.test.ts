import { describe, expect, it } from 'vitest';

import {
  actionsOf,
  audienceOf,
  hasReport,
  isEditable,
  isLive,
  isWholeAudience,
  stickerToneOf,
  tagsOfTree,
  tagsTree,
  waitDaysOf,
  WHOLE_AUDIENCE,
} from './broadcast-status.ts';
import { broadcastFixture } from './broadcasts.fixtures.ts';

describe('broadcast-status', () => {
  it('gives each status its actions', () => {
    expect(actionsOf('draft')).toEqual(['edit', 'delete']);
    expect(actionsOf('scheduled')).toEqual(['edit', 'cancel']);
    expect(actionsOf('waiting_for_chats')).toEqual(['report', 'edit', 'cancel']);
    expect(actionsOf('sending')).toEqual(['report', 'cancel']);
    expect(actionsOf('done')).toEqual(['report', 'duplicate']);
    expect(actionsOf('cancelled')).toEqual(['duplicate']);
  });

  it('opens reports for the ones that send or sent, waiting for chats included (#21)', () => {
    expect(hasReport('sending')).toBe(true);
    expect(hasReport('done')).toBe(true);
    expect(hasReport('waiting_for_chats')).toBe(true);
    expect(hasReport('draft')).toBe(false);
    expect(hasReport('scheduled')).toBe(false);
    expect(hasReport('cancelled')).toBe(false);
    expect(isEditable('scheduled')).toBe(true);
    expect(isEditable('done')).toBe(false);
  });

  it('paints a draft sticker lavender', () => {
    expect(stickerToneOf('draft')).toBe('lavender');
    expect(stickerToneOf('done')).toBe('mint');
  });

  it('reads the audience of a broadcast', () => {
    expect(audienceOf(broadcastFixture({ conditions: WHOLE_AUDIENCE }))).toEqual({
      kind: 'whole',
    });
    expect(audienceOf(broadcastFixture({ conditions: tagsTree(['vip']) }))).toEqual({
      kind: 'tags',
      tags: ['vip'],
    });
    expect(audienceOf(broadcastFixture({ segment_id: 'seg_1' }))).toEqual({
      kind: 'segment',
      segmentId: 'seg_1',
    });
    expect(audienceOf(broadcastFixture())).toEqual({ kind: 'none' });
    expect(isWholeAudience(tagsTree(['a']))).toBe(false);
    expect(tagsOfTree(WHOLE_AUDIENCE)).toBeNull();
  });

  it('counts the days a broadcast waits for chats', () => {
    expect(
      waitDaysOf({
        started_at: '2026-12-01T10:00:00.000Z',
        ends_at: '2026-12-04T10:00:00.000Z',
        updated_at: '2026-12-01T10:00:00.000Z',
      }),
    ).toBe(3);
  });
});

describe('isLive', () => {
  const now = new Date('2026-12-21T12:00:00.000Z');
  const at = (offsetSeconds: number) =>
    new Date(now.getTime() + offsetSeconds * 1000).toISOString();

  it.each([
    ['draft', null, false],
    ['scheduled', at(59), true],
    ['scheduled', at(60), true],
    ['scheduled', at(61), false],
    ['scheduled', at(-30), true],
    ['scheduled', null, false],
    ['sending', null, true],
    ['waiting_for_chats', null, true],
    ['done', null, false],
    ['cancelled', at(-30), false],
  ] as const)('%s scheduled at %s → %s', (status, scheduledAt, live) => {
    expect(isLive({ status, scheduled_at: scheduledAt }, now)).toBe(live);
  });
});
