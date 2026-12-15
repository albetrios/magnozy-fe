import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  readStripeBillingReturnParams,
  stripeReturnCleanupNavigation,
} from '@/lib/billing/stripe-return.ts';
import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import i18n from '@/lib/i18n/i18n.ts';
import * as billingApi from '@/shared/api/billing-api.ts';
import type { BillingPlan, BillingSubscription } from '@/shared/api/billing-contracts.ts';
import { billingQueryKeys } from '@/shared/api/billing-query-keys.ts';
import { isStripeEnabled } from '@/shared/billing/stripe-config.ts';
import { QueryBoundary } from '@/shared/components/QueryBoundary/index.ts';
import { SettingsCard } from '@/shared/components/SettingsCard/index.ts';
import {
  BillingDmsHero,
  BillingRetryPayment,
  BillingUpgradeBar,
} from '@/shared/components/SettingsModal/account/billing/BillingBits.tsx';
import {
  BillingCancelConfirm,
  BillingCancellationSection,
} from '@/shared/components/SettingsModal/account/BillingCancellationSection/index.ts';
import { BillingInvoicesTable } from '@/shared/components/SettingsModal/account/BillingInvoicesTable/index.ts';
import { BillingPaymentMethods } from '@/shared/components/SettingsModal/account/BillingPaymentMethods/index.ts';
import {
  BillingPlanChangeConfirm,
  BillingPlanRows,
  BillingSubscriptionNotice,
  currentPlanOf,
  isFreePlan,
  nextPlanUp,
  type PlanMove,
  type PlanOption,
  planOptions,
  planPick,
  sortPlansForComparison,
  subscriptionNoticeKind,
  wholeAmountOptions,
} from '@/shared/components/SettingsModal/account/BillingPlanComparison/index.ts';
import { SettingsPageBody } from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { StripePaymentForm } from '@/shared/components/StripePaymentForm/index.ts';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import { useBillingPaymentMethods } from '@/shared/hooks/useBillingPaymentMethods/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import {
  useBillingPlans,
  useResumeSubscription,
  useSelectBillingPlan,
  useSubscription,
} from '@/shared/hooks/useSubscription/index.ts';
import { notify } from '@/shared/notify/index.ts';

const BILLING_KEYS = SETTINGS_KEYS.panels.billing;

/**
 * The plan change SUCCEEDED and the payment step did not. Silence here leaves an
 * `incomplete` subscription with no form and no message - the user has no way to
 * know money never moved (SET-13).
 */
function notifyPaymentSetupFailed() {
  notify.error(
    i18n.t(ERRORS_KEYS.frontend.hooks.subscription.paymentSetupFailed, {
      ns: ERRORS_NS,
    }),
    { id: 'billing-payment-setup' },
  );
}

/**
 * The payment step for an `incomplete` subscription. Returns null — after
 * telling the user — when it cannot be started, so no caller can leave the
 * failure silent.
 */
async function loadPaymentSetup(subscriptionId: string): Promise<string | null> {
  try {
    const setup = await billingApi.getSubscriptionPaymentSetup(subscriptionId);
    if (setup.clientSecret) return setup.clientSecret;
  } catch {
    // Same outcome as a missing secret: no form to complete.
  }
  notifyPaymentSetupFailed();
  return null;
}

interface BillingContentProps {
  sub: BillingSubscription | null;
  plans: BillingPlan[];
}

