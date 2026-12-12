import { describe, expect, it } from 'vitest';

import { metaReturnOf, validateConnectFlowSearch } from './connect-stage.ts';

describe('connect-stage', () => {
  it('keeps known stages and drops oversized values', () => {
    const search = validateConnectFlowSearch({
      stage: 'choose',
      state: 'x'.repeat(65),
      code: 'abc',
    });
    expect(search.stage).toBe('choose');
    expect(search.state).toBeUndefined();
    expect(search.code).toBe('abc');
    expect(validateConnectFlowSearch({ stage: 'other' }).stage).toBeUndefined();
  });

  it("reads Meta's answer: a code, an error, or nothing", () => {
    expect(metaReturnOf({ state: 's', code: 'c' })).toEqual({ code: 'c', state: 's' });
    expect(
      metaReturnOf({ state: 's', error: 'access_denied', error_reason: 'user_denied' }),
    ).toEqual({
      state: 's',
      error: 'access_denied',
      error_reason: 'user_denied',
    });
    expect(metaReturnOf({ state: 's' })).toBeNull();
    expect(metaReturnOf({ code: 'c' })).toBeNull();
  });
});
