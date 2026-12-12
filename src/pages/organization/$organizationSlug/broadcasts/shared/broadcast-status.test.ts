import { describe, expect, it } from 'vitest';

import {
  actionsOf,
  audienceOf,
  hasReport,
  isEditable,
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
    expect(actionsOf('waiting_for_chats')).toEqual(['edit', 'cancel']);
    expect(actionsOf('sending')).toEqual(['report', 'cancel']);
    expect(actionsOf('done')).toEqual(['report', 'duplicate']);
    expect(actionsOf('cancelled')).toEqual(['duplicate']);
  });

  it('opens reports for sending and done only', () => {
    expect(hasReport('done')).toBe(true);
    expect(hasReport('draft')).toBe(false);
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
