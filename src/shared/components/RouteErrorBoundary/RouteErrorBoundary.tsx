import { type ErrorComponentProps, useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { PublicThemeToggle } from '@/shared/components/PublicFrame/PublicThemeToggle.tsx';
import {
  StatusAction,
  StatusHomeAction,
  StatusLayout,
  StatusMood,
} from '@/shared/components/StatusLayout/index.ts';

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
 */
export function RouteErrorBoundary({ reset }: Readonly<ErrorComponentProps>) {
  const { t } = useTranslation(ERRORS_NS);
  const router = useRouter();

  return (
    <StatusLayout testId="route-error-layout" controls={<PublicThemeToggle />}>
      <StatusMood
        mood="error"
        testId="route-error-boundary"
        actions={
          <>
            <StatusHomeAction variant="secondary" testId="route-error-home" />
            <StatusAction
              data-testid="route-error-retry"
              onClick={() => {
                void router.invalidate();
                reset();
              }}
            >
              {t(ERRORS_KEYS.status.error.reload)}
            </StatusAction>
          </>
        }
      />
    </StatusLayout>
  );
}
