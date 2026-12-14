import { useTranslation } from 'react-i18next';

import type {
  BillingCycle,
  BillingPaymentMethod,
  BillingPlan,
  BillingSubscription,
} from '@/shared/api/billing-contracts.ts';
import {
  BillingSummary,
  BillingSummaryRow as SummaryRow,
} from '@/shared/components/SettingsModal/account/billing/BillingBits.tsx';
import { cardName } from '@/shared/components/SettingsModal/account/billing/card-name.ts';
import { SettingsConfirm } from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { Skeleton } from '@/shared/components/ui/skeleton.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { AlertCircle, TriangleAlert } from '@/shared/icons/index.ts';

import { BILLING_PLAN_KEYS, BILLING_PLAN_NS } from './billing-plan.constants.ts';
import type { PlanChangePreview } from './plan-change-preview.ts';
import { seatsOverLimit, wholeAmountOptions } from './plan-comparison.ts';
import { type PlanMoveKind, planOptions, planSticker } from './plan-rows.ts';
import { usePlanChangePreview } from './usePlanChangePreview.ts';

const B = SETTINGS_KEYS.panels.billing.page;

/** A plan move the confirm is open for. */
export interface PlanMove {
  move: PlanMoveKind;
  planId: string;
  cycle: BillingCycle;
}

/** The members a smaller plan cannot seat, said before they are suspended. */
function SeatWarning({
  subscription,
  target,
}: {
  subscription: BillingSubscription | null;
  target: BillingPlan;
}) {
  const { t } = useTranslation(BILLING_PLAN_NS);
  const { formatNumber } = useLocaleFormat();
  const seatsUsed = subscription?.seatsUsed ?? null;
  if (seatsUsed === null) return null;
  const excess = seatsOverLimit({
    seatsUsed,
    seatLimit: target.seatLimit,
  });
  if (excess === 0) return null;
  return (
    <p
      role="note"
      className="bg-tone-butter text-tone-butter-foreground mt-3 flex items-start gap-2 rounded-lg p-3 text-xs leading-[1.45]"
      data-testid="plan-change-seat-warning"
    >
      <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
      <span>
        {t(BILLING_PLAN_KEYS.confirm.seatWarning, {
          used: formatNumber(seatsUsed),
          name: target.name,
          seats: formatNumber(target.seatLimit ?? 0),
          excess: formatNumber(excess),
        })}
      </span>
    </p>
  );
}

/** Adds one billing period to a day, for "Renews on" of a plan that starts today. */
function addPeriod(from: Date, cycle: BillingCycle): string {
  const next = new Date(from);
  if (cycle === 'yearly') next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next.toISOString();
}

/** The confirm's title, primary and body for a move (md:settings-billing.md "Copy"). */
function confirmCopy({
  t,
  move,
  yearly,
  planName,
  price,
  today,
}: {
  t: (key: string, values?: Record<string, unknown>) => string;
  move: PlanMoveKind;
  yearly: boolean;
  planName: string;
  price: string;
  /** What is paid today; `null` when the provider prorates it on the next invoice. */
  today: string | null;
}): { title: string; primary: string; body: string } {
  let title: string;
  if (move === 'cycle')
    title = t(yearly ? B.dlgCycleYearlyTitle : B.dlgCycleMonthlyTitle);
  else {
    title = t(move === 'upgrade' ? B.dlgUpgradeTitle : B.dlgSwitchTitle, {
      plan: planName,
    });
  }
  const primary = t(
    { upgrade: B.dlgUpgrade, switch: B.dlgChoose, cycle: B.dlgSwitchBilling }[move],
  );
  let body: string;
  if (today === null) {
    body = t(yearly ? B.dlgBodyProratedYear : B.dlgBodyProratedMonth, { price });
  } else body = t(yearly ? B.dlgBodyYear : B.dlgBodyMonth, { today, price });
  return { title, primary, body };
}

