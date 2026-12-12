import { type ErrorComponentProps, Link, useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { StatusAction, StatusMood } from '@/shared/components/StatusLayout/index.ts';

/**
 * Route-level error component wired as `errorComponent` on every route in
 * routeTree.tsx. Scopes a render/loader crash to the island that threw it, in
 * place — the shell around it keeps working — as the status layout's error mood
 * (something-went-wrong.md): "Back to automations", then Reload, which
 * re-runs the route's loaders and re-renders the island.
 *
 * The thrown message is never shown: the mood's line says what happened in our
 * own words, and the error goes to the error reporter through the router.
 */
export function RouteErrorBoundary({ reset }: Readonly<ErrorComponentProps>) {
  const { t } = useTranslation(ERRORS_NS);
  const router = useRouter();

  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center px-5 py-16">
      <StatusMood
        mood="error"
        testId="route-error-boundary"
        actions={
          <>
            <StatusAction variant="secondary" asChild>
              <Link to="/">{t(ERRORS_KEYS.status.backToAutomations)}</Link>
            </StatusAction>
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
    </div>
  );
}
