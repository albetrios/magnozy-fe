import type { LucideIcon } from '@/shared/icons/index.ts';
import {
  Building,
  CreditCard,
  Crown,
  Hash,
  Key,
  LinkIcon,
  Mail,
  Monitor,
  Palette,
  ScrollText,
  Shield,
  User,
  Users,
} from '@/shared/icons/index.ts';
import type { OrganizationType } from '@/shared/tenancy/me-context.ts';

import {
  SETTINGS_GROUP_LABEL_KEYS,
  SETTINGS_SECTION_LABEL_KEYS,
} from './settings.constants.ts';

/**
 * Settings registry — two scopes, one modal (routing-and-tenancy.md §7; launch
 * D22). "You" (`account`) holds the signed-in person's own settings; "Workspace"
 * (`organization`) holds the active workspace's. Either scope may carry a
 * permission gate (settings-permissions.ts).
 */
export type SettingsScope = 'account' | 'organization';

/** A section of the "You" scope — reachable in every workspace, personal or team. */
type AccountScopeSection =
  'profile' | 'account' | 'security' | 'sessions' | 'notifications' | 'appearance';

/**
 * Section names that only survive as hash aliases: `account/billing` (billing moved to
 * the workspace scope, D22) and `…/integrations` (now `api-keys`). {@link parseSettingsHash}
 * maps them to their new homes, so an old link — or a caller not yet moved — still lands.
 */
type LegacySettingsSectionAlias = 'billing' | 'integrations';

/**
 * What a caller may put after `#settings/account/`: a "You" section, or a legacy alias
 * the modal rewrites to its new home.
 */
export type AccountSettingsSection = AccountScopeSection | LegacySettingsSectionAlias;

/** A section of the "Workspace" scope. */
export type OrganizationSettingsSection =
  | 'general'
  | 'members'
  | 'roles'
  | 'billing'
  | 'api-keys'
  | 'audit-log'
  | 'connected-accounts';

/** Any settings section name, account or organization scope. */
export type SettingsSection = AccountScopeSection | OrganizationSettingsSection;

/** Any section name a settings hash may carry, the aliases included. */
export type SettingsHashSection = SettingsSection | LegacySettingsSectionAlias;

/** A fully-qualified settings location: scope + section (+ a detail id). */
export interface SettingsSectionRef {
  scope: SettingsScope;
  section: SettingsSection;
  /**
   * The third hash segment — only the connected-account detail page uses it
   * (`#settings/organization/connected-accounts/<accountId>`, D22).
   */
  detail?: string;
}

/** The settings sections each scope holds, in rail order. */
export const SECTIONS_BY_SCOPE: Record<SettingsScope, readonly SettingsSection[]> = {
  account: ['profile', 'account', 'security', 'sessions', 'notifications', 'appearance'],
  organization: [
    'general',
    'members',
    'roles',
    'billing',
    'api-keys',
    'audit-log',
    'connected-accounts',
  ],
};

/** The sections whose page has a detail child (a third hash segment). */
export const SECTIONS_WITH_DETAIL: readonly SettingsSection[] = ['connected-accounts'];

/** The settings location opened when the hash names none (account › Profile). */
export const DEFAULT_SETTINGS: SettingsSectionRef = {
  scope: 'account',
  section: 'profile',
};

/**
 * Workspace sections available per org type. A **team** workspace gets them all. A
 * **personal** workspace keeps hiding the team-management sections (D61) but keeps
 * Billing and API keys: both were "You" sections before the launch moved them to the
 * workspace scope (D22), and a personal workspace still has a plan and keys of its own
 * (magnozy-be's subscription and api-key routes are organization-scope `both`).
 *
 * Permission gating (settings-permissions.ts) still applies on top.
 */
export function sectionsForOrgType(
  type: OrganizationType,
): readonly OrganizationSettingsSection[] {
  return type === 'TEAM'
    ? SECTIONS_BY_SCOPE.organization.filter(isOrganizationSection)
    : PERSONAL_WORKSPACE_SECTIONS;
}

/** The workspace sections a personal workspace (or a personal-only deployment) keeps. */
export const PERSONAL_WORKSPACE_SECTIONS: readonly OrganizationSettingsSection[] = [
  'billing',
  'api-keys',
];

function isOrganizationSection(
  section: SettingsSection,
): section is OrganizationSettingsSection {
  return (SECTIONS_BY_SCOPE.organization as readonly string[]).includes(section);
}

/** One openable destination in the Settings nav (and in the command palette). */
export interface SettingsNavItem {
  scope: SettingsScope;
  section: SettingsSection;
  labelKey: string;
  icon: LucideIcon;
  /** Keywords used by the search box; lowercase. */
  keywords: readonly string[];
}

/** One group of the Settings rail (You or Workspace) with its items. */
export interface SettingsNavGroup {
  scope: SettingsScope;
  labelKey: string;
  items: readonly SettingsNavItem[];
}

/**
 * The rail, in the design's order (H:7550–7552): You — Profile, Account, Security,
 * Sessions, Email notifications, Appearance; Workspace — General, Members, Roles,
 * Billing & plan, API keys, Audit log, Connected accounts.
 */
