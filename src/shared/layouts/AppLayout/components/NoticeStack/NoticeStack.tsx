import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { EmailVerificationBanner } from '@/shared/components/EmailVerificationBanner/index.ts';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import { PlanAccessNotice } from '@/shared/layouts/AppLayout/components/PlanAccessNotice/index.ts';
import { SetupNotice } from '@/shared/layouts/AppLayout/components/SetupNotice/index.ts';

/**
 * The shell's bottom-centre notices (launch A §4, H:2956–2975): the
 * organization's plan notice (grace / read-only) first, then "still being set
 * up" (a member, no account yet), then the email confirmation notice — all
 * three night notice cards (`NoticePill`). 22px up on desktop and tablet; on a phone 14px above
 * the dock, each pill publishing its height
 * (`data-slot="notice-pill"`) so a floating action rises above it.
 */
export function NoticeStack() {
  const { t } = useTranslation(ERRORS_NS);
  return (
    <div className="z-shell pointer-events-none fixed inset-x-4 bottom-[calc(var(--floating-bottom-offset,0rem)+0.875rem+env(safe-area-inset-bottom))] flex flex-col items-center gap-2 md:bottom-5.5">
      <PlanAccessNotice index={0} />
      <SetupNotice index={1} />
      <SectionErrorBoundary
        title={t(ERRORS_KEYS.widget.emailBanner)}
        testId="email-banner-error"
        variant="inline"
      >
        <EmailVerificationBanner index={2} />
      </SectionErrorBoundary>
    </div>
  );
}
