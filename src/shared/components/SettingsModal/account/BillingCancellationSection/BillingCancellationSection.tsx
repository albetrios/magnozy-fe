import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { BillingSubscription } from '@/shared/api/billing-contracts.ts';
import {
  BillingSummary,
  BillingSummaryRow,
} from '@/shared/components/SettingsModal/account/billing/BillingBits.tsx';
import {
  SettingsConfirm,
  SettingsPageSection,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import {
  useCancelSubscription,
  useResumeSubscription,
} from '@/shared/hooks/useSubscription/index.ts';

const K = SETTINGS_KEYS.panels.billing.cancellation;

/** The day a paid plan ends, as the design writes it: "20 Dec". */
function useEndDay(subscription: BillingSubscription) {
  const { formatDate } = useLocaleFormat();
  return formatDate(subscription.currentPeriodEnd, { day: 'numeric', month: 'short' });
}

/** Props of {@link BillingCancelConfirm}. */
export interface BillingCancelConfirmProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subscription: BillingSubscription;
  planName: string;
}

/**
 * "Cancel subscription?" (md:settings-billing.md "Popups"): the danger sticker, what is kept and
 * until when, the summary box (Keeps working until · After that) and "Keep subscription" /
 * "Confirm cancellation". Opened from the Cancellation row and from Free's price in the plans.
 * It stays open, and cannot be dismissed, while the cancel runs.
 */
export function BillingCancelConfirm({
  open,
  onOpenChange,
  subscription,
  planName,
}: BillingCancelConfirmProps) {
  const { t } = useTranslation(SETTINGS_NS);
  const cancelSubscription = useCancelSubscription();
  const date = useEndDay(subscription);
  return (
    <SettingsConfirm
      open={open}
      onOpenChange={onOpenChange}
      danger
      title={t(K.confirmTitle)}
      body={t(K.confirmBody, { plan: planName, date })}
      secondaryLabel={t(K.keep)}
      primaryLabel={t(K.confirm)}
      onPrimary={async () => {
        await cancelSubscription.mutateAsync(subscription.id);
        onOpenChange(false);
      }}
      testId="billing-cancel-dialog"
    >
      <BillingSummary testId="billing-cancel-summary">
        <BillingSummaryRow label={t(K.rowUntil)}>{date}</BillingSummaryRow>
        <BillingSummaryRow label={t(K.rowAfter)}>{t(K.rowAfterValue)}</BillingSummaryRow>
      </BillingSummary>
    </SettingsConfirm>
  );
}

interface BillingCancellationSectionProps {
  subscription: BillingSubscription;
  planName: string;
  canManage: boolean;
}

/**
 * Cancellation (paid plans only): "Cancel any time. You keep Creator until 20 Dec." with
 * "Cancel at period end"; once set to end it reads "Cancelled. You keep …, then move to Free."
 * and the button becomes "Keep subscription" (the resume route).
 */
export function BillingCancellationSection({
  subscription,
  planName,
  canManage,
}: BillingCancellationSectionProps) {
  const { t } = useTranslation(SETTINGS_NS);
  const resume = useResumeSubscription();
  const date = useEndDay(subscription);
  // Controlled, because the confirm has to outlive the click that fired it.
  const [confirmOpen, setConfirmOpen] = useState(false);
  const ending = subscription.cancelAtPeriodEnd;

  return (
    <SettingsPageSection title={t(K.title)} data-testid="billing-cancellation-card">
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-3">
        <p className="text-muted-foreground min-w-0 flex-[1_1_16rem] text-[0.875rem]">
          {t(ending ? K.lineDone : K.line, { plan: planName, date })}
        </p>
        {canManage && ending ? (
          <Button
            className="min-h-11 rounded-lg max-md:w-full"
            isLoading={resume.isPending}
            onClick={() => resume.mutate(subscription.id)}
            data-testid="billing-resubscribe"
          >
            {t(K.keep)}
          </Button>
        ) : null}
        {canManage && !ending ? (
          <Button
            variant="outline"
            className="border-destructive-border text-destructive hover:bg-destructive-tint min-h-11 rounded-lg max-md:w-full"
            disabled={subscription.status === 'incomplete'}
            onClick={() => setConfirmOpen(true)}
            data-testid="billing-cancel"
          >
            {t(K.cancelAction)}
          </Button>
        ) : null}
      </div>
      <BillingCancelConfirm
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        subscription={subscription}
        planName={planName}
      />
    </SettingsPageSection>
  );
}