export const SETTINGS_NAV: readonly SettingsNavGroup[] = [
  {
    scope: 'account',
    labelKey: SETTINGS_GROUP_LABEL_KEYS.account,
    items: [
      {
        scope: 'account',
        section: 'profile',
        labelKey: SETTINGS_SECTION_LABEL_KEYS.profile,
        icon: User,
        keywords: ['profile', 'name', 'photo', 'avatar', 'title'],
      },
      {
        scope: 'account',
        section: 'account',
        labelKey: SETTINGS_SECTION_LABEL_KEYS.account,
        icon: Hash,
        keywords: [
          'account',
          'id',
          'email',
          'role',
          'delete',
          'privacy',
          'consent',
          'default workspace',
          'sign in',
        ],
      },
      {
        scope: 'account',
        section: 'security',
        labelKey: SETTINGS_SECTION_LABEL_KEYS.security,
        icon: Shield,
        keywords: ['security', 'two-factor', '2fa', 'passkey', 'google', 'trusted'],
      },
      {
        scope: 'account',
        section: 'sessions',
        labelKey: SETTINGS_SECTION_LABEL_KEYS.sessions,
        icon: Monitor,
        keywords: ['sessions', 'devices', 'sign out', 'active'],
      },
      {
        scope: 'account',
        section: 'notifications',
        labelKey: SETTINGS_SECTION_LABEL_KEYS.notifications,
        icon: Mail,
        keywords: ['notifications', 'email', 'alerts'],
      },
      {
        scope: 'account',
        section: 'appearance',
        labelKey: SETTINGS_SECTION_LABEL_KEYS.appearance,
        icon: Palette,
        keywords: ['appearance', 'theme', 'dark', 'light', 'motion', 'language'],
      },
    ],
  },
  {
    scope: 'organization',
    labelKey: SETTINGS_GROUP_LABEL_KEYS.organization,
    items: [
      {
        scope: 'organization',
        section: 'general',
        labelKey: SETTINGS_SECTION_LABEL_KEYS.general,
        icon: Building,
        keywords: ['workspace', 'name', 'logo', 'transfer', 'general'],
      },
      {
        scope: 'organization',
        section: 'members',
        labelKey: SETTINGS_SECTION_LABEL_KEYS.members,
        icon: Users,
        keywords: ['members', 'invite', 'people', 'team'],
      },
      {
        scope: 'organization',
        section: 'roles',
        labelKey: SETTINGS_SECTION_LABEL_KEYS.roles,
        icon: Crown,
        keywords: ['roles', 'permissions'],
      },
      {
        scope: 'organization',
        section: 'billing',
        labelKey: SETTINGS_SECTION_LABEL_KEYS.billing,
        icon: CreditCard,
        keywords: ['billing', 'plan', 'subscription', 'invoices', 'payment', 'card'],
      },
      {
        scope: 'organization',
        section: 'api-keys',
        labelKey: SETTINGS_SECTION_LABEL_KEYS['api-keys'],
        icon: Key,
        keywords: ['api keys', 'api', 'webhooks', 'integrations'],
      },
      {
        scope: 'organization',
        section: 'audit-log',
        labelKey: SETTINGS_SECTION_LABEL_KEYS['audit-log'],
        icon: ScrollText,
        keywords: ['audit', 'log', 'history', 'changes'],
      },
      {
        scope: 'organization',
        section: 'connected-accounts',
        labelKey: SETTINGS_SECTION_LABEL_KEYS['connected-accounts'],
        icon: LinkIcon,
        keywords: ['connected', 'instagram', 'accounts', 'meta', 'ads'],
      },
    ],
  },
];

/**
 * Filter navigation by a search query — matches label + keywords.
 * Empty query returns the original groups.
 */
export function filterNav(
  groups: readonly SettingsNavGroup[],
  query: string,
  translate: (key: string) => string,
): readonly SettingsNavGroup[] {
  const q = query.trim().toLowerCase();
  if (!q) return groups;
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          translate(item.labelKey).toLowerCase().includes(q) ||
          item.keywords.some((k) => k.includes(q)),
      ),
    }))
    .filter((group) => group.items.length > 0);
}
/** `scope/section`, the identity a nav item is compared by. */
function sectionKey(ref: SettingsSectionRef): string {
  return `${ref.scope}/${ref.section}`;
}

/**
 * {@link filterNav}'s result, with the section the content pane is showing kept
 * in it.
 *
 * @remarks
 * Searching filters the rail but does not navigate, so the pane goes on showing
 * whatever was open. When the filter dropped that section, the modal contradicted
 * itself: a Profile form filling the pane under a rail listing only Integrations,
 * with `aria-current="page"` on nothing at all — so a screen-reader user in the
 * rail had no current item while a settings pane was open, and a sighted one had
 * a panel with no entry to go back to.
 *
 * Keeping it listed is the smaller half of the answer. The other half is that it
 * stays MARKED current, which is what tells the two panes apart: these matched
 * your search, and this one is what you are looking at.
 *
 * Group and item order come from `all`, so a kept section appears where it always
 * does rather than appended somewhere new. A section that is not in `all` — one
 * this user cannot open — is not resurrected.
 */
export function withActiveSection(
  filtered: readonly SettingsNavGroup[],
  all: readonly SettingsNavGroup[],
  active: SettingsSectionRef,
): readonly SettingsNavGroup[] {
  const activeKey = sectionKey(active);
  const alreadyListed = filtered.some((group) =>
    group.items.some((item) => sectionKey(item) === activeKey),
  );
  if (alreadyListed) return filtered;

  const matched = new Set(
    filtered.flatMap((group) => group.items.map((item) => sectionKey(item))),
  );
  return all
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => matched.has(sectionKey(item)) || sectionKey(item) === activeKey,
      ),
    }))
    .filter((group) => group.items.length > 0);
}
