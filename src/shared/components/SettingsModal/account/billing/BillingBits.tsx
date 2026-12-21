import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { addCivilMonths, localDateOf } from '@/shared/api/app/app-time.ts';
import { billingQueryKeys } from '@/shared/api/billing-query-keys.ts';
import { useSettingsEntitlements } from '@/shared/components/SettingsModal/hooks/useSettingsEntitlements/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Crown } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { type PaymentRetry, retryPastDuePayment } from './retry-payment-api.ts';

const B = SETTINGS_KEYS.panels.billing.page;

/**
 * The day the DMs count started, as a calendar day: `starts_on` when magnozy-be sends it (the
 * count's real start — a trial's first day, a billing period anchored on the 29th–31st), else a
 * month before `resets_on`, the 31st held to a shorter month's last day. Both are `YYYY-MM-DD`;
 * the result is a local-midnight `Date` for `formatDate(…, { civilDay: true })`, so every
 * viewer reads the same day whatever their time zone (#23: an instant read "30 Nov" west of UTC).
 */
function countStartDay(dms: { resets_on: string; starts_on?: string }): Date {
  return localDateOf(dms.starts_on ?? addCivilMonths(dms.resets_on, -1));
}

/**
 * The DMs hero (H:2820–2826, md:settings-billing.md "DMs sent hero"): this month's DMs in a big
 * number on the ink band, and beside it since when they count and that no plan caps them. From
 * `GET /billing/entitlements` (`limits.direct_messages`).
 */
export function BillingDmsHero() {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatNumber, formatDate } = useLocaleFormat();
  const { data } = useSettingsEntitlements();
  const dms = data?.limits?.direct_messages;
  if (!data) return null;
  return (
    <section
      className="bg-foreground to-tone-lavender-dot/45 text-background relative flex flex-wrap items-center gap-x-8 gap-y-2 overflow-hidden rounded-xl bg-linear-to-r from-transparent from-35% px-7 py-5 max-md:rounded-xl max-md:bg-linear-to-br max-md:px-4 max-md:py-4"
      data-testid="billing-dms-hero"
    >
      <div>
        <p className="text-background/70 font-mono text-[0.65625rem] tracking-[0.08em] uppercase">
          {t(B.dmsLabel)}
        </p>
        <p className="font-heading mt-1 text-[clamp(2.125rem,4.6vw,3.25rem)] leading-none font-extrabold tracking-[-0.03em] tabular-nums max-md:text-[2.5rem]">
          {formatNumber(dms?.used ?? 0)}
        </p>
      </div>
      <p className="text-background/80 min-w-0 flex-[1_1_21.25rem] text-[0.875rem] leading-[1.55]">
        {dms?.resets_on
          ? t(B.heroSub, {
              date: formatDate(
                countStartDay(dms),
                { day: 'numeric', month: 'short' },
                { civilDay: true },
              ),
            })
          : t(B.unlimited)}
      </p>
    </section>
  );
}

/** Opens Stripe's hosted invoice page in a new tab — or here when the tab is blocked. */
function openNextAction(url: string) {
  const opened = globalThis.open(url, '_blank');
  if (opened) opened.opener = null;
  else globalThis.location.assign(url);
}

/**
 * "Retry payment" beside a past-due notice (B7): charges the open invoice again and says how
 * it went — paid, refused (the server's reason), or the card's 3-D Secure page to confirm on.
 */
