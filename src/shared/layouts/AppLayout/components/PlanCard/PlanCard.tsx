import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { isFreePlan } from '@/shared/components/SettingsModal/account/BillingPlanComparison/plan-comparison.ts';
import { useSettingsEntitlements } from '@/shared/components/SettingsModal/hooks/useSettingsEntitlements/useSettingsEntitlements.ts';
import { isSettingsModuleEnabled } from '@/shared/components/SettingsModal/settings-modules.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { usePlanAccess } from '@/shared/hooks/usePlanAccess/index.ts';
import {
  useBillingPlans,
  useSubscription,
} from '@/shared/hooks/useSubscription/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';

import { planCardAction } from './plan-card-model.ts';

const keys = LAYOUT_KEYS.app.shell;

const ACTION_KEY = {
  upgrade: keys.planUpgrade,
  manage: keys.planManage,
  updateCard: keys.planUpdateCard,
} as const;

const DOT_TONE = {
  active: 'bg-tone-mint',
  grace: 'bg-tone-butter',
  read_only: 'bg-tone-blush',
} as const;

/**
 * The identity menu's plan card (shell.md › Identity menu 9, H:1833–1839): the night surface,
 * a status dot (mint when the plan is fine, butter in grace, blush once lapsed), "{Plan} plan"
 * (", lapsed" once read-only), a button to Settings › Billing ("Upgrade" on Free, "Manage" on a
 * paid plan, "Update card" in grace or lapsed) for a member who may change the plan, and the line
 * "N DMs sent this month. No plan has a cap." (D76: `GET /billing/entitlements` →
 * `limits.direct_messages.used`) — or the grace / lapsed line. Nothing until the plan is known.
 */
export function PlanCard({ onOpenBilling }: { onOpenBilling: () => void }) {
  const { t } = useTranslation(LAYOUT_NS);
  const { formatDate, formatNumber } = useLocaleFormat();
  const entitlements = useSettingsEntitlements().data;
  const { state, graceEndsAt } = usePlanAccess();
  const subscription = useSubscription();
  const plans = useBillingPlans().data;
  const canChangePlan =
    useCan({ permission: 'subscription:manage', teamOrganizationOnly: true }) &&
    isSettingsModuleEnabled({ scope: 'account', section: 'billing' });
  const plan = entitlements?.plan;
  if (!plan) return null;

  const hasSubscription = subscription.isSuccess ? subscription.data !== null : undefined;
  const current = plans?.find((candidate) => candidate.id === plan.id);
  const action = planCardAction(
    state,
    hasSubscription,
    current ? isFreePlan(current) : undefined,
  );
  const used = entitlements.limits?.direct_messages?.used ?? 0;
  let line: string;
  if (state === 'read_only') line = t(keys.planReadOnly);
  else if (state === 'grace')
    line = t(keys.planGrace, {
      date: graceEndsAt ? formatDate(graceEndsAt, { dateStyle: 'medium' }) : '',
    });
  else line = t(keys.planDmsSent, { count: used, amount: formatNumber(used) });

  return (
    <div
      data-testid="identity-plan-card"
      data-state={state}
      className="bg-night text-night-foreground mx-0.5 mt-1.5 mb-1 rounded-2xl p-3"
    >
      <div className="flex items-center justify-between gap-2.5">
        <span className="font-heading text-title flex min-w-0 items-center gap-1.75 font-bold">
          <span className={cn('size-2 flex-none rounded-full', DOT_TONE[state])} />
          <span className="truncate">
            {t(state === 'read_only' ? keys.planNameLapsed : keys.planName, {
              plan: plan.name,
            })}
          </span>
        </span>
        {canChangePlan ? (
          <Button
            size="sm"
            data-slot="pill"
            data-testid="identity-plan-action"
            role="menuitem"
            tabIndex={-1}
            className="h-8 flex-none rounded-full px-3"
            onClick={onOpenBilling}
          >
            {t(ACTION_KEY[action])}
          </Button>
        ) : null}
      </div>
      <p className="text-night-foreground/75 text-caption mt-2">{line}</p>
    </div>
  );
}