function BillingContent({ sub: subProp, plans }: BillingContentProps) {
  // A query that never ran hands `undefined` through; the panel reads both as "none".
  const sub = subProp ?? null;
  const { t } = useTranslation(SETTINGS_NS);
  const { formatCurrency } = useLocaleFormat();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const canManage = useCan({
    permission: 'subscription:manage',
    teamOrganizationOnly: true,
  });
  const selectPlan = useSelectBillingPlan();
  const resume = useResumeSubscription();
  const [paymentClientSecret, setPaymentClientSecret] = useState<string | null>(null);
  /**
   * The option the user actually pressed while its move runs. `selectPlan.isPending` is one
   * flag for every price, so none of them showed which one was waiting (SET-13).
   */
  const [pendingOption, setPendingOption] = useState<PlanOption | null>(null);
  /** The plan confirm (null: closed), whether its last try failed, and the cancel confirm. */
  const [move, setMove] = useState<PlanMove | null>(null);
  const [moveFailed, setMoveFailed] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const sorted = useMemo(() => sortPlansForComparison(plans), [plans]);
  const current = currentPlanOf({ sorted, subscriptionPlanId: sub?.planId ?? null });
  const onPaidPlan = sub !== null && current !== null && !isFreePlan(current);
  const next = nextPlanUp({ sorted, current });

  const stripeEnabled = isStripeEnabled();
  const methods = useBillingPaymentMethods(stripeEnabled && canManage);
  const defaultCard =
    methods.data?.find((method) => method.isDefault) ?? methods.data?.[0] ?? null;
  const noticeKind = subscriptionNoticeKind(sub);

  async function refreshBilling() {
    await queryClient.invalidateQueries({ queryKey: billingQueryKeys.all });
  }

  /**
   * Clear Stripe's return params through the router (not a raw `replaceState`), so
   * its cached location stays in sync and a later navigation cannot bring them back
   * — and KEEP the settings hash while doing it (see `stripeReturnCleanupNavigation`).
   */
  function stripStripeReturnParams() {
    void navigate(stripeReturnCleanupNavigation());
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: one-time Stripe redirect-return read on mount; navigate is a stable router handle and refreshBilling only wraps queryClient
  useEffect(() => {
    const { paymentIntentClientSecret, redirectStatus } = readStripeBillingReturnParams();
    if (redirectStatus === 'succeeded') {
      stripStripeReturnParams();
      void refreshBilling();
      return;
    }
    if (paymentIntentClientSecret) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from Stripe redirect params
      setPaymentClientSecret(paymentIntentClientSecret);
    }
    // navigate is a stable router handle; this is a one-time redirect-return read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (
      sub?.status !== 'incomplete' ||
      !stripeEnabled ||
      !canManage ||
      paymentClientSecret
    ) {
      return;
    }
    // Was a silent catch: an incomplete subscription with no form, no message.
    void loadPaymentSetup(sub.id).then((clientSecret) => {
      if (clientSecret) setPaymentClientSecret(clientSecret);
    });
  }, [sub, stripeEnabled, canManage, paymentClientSecret]);

  /**
   * Never rejects; resolves whether the plan change went through. A rejection from the
   * confirm's button would be an unhandled promise and nothing else.
   */
  async function runMove(target: PlanMove): Promise<boolean> {
    // A second move cannot start while the first is still running; the ref-based guard in
    // `useAppMutation` would silently join it to the first.
    if (pendingOption !== null) return false;
    const option = { planId: target.planId, cycle: target.cycle } as PlanOption;
    setPendingOption(option);
    try {
      const updated = await selectPlan.mutateAsync({
        planId: target.planId,
        billingCycle: target.cycle,
        planName: plans.find((plan) => plan.id === target.planId)?.name,
      });
      if (updated.status === 'incomplete' && stripeEnabled) {
        // The plan change itself went through — a payment step that will not start is a
        // separate failure, and needs to say so.
        const clientSecret = await loadPaymentSetup(updated.id);
        if (clientSecret) setPaymentClientSecret(clientSecret);
      }
      return true;
    } catch {
      // `useAppMutation` already toasted the mapped error; the confirm says it too.
      return false;
    } finally {
      setPendingOption(null);
    }
  }

  /** A price was pressed: nothing, keep a plan set to end, the cancel confirm, or the plan confirm. */
  function pick(plan: BillingPlan, option: PlanOption) {
    const outcome = planPick({ plan, option, current, subscription: sub });
    if (outcome.kind === 'keep' && sub) resume.mutate(sub.id);
    else if (outcome.kind === 'cancel') setCancelOpen(true);
    else if (outcome.kind === 'confirm') {
      setMoveFailed(false);
      setMove({ move: outcome.move, planId: outcome.planId, cycle: outcome.cycle });
    }
  }

  const nextMonthly = next ? planOptions(next)[0] : undefined;

  return (
    <SettingsPageBody>
      <BillingDmsHero />
      {noticeKind === 'trial' ||
      noticeKind === 'pastDue' ||
      noticeKind === 'incomplete' ? (
        <BillingSubscriptionNotice
          subscription={sub}
          planName={current?.name ?? ''}
          canManage={canManage}
        />
      ) : null}
      {sub?.status === 'past_due' && canManage ? (
        <div className="flex justify-end">
          <BillingRetryPayment subscriptionId={sub.id} />
        </div>
      ) : null}

      {paymentClientSecret ? (
        <SettingsCard
          data-testid="billing-payment-card"
          title={t(BILLING_KEYS.completePaymentTitle)}
          description={t(BILLING_KEYS.completePaymentDescription)}
        >
          {/* Stripe Elements is third-party and mounts an iframe: a throw in
                there must cost the payment card, not the billing panel. */}
          <SectionErrorBoundary
            title={i18n.t(ERRORS_KEYS.widget.payment, { ns: ERRORS_NS })}
            testId="billing-payment-form-error"
          >
            <StripePaymentForm
              clientSecret={paymentClientSecret}
              intent="payment"
              onCancel={() => setPaymentClientSecret(null)}
              onComplete={() => {
                setPaymentClientSecret(null);
                stripStripeReturnParams();
                void refreshBilling();
              }}
            />
          </SectionErrorBoundary>
        </SettingsCard>
      ) : null}

      <div className="mt-6 max-md:mt-2">
        <BillingPlanRows
          sorted={sorted}
          current={current}
          subscription={sub}
          canManage={canManage}
          pending={pendingOption}
          onPick={pick}
        />
      </div>

      <div className="mt-6 max-md:mt-2">
        <BillingPaymentMethods
          enabled={stripeEnabled}
          canManage={canManage}
          paidPlan={
            onPaidPlan && current
              ? { name: current.name, renewsOn: sub.currentPeriodEnd }
              : null
          }
        />
      </div>

      <div className="mt-6 max-md:mt-2">
        <BillingInvoicesTable enabled={stripeEnabled && sub !== null} />
      </div>

      {onPaidPlan && current ? (
        // Ending a subscription is its own failure domain: a throw here must not
        // take the plans and the invoice history with it.
        <SectionErrorBoundary
          title={i18n.t(ERRORS_KEYS.widget.cancellation, { ns: ERRORS_NS })}
          testId="billing-cancellation-error"
        >
          <BillingCancellationSection
            subscription={sub}
            planName={current.name}
            canManage={canManage}
          />
        </SectionErrorBoundary>
      ) : null}

      <BillingPlanChangeConfirm
        move={move}
        sorted={sorted}
        subscription={sub}
        defaultCard={defaultCard}
        failed={moveFailed}
        onConfirm={async () => {
          if (!move) return false;
          const done = await runMove(move);
          if (done) setMove(null);
          else setMoveFailed(true);
          return done;
        }}
        onDismiss={() => setMove(null)}
      />
      {sub && current ? (
        <BillingCancelConfirm
          open={cancelOpen}
          onOpenChange={setCancelOpen}
          subscription={sub}
          planName={current.name}
        />
      ) : null}
      {canManage && next && nextMonthly ? (
        <BillingUpgradeBar
          planName={next.name}
          price={formatCurrency(
            nextMonthly.monthlyCents,
            next.currency,
            wholeAmountOptions(nextMonthly.monthlyCents),
          )}
          disabled={pendingOption !== null}
          onUpgrade={() => pick(next, nextMonthly)}
        />
      ) : null}
    </SettingsPageBody>
  );
}

