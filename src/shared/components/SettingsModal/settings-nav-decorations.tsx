import { useTranslation } from 'react-i18next';

import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';

import {
  hasPlanSwitch,
  useSettingsEntitlements,
} from './hooks/useSettingsEntitlements/index.ts';
import {
  accountCount,
  needsAttention,
} from './organization/connected-accounts/connected-accounts-api.ts';
import { useCachedBusinesses } from './organization/connected-accounts/useConnectedAccounts.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
  SETTINGS_SECTION_LABEL_KEYS,
} from './settings.constants.ts';
import type { SettingsSection } from './settings-sections.ts';
import {
  SettingsAttentionDot,
  type SettingsNavDecoration,
  SettingsPlanBadge,
} from './SettingsNav.tsx';

/** The number of fixed roles the Roles page shows (D17). */
const FIXED_ROLE_COUNT = 4;

/** The plan the Audit log belongs to (H:7550). */
export const AUDIT_LOG_PLAN_NAME = 'Studio';

/**
 * What each nav item shows after its label (H:7547–7552): the value column on phones
 * (Profile = your name, Appearance = Light/Dark, Roles = 4, Billing = the plan) and the
 * Audit log's Studio badge while the workspace's plan lacks it. Values come from
 * stores and from queries the frame already holds — opening Settings never fetches a
 * section's data just to label it.
 */
export function useSettingsNavDecorations(): Partial<
  Record<SettingsSection, SettingsNavDecoration>
> {
  const { t } = useTranslation(SETTINGS_NS);
  const user = useAuthStore((s) => s.user);
  const theme = useThemeStore((s) => s.theme);
  const entitlements = useSettingsEntitlements();
  const hasAuditLog = hasPlanSwitch(entitlements.data, 'audit_log');
  const themeLabel = t(SETTINGS_KEYS.nav.values[theme]);
  const auditLabel = t(SETTINGS_SECTION_LABEL_KEYS['audit-log']);
  const businesses = useCachedBusinesses();
  const connectedLabel = t(SETTINGS_SECTION_LABEL_KEYS['connected-accounts']);
  const attention = businesses ? needsAttention(businesses) : false;
  return {
    'connected-accounts': {
      value: businesses ? String(accountCount(businesses)) : '',
      ...(attention
        ? {
            tail: <SettingsAttentionDot />,
            ariaLabel: t(SETTINGS_KEYS.nav.attentionAria, { label: connectedLabel }),
          }
        : {}),
    },
    profile: { value: user?.name ?? '' },
    appearance: { value: themeLabel },
    roles: { value: String(FIXED_ROLE_COUNT) },
    billing: { value: entitlements.data?.plan?.name ?? '' },
    'audit-log': hasAuditLog
      ? {}
      : {
          tail: <SettingsPlanBadge label={t(SETTINGS_KEYS.nav.planBadge)} />,
          ariaLabel: t(SETTINGS_KEYS.nav.planFeatureAria, {
            label: auditLabel,
            plan: t(SETTINGS_KEYS.nav.planBadge),
          }),
        },
  };
}
