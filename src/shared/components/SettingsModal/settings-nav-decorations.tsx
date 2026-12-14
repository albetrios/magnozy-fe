import { useTranslation } from 'react-i18next';

import type { AuthUser } from '@/shared/auth/types.ts';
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
import { SETTINGS_KEYS, SETTINGS_NS } from './settings.constants.ts';
import { useSettingsNavCounts } from './settings-nav-counts.ts';
import type { SettingsNavGroup, SettingsSection } from './settings-sections.ts';
import {
  SettingsAttentionDot,
  type SettingsNavDecoration,
  SettingsPlanBadge,
} from './SettingsNav.tsx';

/** The number of fixed roles the Roles page shows (D17). */
const FIXED_ROLE_COUNT = 4;

/** Profile's value: your name; an account without one shows its email's local part. */
function profileValue(user: AuthUser | null): string {
  if (user?.name) return user.name;
  return user?.email.split('@')[0] ?? '';
}

/**
 * What each nav item shows after its label (H:7547–7552): the value column on phones
 * (Profile = your name, Sessions = how many, Email notifications = "6 on", Appearance =
 * Light/Dark, Members = how many, Roles = 4, Billing = the plan, API keys = how many)
 * and the Audit log's Studio badge while the workspace's plan lacks it. Values come
 * from stores and queries; the counts read their lists on phones only, where they show
 * ({@link useSettingsNavCounts}), and only for the sections `groups` lists.
 */
export function useSettingsNavDecorations(
  groups: readonly SettingsNavGroup[] = [],
): Partial<Record<SettingsSection, SettingsNavDecoration>> {
  const { t } = useTranslation(SETTINGS_NS);
  const user = useAuthStore((s) => s.user);
  const theme = useThemeStore((s) => s.theme);
  const entitlements = useSettingsEntitlements();
  const hasAuditLog = hasPlanSwitch(entitlements.data, 'audit_log');
  const themeLabel = t(SETTINGS_KEYS.nav.values[theme]);
  const businesses = useCachedBusinesses();
  const attention = businesses ? needsAttention(businesses) : false;
  const counts = useSettingsNavCounts(
    new Set(groups.flatMap((group) => group.items.map((item) => item.section))),
  );
  return {
    'connected-accounts': {
      value: businesses ? String(accountCount(businesses)) : '',
      ...(attention
        ? {
            tail: <SettingsAttentionDot />,
            hint: t(SETTINGS_KEYS.nav.attentionHint),
          }
        : {}),
    },
    profile: { value: profileValue(user) },
    sessions: { value: counts.sessions },
    notifications: { value: counts.notifications },
    appearance: { value: themeLabel },
    members: { value: counts.members },
    'api-keys': { value: counts['api-keys'] },
    roles: { value: String(FIXED_ROLE_COUNT) },
    billing: { value: entitlements.data?.plan?.name ?? '' },
    'audit-log': hasAuditLog
      ? {}
      : {
          tail: <SettingsPlanBadge label={t(SETTINGS_KEYS.nav.planBadge)} />,
          hint: t(SETTINGS_KEYS.nav.planFeatureHint),
        },
  };
}
