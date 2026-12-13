import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { reloadOntoLatestBuild } from '@/core/version/check.ts';
import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { PublicThemeToggle } from '@/shared/components/PublicFrame/PublicThemeToggle.tsx';
import {
  StatusAction,
  StatusHomeAction,
  StatusLayout,
  StatusMood,
} from '@/shared/components/StatusLayout/index.ts';
import { reportError } from '@/shared/errors/errorHandler.ts';

/** Error-like with optional status (e.g. from TanStack Router or Response). */
function hasStatus(e: unknown): e is { status: number; statusText?: string } {
  return (
    typeof e === 'object' &&
    e !== null &&
    'status' in e &&
    typeof (e as { status: unknown }).status === 'number'
  );
}

/**
 * Top-level error boundary for TanStack Router — "Something went wrong"
 * (something-went-wrong.md, D15: no `/error` URL, rendered in place): the
 * full-bleed status layout in the error mood, "Back to automations" and
 * Reload. A thrown 404 shows the not-found mood instead. Reports every non-404
 * error. Lives in the entry chunk, so its theme toggle is the plain two-button
 * one (no menu chunk).
 */
export function ErrorBoundary({ error }: { error?: unknown }) {
  const { t } = useTranslation(ERRORS_NS);
  const missing = error != null && hasStatus(error) && error.status === 404;

  useEffect(() => {
    if (error != null && !missing) reportError(error);
  }, [error, missing]);

  if (missing) {
    return (
      <StatusLayout testId="route-error-boundary" controls={<PublicThemeToggle />}>
        <StatusMood mood="notFound" actions={<StatusHomeAction testId="error-home" />} />
      </StatusLayout>
    );
  }

  return (
    <StatusLayout testId="route-error-boundary" controls={<PublicThemeToggle />}>
      <StatusMood
        mood="error"
        actions={
          <>
            <StatusHomeAction variant="secondary" testId="error-home" />
            {/* SW-aware reload — a raw location.reload() under an old controlling
                worker re-serves the exact stale shell/chunks that just crashed. */}
            <StatusAction onClick={reloadOntoLatestBuild} data-testid="error-reload">
              {t(ERRORS_KEYS.status.error.reload)}
            </StatusAction>
          </>
        }
      />
    </StatusLayout>
  );
}
