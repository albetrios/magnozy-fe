import { SettingsSectionHeader } from '../SettingsPanelShell.tsx';

/** Settings › section `audit-log` — its body lands in its own ledger row. */
export function OrganizationAuditLogPanel() {
  return (
    <div className="flex flex-col gap-4" data-testid="settings-section-audit-log">
      <SettingsSectionHeader section="audit-log" />
    </div>
  );
}
