import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { organizationPicker } from '@/lib/routes/index.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import {
  StatusAction,
  StatusLayout,
  StatusMood,
} from '@/shared/components/StatusLayout/index.ts';
import { ThemeModeToggle } from '@/shared/components/ThemeModeToggle/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';

import { PAUSED_TEST_IDS, SUPPORT_EMAIL } from './paused.constants.ts';

/**
 * The paused workspace (workspace-paused.md) — the full-bleed status layout in
 * the paused mood: "open my workspace", "This workspace is paused". Its way
 * out is "Switch workspace" (`/workspaces`): "Back to automations" would land
 * on this same paused workspace. "Contact support" mails the support address
 * (D46) and someone who manages the subscription also gets "Open billing" (D47).
 */
export function PausedPage() {
  const { t } = useTranslation(ERRORS_NS);
  const canBill = useCan({ permission: 'subscription:manage' });

  return (
    <StatusLayout testId="suspended-page" controls={<ThemeModeToggle surface="frame" />}>
      <div className="flex w-full flex-col items-center gap-4">
        <StatusMood
          mood="paused"
          testId="status-paused"
          actions={
            <>
              {SUPPORT_EMAIL ? (
                <StatusAction
                  variant="secondary"
                  asChild
                  data-testid={PAUSED_TEST_IDS.contactSupport}
                >
                  <a href={`mailto:${SUPPORT_EMAIL}`}>
                    {t(ERRORS_KEYS.status.paused.contactSupport)}
                  </a>
                </StatusAction>
              ) : null}
              <StatusAction asChild data-testid={PAUSED_TEST_IDS.switchWorkspace}>
                <Link {...organizationPicker()}>
                  {t(ERRORS_KEYS.status.paused.switchWorkspace)}
                </Link>
              </StatusAction>
            </>
          }
        />
        {canBill ? (
          <Link
            to="."
            hash={settingsHash('organization', 'billing')}
            className="text-primary text-sm font-bold underline-offset-4 hover:underline"
            data-testid={PAUSED_TEST_IDS.openBilling}
          >
            {t(ERRORS_KEYS.status.paused.openBilling)}
          </Link>
        ) : null}
      </div>
    </StatusLayout>
  );
}
