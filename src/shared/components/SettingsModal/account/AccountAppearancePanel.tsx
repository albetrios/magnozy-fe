import { SettingsSectionHeader } from '../SettingsPanelShell.tsx';

/** Settings › section `appearance` — its body lands in its own ledger row. */
export function AccountAppearancePanel() {
  return (
    <div className="flex flex-col gap-4" data-testid="settings-section-appearance">
      <SettingsSectionHeader section="appearance" />
    </div>
  );
}