/** The "Due today" value: the amount, "On your next invoice", or a placeholder while it loads. */
function DueToday({
  preview,
  refused,
  money,
}: {
  preview: PlanChangePreview | null;
  refused: boolean;
  money: (cents: number) => string;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  if (refused) return <>—</>;
  if (preview === null) {
    return (
      <Skeleton
        aria-label={t(B.dueLoading)}
        role="status"
        className="inline-block h-4 w-16 align-middle"
        data-testid="plan-change-due-loading"
      />
    );
  }
  return (
    <>
      {preview.dueTodayCents === null ? t(B.dueProrated) : money(preview.dueTodayCents)}
    </>
  );
}

/** The danger line above the buttons: the move was refused, or the last try did not go through. */
function FailedLine({ failed, refused }: { failed: boolean; refused: boolean }) {
  const { t } = useTranslation(SETTINGS_NS);
  if (!failed && !refused) return null;
  return (
    <p
      role="alert"
      className="text-destructive mt-3 flex items-center gap-2 text-[0.84375rem] font-semibold"
      data-testid="plan-change-failed"
    >
      <AlertCircle aria-hidden className="size-4 shrink-0" />
      {t(refused ? B.changeRefused : B.paymentFailed)}
    </p>
  );
}

/** Props of {@link BillingPlanChangeConfirm}. */
export interface BillingPlanChangeConfirmProps {
  /** The move being confirmed; `null` closes the confirm. */
  move: PlanMove | null;
  /** Plans cheapest first (the sticker follows the rank). */
  sorted: readonly BillingPlan[];
  subscription: BillingSubscription | null;
  /** The default card, when the workspace has one. */
  defaultCard: BillingPaymentMethod | null;
  /** The last try failed: said above the buttons, the card stays open. */
  failed: boolean;
  /** Runs the move; rejects (or resolves false) when it did not go through. */
  onConfirm: () => Promise<boolean>;
  onDismiss: () => void;
}

/**
 * The plan confirm (md:settings-billing.md "Popups"): the plan's sticker, "Upgrade to Creator?",
 * what is paid today and after, then the summary box — New price, Due today (meepzo-be's change
 * preview for a live subscription), Charged to, Renews on — and "Not now" / the green primary.
 * Centred card on a desktop, a sheet on a phone; it cannot be dismissed while the move runs.
 */
export function BillingPlanChangeConfirm({
  move,
  sorted,
  subscription,
  defaultCard,
  failed,
  onConfirm,
  onDismiss,
}: BillingPlanChangeConfirmProps) {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatCurrency, formatDate } = useLocaleFormat();
  const rank = move ? sorted.findIndex((plan) => plan.id === move.planId) : -1;
  const target = rank >= 0 ? sorted[rank] : undefined;
  const option = target
    ? planOptions(target).find((candidate) => candidate.cycle === move?.cycle)
    : undefined;
  const previewState = usePlanChangePreview({ subscription, option: option ?? null });
  if (!move || !target || !option) return null;

  const money = (cents: number) =>
    formatCurrency(cents, target.currency, wholeAmountOptions(cents));
  const yearly = option.cycle === 'yearly';
  const price = money(option.periodCents);
  const preview = previewState.status === 'ready' ? previewState.preview : null;
  const refused = previewState.status === 'refused';
  const sticker = planSticker(rank);

  const { title, primary, body } = confirmCopy({
    t,
    move: move.move,
    yearly,
    planName: target.name,
    price,
    today: preview?.dueTodayCents == null ? null : money(preview.dueTodayCents),
  });
  const renewsOn = subscription
    ? subscription.currentPeriodEnd
    : addPeriod(new Date(), option.cycle);
  const day: Intl.DateTimeFormatOptions = yearly
    ? { day: 'numeric', month: 'short', year: 'numeric' }
    : { day: 'numeric', month: 'short' };

  return (
    <SettingsConfirm
      open
      rowOnPhone
      onOpenChange={(open) => {
        if (!open) onDismiss();
      }}
      icon={sticker.icon}
      tone={sticker.tone}
      title={title}
      body={body}
      secondaryLabel={t(B.dlgNotNow)}
      primaryLabel={primary}
      primaryEnabled={!refused}
      success
      onPrimary={async () => {
        const done = await onConfirm();
        // The card stays open on a failure, so the danger line can say why.
        if (!done) throw new Error('plan-change-failed');
      }}
      testId="plan-change-confirm"
    >
      <BillingSummary testId="plan-change-summary">
        <SummaryRow label={t(B.rowNewPrice)}>
          {t(yearly ? B.priceYear : B.priceMonth, { price })}
        </SummaryRow>
        {/* "Credit for unused time" is deferred: meepzo-be's preview does not send one. */}
        <SummaryRow label={t(B.rowDueToday)}>
          <DueToday preview={preview} refused={refused} money={money} />
        </SummaryRow>
        <SummaryRow label={t(B.rowChargedTo)}>
          <span dir="auto">
            {defaultCard ? cardName(defaultCard, t) : t(B.chargedNoCard)}
          </span>
        </SummaryRow>
        <SummaryRow label={t(B.rowRenewsOn)}>{formatDate(renewsOn, day)}</SummaryRow>
      </BillingSummary>
      <SeatWarning subscription={subscription} target={target} />
      <FailedLine failed={failed} refused={refused} />
    </SettingsConfirm>
  );
}
