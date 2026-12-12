import { describe, expect, it } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

import { readinessProblems, recentlyChangedSeconds } from './automation-errors.ts';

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
});
