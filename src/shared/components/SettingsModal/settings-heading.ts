import { useTranslation } from 'react-i18next';

import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';

import {
  SETTINGS_KEYS,
  SETTINGS_NS,
  SETTINGS_SECTION_HEADING_KEYS,
} from './settings.constants.ts';
import type { SettingsSection } from './settings-sections.ts';

/** The active workspace's name, or a neutral fallback while me/context loads. */
export function useWorkspaceName(): string {
  const { t } = useTranslation(SETTINGS_NS);
  const { data } = useMeContext();
  return data?.activeOrganization?.name ?? t(SETTINGS_KEYS.frame.workspaceFallback);
}

/** A section's title and sub line, from {@link SETTINGS_SECTION_HEADING_KEYS}. */
export function useSettingsSectionHeading(section: SettingsSection) {
  const { t } = useTranslation(SETTINGS_NS);
  const workspace = useWorkspaceName();
  const keys = SETTINGS_SECTION_HEADING_KEYS[section];
  return {
    title: t(keys.title),
    description: t(keys.description, { workspace }),
  };
}
