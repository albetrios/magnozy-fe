import { describe, expect, it } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

import {
  BACKFILL_REFUSALS,
  backfillRefusalOf,
  PLAN_LACKS_FEATURE,
  readinessProblems,
  recentlyChangedSeconds,
} from './automation-errors.ts';

const refusal = (body: unknown, retry?: number) =>
  new HttpError('refused', 409, '/x', 'POST', body, retry);

describe('automation errors', () => {
  it('reads the seconds left on a recent change', () => {
    expect(
      recentlyChangedSeconds(
        refusal({
          error: { reason: 'automation_recently_changed', retry_after_seconds: 7 },
        }),
      ),
    ).toBe(7);
    expect(recentlyChangedSeconds(refusal({ error: { reason: 'other' } }))).toBeNull();
  });

  it('lists go-live problems', () => {
    const error = refusal({
      error: {
        reason: 'automation_not_ready',
        errors: [{ field: 'name', message: 'Name your automation first' }, { nope: 1 }],
      },
    });
    expect(readinessProblems(error)).toEqual([
      { field: 'name', message: 'Name your automation first' },
    ]);
    expect(readinessProblems(new Error('x'))).toBeNull();
  });

  it("reads each problem's sub-code from the reason magnozy-be sends (bug 49)", () => {
    const error = refusal({
      error: {
        reason: 'automation_not_ready',
        errors: [
          {
            field: 'trigger_type',
            reason: 'feature_not_offered',
            message: '"mention" is waiting on Meta and cannot go live yet.',
          },
        ],
      },
    });
    expect(readinessProblems(error)).toEqual([
      {
        field: 'trigger_type',
        code: 'feature_not_offered',
        message: '"mention" is waiting on Meta and cannot go live yet.',
      },
    ]);
  });

  it('keeps the sub-code of a step the plan does not include', () => {
    const error = refusal({
      error: {
        reason: 'automation_not_ready',
        errors: [
          {
            field: 'steps.0',
            message: '"reply_like_person" needs a higher plan.',
            code: PLAN_LACKS_FEATURE,
          },
        ],
      },
    });
    expect(readinessProblems(error)).toEqual([
      {
        field: 'steps.0',
        message: '"reply_like_person" needs a higher plan.',
        code: 'plan_lacks_feature',
      },
    ]);
  });
});

describe('backfillRefusalOf', () => {
  it.each(BACKFILL_REFUSALS)('reads %s', (reason) => {
    expect(backfillRefusalOf(refusal({ error: { reason } }))).toBe(reason);
  });

  it('answers null for any other error', () => {
    expect(backfillRefusalOf(refusal({ error: { reason: 'other' } }))).toBeNull();
    expect(backfillRefusalOf(new Error('offline'))).toBeNull();
  });
});
