import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSettingsEntitlements } from '@/shared/components/SettingsModal/hooks/useSettingsEntitlements/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Send } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { retryPastDuePayment } from './retry-payment-api.ts';

const B = SETTINGS_KEYS.panels.billing.page;

/**
 * The DMs hero (H:2820–2826, md:settings-billing.md:21–30): this month's DMs in a big
 * number on the ink band, the plan and the day the count starts again. From
 * `GET /billing/entitlements` (`limits.direct_messages`); no cap is shown — plans have none.
 */
export function BillingDmsHero() {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatNumber, formatDate } = useLocaleFormat();
  const { data } = useSettingsEntitlements();
  const dms = data?.limits?.direct_messages;
  const plan = data?.plan?.name ?? '';
  if (!data) return null;
  return (
    <section
      className="bg-foreground text-background relative overflow-hidden rounded-xl px-6 py-5 max-md:px-4"
      data-testid="billing-dms-hero"
    >
      <span
        aria-hidden="true"
        className="bg-tone-butter text-tone-butter-foreground absolute end-5 top-5 inline-flex size-11 rotate-6 items-center justify-center rounded-lg max-md:hidden"
      >
        <Send className="size-5" />
      </span>
      <p className="text-background/70 font-mono text-[0.6875rem] tracking-[0.08em] uppercase">
        {t(B.dmsLabel)}
      </p>
      <p className="font-heading mt-1 text-[2.75rem] leading-none font-extrabold tracking-[-0.03em] tabular-nums">
        {formatNumber(dms?.used ?? 0)}
      </p>
      <p className="text-background/70 mt-2 text-[0.875rem]">
        {dms?.resets_on
          ? t(B.dmsSub, {
              plan,
              date: formatDate(dms.resets_on, { dateStyle: 'medium' }),
            })
          : t(B.dmsSubNoDate, { plan })}
      </p>
      <p className="text-background/55 mt-1 text-[0.75rem]">{t(B.unlimited)}</p>
    </section>
  );
}

/** "Retry payment" beside a past-due notice — a fixture until the route exists (D32). */
export function BillingRetryPayment({ subscriptionId }: { subscriptionId: string }) {
  const { t } = useTranslation(SETTINGS_NS);
  const [busy, setBusy] = useState(false);
  const retry = async () => {
    setBusy(true);
    try {
      await retryPastDuePayment(subscriptionId);
      notify.info(t(B.retrySent));
    } catch (error) {
      notify.error(mapFrontendError(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button
      variant="outline"
      className="min-h-10 rounded-md"
      onClick={() => void retry()}
      isLoading={busy}
      data-testid="billing-retry-payment"
    >
      {busy ? t(B.retrying) : t(B.retry)}
    </Button>
  );
}

/** The phone's sticky upgrade bar (≤767, H:1605–1611): not on the top plan. */
export function BillingUpgradeBar({ onCompare }: { onCompare: () => void }) {
  const { t } = useTranslation(SETTINGS_NS);
  return (
    <div
      className="bg-background/95 sticky bottom-0 z-10 -mx-4 hidden items-center gap-3 border-t px-4 py-3 backdrop-blur-xs max-md:flex"
      data-testid="billing-upgrade-bar"
    >
      <p className="min-w-0 flex-1 text-[0.8125rem] font-semibold">{t(B.upgradeBar)}</p>
      <Button
        className="min-h-11 rounded-md"
        onClick={onCompare}
        data-testid="billing-upgrade-compare"
      >
        {t(B.comparePlans)}
      </Button>
    </div>
  );
}
