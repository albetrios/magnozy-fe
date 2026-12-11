import { useNavigate } from '@tanstack/react-router';
import type { TFunction } from 'i18next';
import { type ReactNode, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { platformConfig } from '@/core/config/env.ts';
import { cn } from '@/lib/utils.ts';
import { logout } from '@/shared/auth/service.ts';
import { CountBadge } from '@/shared/components/Cells/CountBadge/index.ts';
import {
  PersonAvatar,
  personInitials,
} from '@/shared/components/Cells/PersonAvatar/index.ts';
import { OrganizationSwitcher } from '@/shared/components/OrganizationSwitcher/index.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { isSettingsModuleEnabled } from '@/shared/components/SettingsModal/settings-modules.ts';
import type { AccountSettingsSection } from '@/shared/components/SettingsModal/settings-sections.ts';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { useUnreadCount } from '@/shared/hooks/useNotifications/index.ts';
import { useSignInWorkspace } from '@/shared/hooks/useSignInWorkspace/index.ts';
import {
  type AppIcon,
  Bell,
  ChevronLeft,
  CreditCard,
  Keyboard,
  Monitor,
  MonitorSmartphone,
  Moon,
  Palette,
  Settings,
  Shield,
  Sun,
} from '@/shared/icons/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';
import { useUIStore } from '@/shared/store/useUIStore/index.ts';
import { useMyInvitations } from '@/shared/tenancy/my-invitations.ts';

const keys = LAYOUT_KEYS.app.sectionBar;

const THEME_OPTIONS = [
  { value: 'light', icon: Sun, labelKey: LAYOUT_KEYS.app.theme.light },
  { value: 'dark', icon: Moon, labelKey: LAYOUT_KEYS.app.theme.dark },
  { value: 'system', icon: Monitor, labelKey: LAYOUT_KEYS.app.theme.system },
] as const;

/**
 * The rows that open an Account settings section, in menu order. Each follows
 * its section's module gate exactly as the Settings rail does
 * (`isSettingsModuleEnabled`, from `VITE_DISABLED_MODULES`): a deployment
 * without billing shows no Billing row.
 */
const SETTINGS_ROWS: readonly {
  section: AccountSettingsSection;
  icon: AppIcon;
  labelKey: string;
  testId: string;
}[] = [
  {
    section: 'profile',
    icon: Settings,
    labelKey: LAYOUT_KEYS.app.settings,
    testId: 'user-menu-settings',
  },
  {
    section: 'security',
    icon: Shield,
    labelKey: keys.security,
    testId: 'account-menu-security',
  },
  {
    section: 'billing',
    icon: CreditCard,
    labelKey: keys.billing,
    testId: 'account-menu-billing',
  },
  {
    section: 'sessions',
    icon: MonitorSmartphone,
    labelKey: keys.devices,
    testId: 'account-menu-devices',
  },
];

/** A radio pill: the menu's radio item laid out as a 28px chip (its dot indicator hidden). */
const radioPillClassName =
  'data-[state=checked]:bg-muted data-[state=checked]:border-disabled h-7 gap-1.5 rounded-full border border-border px-2.5 text-xs font-medium focus:bg-muted [&>span:first-child]:hidden';

function MenuRow({
  icon: Icon,
  label,
  onSelect,
  testId,
  trailing,
}: {
  icon: AppIcon;
  label: string;
  onSelect: () => void;
  testId: string;
  trailing?: ReactNode;
}) {
  return (
    <DropdownMenuItem
      onSelect={onSelect}
      data-testid={testId}
      className="text-body h-9 gap-2.5 rounded-lg px-2.5 font-medium"
    >
      <Icon className="text-muted-foreground size-4" aria-hidden />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing}
    </DropdownMenuItem>
  );
}

/** The identity block — avatar, name, email — which opens the profile. */
function IdentityBlock({
  name,
  email,
  avatar,
  onOpenProfile,
}: {
  name: string;
  email: string | undefined;
  avatar: ReactNode;
  onOpenProfile: () => void;
}) {
  return (
    <DropdownMenuItem
      onSelect={onOpenProfile}
      data-testid="account-menu-identity"
      className="rounded-none border-b px-3.5 py-3"
    >
      {avatar}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-field truncate leading-[1.3] font-semibold">{name}</span>
        {email ? (
          <span className="text-muted-foreground text-caption truncate leading-[1.3]">
            {email}
          </span>
        ) : null}
      </span>
    </DropdownMenuItem>
  );
}

/** A labelled row of radio pills (Appearance). */
function PillGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <DropdownMenuGroup className="flex flex-col gap-1.5 px-3.5 py-2.5">
      <DropdownMenuLabel className="text-muted-foreground text-micro p-0 font-semibold tracking-[0.05em] uppercase">
        {label}
      </DropdownMenuLabel>
      {children}
    </DropdownMenuGroup>
  );
}

/** The radio value of "the organization I used last" in the sign-in submenu — never an `org_…` id. */
const SIGN_IN_AUTOMATIC = 'automatic';

