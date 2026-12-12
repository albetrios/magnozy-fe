import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { isSettingsModuleEnabled } from '@/shared/components/SettingsModal/settings-modules.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { usePlanAccess } from '@/shared/hooks/usePlanAccess/index.ts';
import { CreditCard, Lock } from '@/shared/icons/index.ts';
import { NoticePill } from '@/shared/layouts/AppLayout/components/NoticePill/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';

const keys = LAYOUT_KEYS.app.planAccess;

/**
 * The organization's plan notice in the shell's notice stack, as a night pill (shell.md › System
 * banner, H:8088–8089): during a `grace` period "Your last payment didn't go through" and the date
 * its records turn read-only; once `read_only`, "Your plan has lapsed" and that nothing can be
 * changed. Both offer "Choose a plan" (Settings › Billing) to a member who may change the plan.
 * Nothing while the plan is `active` — or unknown.
 */
export function PlanAccessNotice({ index = 0 }: { index?: number }) {
  const { t } = useTranslation(LAYOUT_NS);
  const navigate = useNavigate();
  const { formatDate } = useLocaleFormat();
  const { state, graceEndsAt } = usePlanAccess();
  // The plan is changed only by a member meepzo-be lets manage the subscription — the gate the
  // billing panel puts on its plan buttons — and only where billing is switched on.
  const canChoosePlan =
    useCan({ permission: 'subscription:manage', teamOrganizationOnly: true }) &&
    isSettingsModuleEnabled({ scope: 'account', section: 'billing' });

  if (state === 'active') return null;
  const isReadOnly = state === 'read_only';
  const sub = isReadOnly
    ? t(keys.readOnly)
    : t(keys.grace, {
        date: graceEndsAt ? formatDate(graceEndsAt, { dateStyle: 'medium' }) : '',
      });

  return (
    <NoticePill
      icon={isReadOnly ? Lock : CreditCard}
      tone={isReadOnly ? 'blush' : 'butter'}
      title={t(isReadOnly ? keys.readOnlyTitle : keys.graceTitle)}
      sub={sub}
      index={index}
      testId="plan-access-notice"
      state={state}
      action={
        canChoosePlan ? (
          <Button
            size="sm"
            data-slot="pill"
            data-testid="plan-access-choose-plan"
            className="h-9.5 flex-none rounded-full px-4 font-bold"
            onClick={() =>
              void navigate({ to: '.', hash: settingsHash('organization', 'billing') })
            }
          >
            {t(keys.choosePlan)}
          </Button>
        ) : null
      }
    />
  );
}
