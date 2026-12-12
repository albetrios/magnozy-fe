import { use } from 'react';
import { useTranslation } from 'react-i18next';

import { ConnectedAccountDetail } from '@/shared/components/SettingsModal/organization/connected-accounts/ConnectedAccountDetail.tsx';
import { ConnectedAccountsList } from '@/shared/components/SettingsModal/organization/connected-accounts/ConnectedAccountsList.tsx';
import { SettingsPageBody } from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useWorkspaceName } from '@/shared/components/SettingsModal/settings-heading.ts';
import { SettingsSectionContext } from '@/shared/components/SettingsModal/settings-section-context.ts';
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';

/**
 * Settings › Connected accounts (L50): the list at `#settings/organization/connected-accounts`
 * and one account's page at `…/connected-accounts/<id>` (the hash's third segment, D22).
 * The frame keys this panel by the detail, so list ↔ detail is a fresh mount.
 */
export function OrganizationConnectedAccountsPanel() {
  const { t } = useTranslation(SETTINGS_NS);
  const workspace = useWorkspaceName();
  const detail = use(SettingsSectionContext)?.detail;
  return (
    <div data-testid="settings-section-connected-accounts">
      {detail ? (
        <div data-testid="connected-account-detail">
          <ConnectedAccountDetail
            id={detail}
            renderHeader={(handle) => (
              <SettingsSectionHeader
                section="connected-accounts"
                eyebrow={t(SETTINGS_KEYS.frame.eyebrowDetail)}
                title={handle ?? t(SETTINGS_KEYS.frame.eyebrowDetail)}
                description={t(SETTINGS_KEYS.panels.connectedAccounts.detail.desc, {
                  workspace,
                })}
              />
            )}
          />
        </div>
      ) : (
        <>
          <SettingsSectionHeader section="connected-accounts" />
          <SettingsPageBody>
            <ConnectedAccountsList />
          </SettingsPageBody>
        </>
      )}
    </div>
  );
}
