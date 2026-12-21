import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { tagsTree, WHOLE_AUDIENCE } from '../../shared/broadcast-status.ts';
import { broadcastFixture, segmentFixture } from '../../shared/broadcasts.fixtures.ts';
import { audienceLine, showsAudienceCount, whenLine } from './broadcast-card-lines.ts';

const t = ((key: string, options?: Record<string, unknown>) =>
  `${key}${options ? JSON.stringify(options) : ''}`) as unknown as TFunction;
const format = {
  dateTime: (iso: string) => `dt(${iso})`,
  dayMonth: (iso: string) => `dm(${iso})`,
  ago: (iso: string) => `ago(${iso})`,
};

describe('broadcast-card-lines', () => {
  it('names the audience', () => {
    expect(audienceLine(t, broadcastFixture({ conditions: WHOLE_AUDIENCE }), [])).toBe(
      'card.wholeAudience',
    );
    expect(
      audienceLine(t, broadcastFixture({ conditions: tagsTree(['a', 'b']) }), []),
    ).toBe('card.tagged{"tags":"a, b"}');
    expect(
      audienceLine(t, broadcastFixture({ segment_id: 'seg_1' }), [segmentFixture()]),
    ).toBe('card.segment{"name":"Warm leads"}');
  });

  it('says when it goes out', () => {
    expect(whenLine(t, broadcastFixture(), format)).toBe('card.notSent');
    expect(
      whenLine(
        t,
        broadcastFixture({
          status: 'scheduled',
          scheduled_at: '2026-12-12T04:30:00.000Z',
        }),
        format,
      ),
    ).toBe('card.goesOut{"date":"dt(2026-12-12T04:30:00.000Z)"}');
    expect(
      whenLine(
        t,
        broadcastFixture({ status: 'done', finished_at: '2026-12-10T00:00:00.000Z' }),
        format,
      ),
    ).toBe('card.sent{"ago":"ago(2026-12-10T00:00:00.000Z)"}');
  });

  const started = '2026-12-12T04:30:00.000Z';
  it.each([
    ['draft', null, 0, false],
    ['scheduled', null, 0, false],
    ['cancelled', null, 0, false],
    ['cancelled', started, 4, true],
    ['sending', started, 0, false],
    ['sending', started, 4, true],
    ['waiting_for_chats', started, 0, false],
    ['waiting_for_chats', started, 4, true],
    ['done', started, 0, true],
    ['done', started, 4, true],
  ] as const)(
    'counts the audience only once the send built it (%s, started %s, matched %s)',
    (status, startedAt, matched, shows) => {
      const numbers = { matched, sent: 0, skipped: 0, failed: 0, replies: 0, taps: 0 };
      expect(
        showsAudienceCount(broadcastFixture({ status, started_at: startedAt, numbers })),
      ).toBe(shows);
    },
  );
});
