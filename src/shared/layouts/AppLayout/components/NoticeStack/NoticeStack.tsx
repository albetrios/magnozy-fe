import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { EmailVerificationBanner } from '@/shared/components/EmailVerificationBanner/index.ts';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import { PlanAccessNotice } from '@/shared/layouts/AppLayout/components/PlanAccessNotice/index.ts';

/**
 * The section bar's bottom-centre notices: the email verification notice and
 * the organization's plan notice (grace / read-only). 72px up on desktop and
 * tablet; on a phone 14px above the tab bar, each pill publishing its height
 * (`data-slot="notice-pill"`) so a floating action rises above it.
 */
export function NoticeStack() {
  const { t } = useTranslation(ERRORS_NS);
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-[calc(var(--floating-bottom-offset,0rem)+0.875rem+env(safe-area-inset-bottom))] z-40 flex flex-col items-center gap-2 md:bottom-18">
      <SectionErrorBoundary
        title={t(ERRORS_KEYS.widget.emailBanner)}
        testId="email-banner-error"
        variant="inline"
      >
        <EmailVerificationBanner />
      </SectionErrorBoundary>
      <PlanAccessNotice />
    </div>
  );
}
