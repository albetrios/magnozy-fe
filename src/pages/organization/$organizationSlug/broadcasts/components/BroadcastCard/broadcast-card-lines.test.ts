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

  it.each([
    ['draft', null, false],
    ['scheduled', null, false],
    ['cancelled', null, false],
    ['cancelled', '2026-12-12T04:30:00.000Z', true],
    ['sending', '2026-12-12T04:30:00.000Z', true],
    ['waiting_for_chats', '2026-12-12T04:30:00.000Z', true],
    ['done', '2026-12-12T04:30:00.000Z', true],
  ] as const)(
    'counts the audience only once the send built it (%s, started %s)',
    (status, startedAt, shows) => {
      expect(
        showsAudienceCount(broadcastFixture({ status, started_at: startedAt })),
      ).toBe(shows);
    },
  );
});