/**
 * "Opens at sign-in ▸": the organization used last (automatic) or one
 * pinned organization, as radio items — one tap from any screen. The row shows the current choice; it is
 * absent with fewer than two organizations. Saving, the toast and a failed save's rollback are
 * {@link useSignInWorkspace}'s, shared with Settings › Account.
 */
function SignInWorkspaceSubmenu() {
  const { t } = useTranslation(LAYOUT_NS);
  const signInKeys = LAYOUT_KEYS.app.signInWorkspace;
  const { organizations, pinnedId, canChoose, choose } = useSignInWorkspace();
  if (!canChoose) return null;
  const pinned = organizations.find((organization) => organization.id === pinnedId);
  const current = pinnedId ?? SIGN_IN_AUTOMATIC;
  const label = t(signInKeys.menuLabel);
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger
        className="text-body h-9 gap-2.5 rounded-lg px-2.5 font-medium"
        data-testid="account-menu-sign-in-workspace"
      >
        <span className="shrink-0 whitespace-nowrap">{label}</span>
        <span className="text-muted-foreground text-caption ms-auto max-w-28 min-w-0 truncate">
          {pinned?.name ?? t(signInKeys.lastUsed)}
        </span>
      </DropdownMenuSubTrigger>
      {/* Wide enough for a long organization name, which wraps rather than being cut; each row is a
          comfortable 44px target. */}
      <DropdownMenuSubContent className="w-80 max-w-[calc(100vw-2rem)]">
        <DropdownMenuRadioGroup
          value={current}
          onValueChange={(value) => {
            if (value === current) return;
            choose(value === SIGN_IN_AUTOMATIC ? null : value);
          }}
          aria-label={label}
        >
          <DropdownMenuRadioItem
            value={SIGN_IN_AUTOMATIC}
            data-testid="account-menu-sign-in-workspace-automatic"
            className="min-h-11 py-2"
          >
            <span className="flex min-w-0 flex-col">
              <span className="text-sm font-medium break-words">
                {t(signInKeys.automatic)}
              </span>
              <span className="text-muted-foreground text-xs break-words">
                {t(signInKeys.automaticHint)}
              </span>
            </span>
          </DropdownMenuRadioItem>
          <DropdownMenuSeparator />
          {organizations.map((organization) => (
            <DropdownMenuRadioItem
              key={organization.id}
              value={organization.id}
              data-testid={`account-menu-sign-in-workspace-${organization.slug ?? organization.id}`}
              className="min-h-11 py-2"
            >
              <span className="flex min-w-0 flex-col">
                <span dir="auto" className="text-sm font-medium break-words">
                  {organization.name}
                </span>
                {organization.slug ? (
                  <span
                    title={organization.slug}
                    className="text-muted-foreground truncate text-xs"
                  >
                    {organization.slug}
                  </span>
                ) : null}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

/** Light · Dark · System, written to the theme store's mode. */
function AppearancePills() {
  const { t } = useTranslation(LAYOUT_NS);
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const label = t(keys.appearance);
  return (
    <PillGroup label={label}>
      <DropdownMenuRadioGroup
        value={theme}
        onValueChange={(value) =>
          setTheme(value as (typeof THEME_OPTIONS)[number]['value'])
        }
        aria-label={label}
        className="flex gap-1.5"
      >
        {THEME_OPTIONS.map((option) => (
          <DropdownMenuRadioItem
            key={option.value}
            value={option.value}
            onSelect={(event) => event.preventDefault()}
            data-testid={`account-menu-theme-${option.value}`}
            className={radioPillClassName}
          >
            <option.icon className="size-3.25" aria-hidden />
            {t(option.labelKey)}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </PillGroup>
  );
}

/** The platform rows relocated into the menu. */
function PlatformRows({ onOpenNotifications }: { onOpenNotifications: () => void }) {
  const { t } = useTranslation(LAYOUT_NS);
  const navigate = useNavigate();
  const setShortcutsOpen = useUIStore((state) => state.setShortcutsOpen);
  const { data: unread = 0 } = useUnreadCount();
  const openSettings = (section: AccountSettingsSection) =>
    void navigate({ to: '.', hash: settingsHash('account', section) });
  return (
    <DropdownMenuGroup className="flex flex-col p-1.5">
      <MenuRow
        icon={Bell}
        label={t(LAYOUT_KEYS.app.notifications.title)}
        testId="account-menu-notifications"
        onSelect={onOpenNotifications}
        trailing={unread > 0 ? <CountBadge count={unread} /> : null}
      />
      {SETTINGS_ROWS.filter(({ section }) =>
        isSettingsModuleEnabled({ scope: 'account', section }),
      ).map((row) => (
        <MenuRow
          key={row.section}
          icon={row.icon}
          label={t(row.labelKey)}
          testId={row.testId}
          onSelect={() => openSettings(row.section)}
        />
      ))}
      <MenuRow
        icon={Keyboard}
        label={t(LAYOUT_KEYS.app.shortcuts.title)}
        testId="account-menu-shortcuts"
        onSelect={() => setShortcutsOpen(true)}
      />
    </DropdownMenuGroup>
  );
}

/**
 * The avatar's name for assistive tech: who, then any pending invitations — only when there are some.
 */
function triggerLabel({
  t,
  name,
  invitationCount,
}: {
  t: TFunction;
  name: string;
  invitationCount: number;
}): string {
  const parts = [name];
  if (invitationCount > 0) {
    parts.push(
      t(LAYOUT_KEYS.app.orgSwitcher.invitationCount, { count: invitationCount }),
    );
  }
  return parts.join(' · ');
}

/**
 * The Account menu: the avatar, then — identity (opens the
 * profile), "Switch organization", Appearance (the mode pills, and the
 * "Appearance & language" row that opens its drawer), the relocated platform
 * rows (Notifications, Settings, Security, Billing, Devices, Keyboard
 * shortcuts) and "Log out". The same popover on a phone (no phone override).
 */
export function AccountMenu({
  onOpenNotifications,
}: {
  onOpenNotifications: () => void;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  // Pending invitations to other organizations: a count on the avatar, so they are seen without
  // opening the menu; "Switch organization" lists them.
  const invitationCount = useMyInvitations().data?.length ?? 0;
  const [open, setOpen] = useState(false);
  // The inbox opens as this menu closes; the menu must not hand focus back to
  // the avatar then, or the inbox would read that as a click outside.
  const keepFocusAway = useRef(false);

  const name = user?.name ?? user?.email ?? t(LAYOUT_KEYS.app.userFallback);
  const avatar = (size: 'cell' | 'identity') => (
    <PersonAvatar initials={personInitials(name)} tone="stone" size={size} />
  );

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      {/* The avatar is named by its screen-reader text, not an aria-label: the disc's initials
          and the count are decorative (PersonAvatar), and an aria-label would have to hold them
          as visible text (WCAG 2.5.3 Label in Name, axe label-content-name-mismatch). */}
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-testid="user-menu-trigger"
          data-slot="pill"
          className={cn(
            'relative flex flex-none rounded-full transition-shadow',
            open
              ? 'shadow-[0_0_0_2px_var(--color-card),0_0_0_3.5px_var(--color-disabled)]'
              : 'hover:shadow-[0_0_0_2px_var(--color-card),0_0_0_3.5px_var(--color-border-strong)]',
          )}
        >
          <span className="sr-only">{triggerLabel({ t, name, invitationCount })}</span>
          {avatar('cell')}
          {invitationCount > 0 ? (
            <CountBadge
              count={invitationCount}
              aria-hidden="true"
              className="absolute -end-1.5 -top-1.5"
              data-testid="user-menu-invitation-count"
            />
          ) : null}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        // Radix names the menu after its trigger ("Riya S. · Online"); the
        // design names it "Account".
        aria-labelledby={undefined}
        aria-label={t(keys.account)}
        data-testid="account-menu"
        className="data-[state=open]:animate-dropdown-in w-65 rounded-xl p-0"
        onCloseAutoFocus={(event) => {
          if (keepFocusAway.current) {
            event.preventDefault();
            keepFocusAway.current = false;
          }
        }}
      >
        <IdentityBlock
          name={name}
          email={user?.email}
          avatar={avatar('identity')}
          onOpenProfile={() =>
            void navigate({ to: '.', hash: settingsHash('account', 'profile') })
          }
        />
        <div className="p-1.5 empty:hidden">
          <OrganizationSwitcher
            presentation="submenu"
            submenuLabel={t(keys.switchWorkspace)}
            onSwitched={() => setOpen(false)}
          />
          <SignInWorkspaceSubmenu />
        </div>
        <DropdownMenuSeparator className="m-0" />
        {/* A theme-locked deployment (`VITE_THEME_LOCK`) pins the mode, so the
            pills give way — the Appearance drawer says why. */}
        {platformConfig.themeLock ? null : <AppearancePills />}
        {/* The rest of Appearance — the language, text direction, date-time and
            number preferences — sits one tap away, in its drawer. */}
        <div className="px-1.5 pb-1.5">
          <MenuRow
            icon={Palette}
            label={t(keys.appearanceLanguage)}
            testId="account-menu-appearance"
            onSelect={() => useUIStore.getState().setAppearanceOpen(true)}
          />
        </div>
        <DropdownMenuSeparator className="m-0" />
        <PlatformRows
          onOpenNotifications={() => {
            keepFocusAway.current = true;
            onOpenNotifications();
          }}
        />
        <DropdownMenuSeparator className="m-0" />
        <div className="p-1.5">
          <DropdownMenuItem
            onSelect={() => void logout({ reason: 'logout' })}
            data-testid="logout-button"
            className="text-destructive focus:text-destructive hover:bg-destructive-tint focus:bg-destructive-tint text-body h-9 gap-2.5 rounded-lg px-2.5 font-medium"
          >
            <ChevronLeft className="size-3.75 rtl:rotate-180" aria-hidden />
            {t(LAYOUT_KEYS.app.logOut)}
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
