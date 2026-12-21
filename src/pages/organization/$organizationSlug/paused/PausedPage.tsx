import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { organizationPicker } from '@/lib/routes/index.ts';
import { PublicThemeToggle } from '@/shared/components/PublicFrame/index.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import {
  StatusAction,
  StatusLayout,
  StatusMood,
} from '@/shared/components/StatusLayout/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { PAUSED_TEST_IDS, SUPPORT_EMAIL } from './paused.constants.ts';

/** What {@link PausedPage} takes. */
export interface PausedPageProps {
  /**
   * Whether "Open billing" may show at all — it still needs `subscription:manage`.
   * Default `true`; `false` hides it.
   */
  canBill?: boolean;
}

/**
 * The paused workspace (workspace-paused.md) — the full-bleed status layout in
 * the paused mood: "open my workspace", "This workspace is paused". Its way
 * out is "Switch workspace" (`/workspaces`): "Back to automations" would land
 * on this same paused workspace. "Contact support" (always drawn, as in the
 * prototype) mails the support address (D46), or — with no address configured —
 * says so in a toast. Someone who manages the subscription also gets "Open
 * billing" (D47), a text link leading the same action row.
 *
 * `canBill={false}` drops "Open billing" whatever the permissions say: the
 * organization shell draws this page for a switch the server refused, when the
 * permissions loaded are still the previous team's (#77).
 */
export function PausedPage({ canBill = true }: PausedPageProps = {}) {
  const { t } = useTranslation(ERRORS_NS);
  const mayManageSubscription = useCan({ permission: 'subscription:manage' });
  const showBilling = canBill && mayManageSubscription;

  return (
    <StatusLayout testId="suspended-page" controls={<PublicThemeToggle />}>
      <StatusMood
        mood="paused"
        testId="status-paused"
        actions={
          <>
            {showBilling ? (
              <Link
                to="."
                hash={settingsHash('organization', 'billing')}
                className="text-primary me-auto text-sm font-bold underline-offset-4 hover:underline"
                data-testid={PAUSED_TEST_IDS.openBilling}
              >
                {t(ERRORS_KEYS.status.paused.openBilling)}
              </Link>
            ) : null}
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
            ) : (
              <StatusAction
                variant="secondary"
                data-testid={PAUSED_TEST_IDS.contactSupport}
                onClick={() =>
                  notify.info(t(ERRORS_KEYS.status.paused.supportUnavailable))
                }
              >
                {t(ERRORS_KEYS.status.paused.contactSupport)}
              </StatusAction>
            )}
            <StatusAction asChild data-testid={PAUSED_TEST_IDS.switchWorkspace}>
              <Link {...organizationPicker()}>
                {t(ERRORS_KEYS.status.paused.switchWorkspace)}
              </Link>
            </StatusAction>
          </>
        }
      />
    </StatusLayout>
  );
}
