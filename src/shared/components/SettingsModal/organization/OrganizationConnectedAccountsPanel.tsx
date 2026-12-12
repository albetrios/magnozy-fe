import { SettingsSectionHeader } from '../SettingsPanelShell.tsx';

/** Settings › section `connected-accounts` — its body lands in its own ledger row. */
export function OrganizationConnectedAccountsPanel() {
  return (
    <div
      className="flex flex-col gap-4"
      data-testid="settings-section-connected-accounts"
    >
      <SettingsSectionHeader section="connected-accounts" />
    </div>
  );
}