/**
 * Account billing — current plan, payment methods, invoices, plan changes, cancellation.
 * Plan changes are gated on subscription:manage for team organizations.
 */
export function AccountBillingPanel() {
  const { t } = useTranslation(SETTINGS_NS);
  const subscriptionQuery = useSubscription();
  const plansQuery = useBillingPlans();

  return (
    <section data-testid="settings-account-billing">
      <SettingsSectionHeader section="billing" />
      {/*
        Plans on the OUTSIDE, subscription within — and the subscription boundary
        carries an `idle` fallback.

        Billing is an ACCOUNT section, so a personal workspace reaches it; but
        `subscription:read` is granted to TEAM owners only
        (magnozy-be `ownerPermissionCodesForOrganizationType`). `useSubscription` is
        gated on that permission, so in a personal workspace the query never runs
        and sits at pending + idle forever. With the subscription boundary on the
        outside and no `idle` branch, that rendered NOTHING — the plans list
        included, which needs no permission at all and was fetching fine.

        `null` is the honest value for "no subscription we may read", and it is
        the same value `getActiveSubscription` already returns when the API
        answers 403. `BillingContent` has always handled it.
      */}
      <QueryBoundary query={plansQuery} errorMessage={t(BILLING_KEYS.plansLoadFailed)}>
        {(plans) => {
          const activePlans = plans.filter((plan) => plan.isActive);
          return (
            <QueryBoundary
              query={subscriptionQuery}
              errorMessage={t(BILLING_KEYS.loadFailed)}
              idle={<BillingContent sub={null} plans={activePlans} />}
            >
              {(sub) => <BillingContent sub={sub} plans={activePlans} />}
            </QueryBoundary>
          );
        }}
      </QueryBoundary>
    </section>
  );
}