export function BillingRetryPayment({ subscriptionId }: { subscriptionId: string }) {
  const { t } = useTranslation(SETTINGS_NS);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const report = (result: PaymentRetry) => {
    if (result.status === 'paid') {
      notify.success(t(B.retryPaid));
    } else if (result.status === 'failed') {
      notify.error(result.failureMessage ?? t(B.retryFailed));
    } else {
      notify.info(t(B.retryConfirm));
      if (result.nextActionUrl) openNextAction(result.nextActionUrl);
    }
  };
  const retry = async () => {
    setBusy(true);
    try {
      report(await retryPastDuePayment(subscriptionId));
      // The status moves when Stripe's event lands (seconds): re-read the subscription.
      void queryClient.invalidateQueries({ queryKey: billingQueryKeys.all });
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

/**
 * The phone's sticky upgrade bar (≤767, md:settings-billing.md "Upgrade bar"): the next plan up,
 * its monthly price and "Upgrade", which opens that plan's confirm. Not on the top plan.
 */
export function BillingUpgradeBar({
  planName,
  price,
  onUpgrade,
  disabled = false,
}: {
  planName: string;
  price: string;
  onUpgrade: () => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  return (
    <div
      data-slot="card"
      className="bg-card sticky bottom-0 z-4 -mx-4 hidden items-center gap-3 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-(--elevation-sheet) max-md:flex"
      data-testid="billing-upgrade-bar"
    >
      <div className="min-w-0 flex-1">
        <p dir="auto" className="truncate text-[0.9375rem] font-bold">
          {t(B.upName, { plan: planName })}
        </p>
        <p className="text-muted-foreground text-[0.8125rem]">
          {t(B.upPrice, { price })}
        </p>
      </div>
      <Button
        className="min-h-12 rounded-xl px-5 text-[0.9375rem] font-bold"
        onClick={onUpgrade}
        disabled={disabled}
        data-testid="billing-upgrade-compare"
      >
        <Crown aria-hidden className="size-4" />
        {t(B.upButton)}
      </Button>
    </div>
  );
}

/**
 * A billing section as the design lays it on the page (md:settings-billing.md "Regions"): a 26px
 * heading and its line, an action at the end (full row under the heading on a phone), then its
 * rows — no card around it, the rows are the cards.
 */
export function BillingSection({
  title,
  sub,
  action,
  children,
  testId,
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
  children: ReactNode;
  testId: string;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} data-testid={testId}>
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <div className="min-w-0 flex-[1_1_16rem]">
          <h2
            id={titleId}
            className="font-heading text-base leading-tight font-extrabold tracking-[-0.02em]"
          >
            {title}
          </h2>
          {sub ? (
            <p className="text-muted-foreground mt-0.75 text-[0.84375rem]">{sub}</p>
          ) : null}
        </div>
        {action ? (
          <div className="max-md:w-full max-md:[&>*]:w-full">{action}</div>
        ) : null}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** The dashed empty box of a billing section: a lilac tile, a line and its sub-line. */
export function BillingEmpty({
  icon,
  title,
  sub,
  testId,
}: {
  icon?: ReactNode;
  title: string;
  sub?: string;
  testId: string;
}) {
  return (
    <div
      className="text-muted-foreground flex items-center gap-3.5 rounded-xl border-[1.5px] border-dashed p-5"
      data-testid={testId}
    >
      {icon ? (
        <span
          aria-hidden="true"
          className="bg-tone-lavender text-tone-lavender-foreground inline-flex size-12.5 shrink-0 -rotate-5 items-center justify-center rounded-xl [&>svg]:size-5"
        >
          {icon}
        </span>
      ) : null}
      <div className="min-w-0">
        <p className="text-foreground text-[0.9375rem] font-bold">{title}</p>
        {sub ? <p className="text-[0.84375rem]">{sub}</p> : null}
      </div>
    </div>
  );
}

/** The summary box under a billing confirm's body (md:settings-billing.md "Summary box"). */
export function BillingSummary({
  children,
  testId,
}: {
  children: ReactNode;
  testId: string;
}) {
  return (
    <dl className="divide-y rounded-xl border" data-testid={testId}>
      {children}
    </dl>
  );
}

/** One line of the summary box: muted key, bold value at the end. */
export function BillingSummaryRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-3.5 py-3">
      <dt className="text-muted-foreground text-[0.84375rem]">{label}</dt>
      <dd className="text-end text-[0.84375rem] font-bold tabular-nums">{children}</dd>
    </div>
  );
}
