import {
  type ConnectFlowSearch,
  validateConnectFlowSearch,
} from '@/shared/channel-connect/connect-stage.ts';

/**
 * URL search-param schema for /onboarding (consumed by routeTree's `validateSearch`).
 *
 * - `redirect` — the deep link a not-yet-onboarded user originally requested (attached by
 *   the workspace guards); "Skip for now" on the last step returns them there. Validated
 *   against `isSafeRedirectPath` at consume time, mirroring /login.
 * - The inline connect's stage and Meta's return (`stage`, `code`, `state`, `error`, …):
 *   `/callback/meta` hands Meta's answer back to `/onboarding?stage=grant` (D7, L18).
 */
export interface OnboardingSearch extends ConnectFlowSearch {
  redirect?: string;
}

/** Parse `/onboarding` search params into a typed {@link OnboardingSearch}. */
export function validateOnboardingSearch(
  search: Record<string, unknown>,
): OnboardingSearch {
  const flow = validateConnectFlowSearch(search);
  const redirect = typeof search.redirect === 'string' ? search.redirect : undefined;
  // Leave out what is absent, so the URL keeps no empty keys.
  return Object.fromEntries(
    Object.entries({ ...flow, redirect }).filter(([, value]) => value !== undefined),
  ) as OnboardingSearch;
}

/** Pure: the onboarding address at a connect stage (Meta's `code` / `state` dropped once used). */
export function onboardingStageHref(
  stage: ConnectFlowSearch['stage'],
  redirect: string | undefined,
): string {
  const params = new URLSearchParams();
  if (stage && stage !== 'intro') params.set('stage', stage);
  if (redirect) params.set('redirect', redirect);
  const query = params.toString();
  return query ? `/onboarding?${query}` : '/onboarding';
}
