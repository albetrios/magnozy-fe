import { isModuleEnabled } from '@/core/security/gates/require-module.ts';

import type { SettingsHashSection, SettingsScope } from './settings-sections.ts';

/**
 * L6b module keys for settings sections — must stay aligned with
 * `docs/reference/frontend-platform.md` (Module key catalog).
 * Sections without an entry are always enabled when permitted.
 */
export function settingsSectionModuleKey(ref: SettingsModuleRef): string | undefined {
  // Legacy hash aliases (`account/billing`, `…/integrations`) keep their module gate.
  if (ref.section === 'billing') return 'billing';
  if (ref.section === 'api-keys' || ref.section === 'integrations') return 'integrations';
  return ref.section === 'members' ? 'members' : undefined;
}

/** A settings location as a caller names it — legacy aliases allowed. */
export interface SettingsModuleRef {
  scope: SettingsScope;
  section: SettingsHashSection;
}

/** Whether L6b allows this settings section for the current deployment. */
export function isSettingsModuleEnabled(ref: SettingsModuleRef): boolean {
  const moduleKey = settingsSectionModuleKey(ref);
  if (!moduleKey) return true;
  return isModuleEnabled(moduleKey);
}
