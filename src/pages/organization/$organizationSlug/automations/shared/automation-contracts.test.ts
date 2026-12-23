import { describe, expect, it } from 'vitest';

import {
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
