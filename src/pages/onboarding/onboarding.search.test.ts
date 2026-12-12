import { describe, expect, it } from 'vitest';

import { onboardingStageHref, validateOnboardingSearch } from './onboarding.search.ts';

describe('onboarding.search', () => {
  it('keeps the redirect and the connect stage, and drops what is absent', () => {
    expect(
      validateOnboardingSearch({ redirect: '/organization/a/inbox', stage: 'grant' }),
    ).toEqual({
      redirect: '/organization/a/inbox',
      stage: 'grant',
    });
    expect(validateOnboardingSearch({})).toEqual({});
  });

  it('ignores a stage that is not a connect stage', () => {
    expect(validateOnboardingSearch({ stage: 'nope' }).stage).toBeUndefined();
  });

  it('builds the onboarding address at a stage', () => {
    expect(onboardingStageHref('intro', undefined)).toBe('/onboarding');
    expect(onboardingStageHref('grant', '/x')).toBe(
      '/onboarding?stage=grant&redirect=%2Fx',
    );
  });
});
