import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';

import { StatusAction } from './StatusLayout.tsx';

/**
 * "Back to automations" — the way home from every mood. Signed in it goes to
 * `/`, whose resolver lands on
 * the member's home; signed out it is "Back to sign in" → `/login` (each md's
 * States row, "Signed out").
 */
export function StatusHomeAction({
  variant = 'primary',
  testId,
}: {
  variant?: 'primary' | 'secondary';
  testId?: string;
}) {
  const { t } = useTranslation(ERRORS_NS);
  const signedIn = useAuthStore((s) => s.isAuthenticated);
  if (!signedIn) {
    return (
      <StatusAction variant={variant} asChild data-testid={testId}>
        <Link to="/login">{t(ERRORS_KEYS.status.backToSignIn)}</Link>
      </StatusAction>
    );
  }
  return (
    <StatusAction variant={variant} asChild data-testid={testId}>
      <Link to="/">{t(ERRORS_KEYS.status.backToAutomations)}</Link>
    </StatusAction>
  );
}
