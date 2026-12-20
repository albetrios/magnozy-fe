import { type ErrorComponentProps, useRouter } from '@tanstack/react-router';
import { Suspense, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { onceAsync, useRetryableLazy } from '@/lib/lazy-module.ts';
import { PublicThemeToggle } from '@/shared/components/PublicFrame/PublicThemeToggle.tsx';
import { RateLimitNotice } from '@/shared/components/RateLimitNotice/RateLimitNotice.tsx';
import {
  StatusAction,
  StatusHomeAction,
  StatusLayout,
  StatusMood,
} from '@/shared/components/StatusLayout/index.ts';
import { isOrganizationMfaRequired } from '@/shared/errors/HttpError.ts';
import {
  getRateLimitRetryAfterSeconds,
  isRateLimitError,
} from '@/shared/errors/rate-limit.ts';

/**
 * Fetched only when a route meets the 2FA refusal, with its copy: every route's error component
 * lives in the entry chunk, and a screen this rare need not ride on every first paint.
 */
const loadTwoFactorRequiredStatus = onceAsync(() =>
  import('./two-factor-required-screen.ts').then((screen) =>
    screen.loadTwoFactorRequiredScreen(),
  ),
);

/** How long a 429 without a retry delay waits before the route loads again. */
const DEFAULT_WAIT_SECONDS = 5;

/**
 * Route-level error component wired as `errorComponent` on every route in
 * routeTree.tsx. A render/loader crash shows the full-bleed status canvas (launch
 * D4: status pages render over the shell, no top bar or dock) in the error mood
 * (something-went-wrong.md): "Back to automations" (signed out: "Back to
 * sign in"), then Reload, which re-runs the route's loaders and re-renders
 * the island.
 *
 * The thrown message is never shown: the mood's line says what happened in our
 * own words, and the error goes to the error reporter through the router.
 *
 * A 429 (fix-design-ditto R5) is not a crash: the "too many requests" notice counts down the
 * server's retry delay (5 s when it sends none) and the route loads again on its own.
 *
 * Neither is a 403 `mfa_required` (Round 2 #28): the workspace requires two-factor
 * authentication this session has not proved, so the 2FA screen (`TwoFactorRequiredStatus`,
 * fetched on demand) says so and offers the way in — set it up, or sign in again with it —
 * instead of a Reload that asks again. A screen chunk that fails to load is thrown on to the
 * parent route's boundary — the same error mood — whose Reload runs the route again and, with
 * it, this boundary afresh: a new `lazy()` that fetches the screen again (a module-scope one
 * would replay the failure for the page's life, SHELL-3).
 */
export function RouteErrorBoundary({ error, reset }: Readonly<ErrorComponentProps>) {
  const { t } = useTranslation(ERRORS_NS);
  const router = useRouter();
  const { Component: TwoFactorRequiredStatus } = useRetryableLazy(
    loadTwoFactorRequiredStatus,
  );
  const rateLimited = isRateLimitError(error);
  const retry = () => {
    void router.invalidate();
    reset();
  };
  const waitSeconds = rateLimited
    ? (getRateLimitRetryAfterSeconds(error) ?? DEFAULT_WAIT_SECONDS)
    : 0;
  useEffect(() => {
    if (waitSeconds === 0) return;
    const id = window.setTimeout(retry, waitSeconds * 1000);
    return () => window.clearTimeout(id);
    // `retry` is a fresh closure each render; the wait only restarts for a new 429.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error, waitSeconds]);

  if (isOrganizationMfaRequired(error)) {
    return (
      <StatusLayout testId="route-error-layout" controls={<PublicThemeToggle />}>
        <Suspense fallback={null}>
          <TwoFactorRequiredStatus onRetry={retry} />
        </Suspense>
      </StatusLayout>
    );
  }

  return (
    <StatusLayout testId="route-error-layout" controls={<PublicThemeToggle />}>
      <StatusMood
        mood="error"
        testId="route-error-boundary"
        actions={
          <>
            <StatusHomeAction variant="secondary" testId="route-error-home" />
            <StatusAction data-testid="route-error-retry" onClick={retry}>
              {t(ERRORS_KEYS.status.error.reload)}
            </StatusAction>
          </>
        }
      />
      {rateLimited ? (
        <RateLimitNotice error={error} className="mt-6 w-full max-w-[540px]" />
      ) : null}
    </StatusLayout>
  );
}
