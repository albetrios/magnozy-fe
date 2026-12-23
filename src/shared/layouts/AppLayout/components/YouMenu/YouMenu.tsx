import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { platformConfig } from '@/core/config/env.ts';
import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { logout } from '@/shared/auth/service.ts';
import { personInitials } from '@/shared/components/Cells/PersonAvatar/index.ts';
import { ResponsivePopover } from '@/shared/components/ResponsivePopover/index.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { isSettingsModuleEnabled } from '@/shared/components/SettingsModal/settings-modules.ts';
import type { AccountSettingsSection } from '@/shared/components/SettingsModal/settings-sections.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';
import {
  type AppIcon,
  ArrowRight,
  Bug,
  CircleHelp,
  Compass,
  Mail,
  Moon,
  Palette,
  Shield,
  Sun,
  User,
} from '@/shared/icons/index.ts';
import {
  ShellMenuDivider,
  ShellMenuItem,
} from '@/shared/layouts/AppLayout/components/ShellMenuItem/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import { notify } from '@/shared/notify/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import {
  useGettingStartedHidden,
  useGettingStartedStore,
} from '@/shared/store/useGettingStartedStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';
import { useUIStore } from '@/shared/store/useUIStore/index.ts';

const keys = LAYOUT_KEYS.app.shell;
/** Here, not in `LAYOUT_KEYS`: that table is on the first paint and only this menu needs the key. */
const SHOW_GETTING_STARTED_KEY = 'app.shell.showGettingStarted';

/** The You menu's settings rows (H:6686), each behind its module gate. */
const SETTINGS_ROWS: readonly {
  section: AccountSettingsSection;
  icon: AppIcon;
  labelKey: string;
  testId: string;
}[] = [
  {
    section: 'profile',
    icon: User,
    labelKey: keys.profile,
    testId: 'user-menu-settings',
  },
  {
    section: 'security',
    icon: Shield,
    labelKey: keys.security,
    testId: 'account-menu-security',
  },
  {
    section: 'notifications',
    icon: Mail,
    labelKey: keys.emailNotifications,
    testId: 'you-menu-notifications',
  },
];

/**
 * Theme: Light / Dark (H:1861–1865). System stays in Settings → Appearance
 * (D24); while the stored mode is System, neither segment is pressed.
 */
function ThemeRow() {
  const { t } = useTranslation(LAYOUT_NS);
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const options = [
    { value: 'light', icon: Sun, label: t(keys.lightMode) },
    { value: 'dark', icon: Moon, label: t(keys.darkMode) },
  ] as const;
  return (
    <div className="text-body text-muted-foreground mt-1 flex min-h-11 items-center gap-2.5 px-3 font-semibold">
      <Moon className="size-4.5 flex-none" aria-hidden />
      <span className="flex-1">{t(keys.theme)}</span>
      <fieldset
        aria-label={t(keys.theme)}
        data-slot="pill"
        className="bg-muted m-0 flex min-w-0 flex-none items-center gap-0.5 rounded-full border p-1"
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="menuitemradio"
            tabIndex={-1}
            aria-label={option.label}
            title={option.label}
            aria-checked={theme === option.value}
            onClick={() => setTheme(option.value)}
            data-testid={`account-menu-theme-${option.value}`}
            data-slot="pill"
            className={cn(
              'flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors',
              theme === option.value
                ? 'bg-card text-foreground shadow-(--elevation-control)'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <option.icon className="size-4" aria-hidden />
          </button>
        ))}
      </fieldset>
    </div>
  );
}

/**
 * "Show Getting started" (#31): only while that card is hidden for the account in use, so its
 * "It's in Help any time" holds, after a sign-out too: magnozy-be says whether onboarding is
 * finished. Choosing it opens Automations with the card back.
 */
function ShowGettingStartedItem({ onShow }: { onShow: () => void }) {
  const { t } = useTranslation(LAYOUT_NS);
  const navigate = useNavigate();
  const slug = useOrganizationStore((state) => state.organizationSlug);
  const accountId = useChannelAccounts().current?.id ?? null;
  const onboarded = useMeContext().data?.user.onboardingCompleted === true;
  const hidden = useGettingStartedHidden(accountId);
  const setHidden = useGettingStartedStore((state) => state.setHidden);
  if (!(onboarded && hidden) || accountId === null || slug === null) return null;
  return (
    <ShellMenuItem
      icon={Compass}
      label={t(SHOW_GETTING_STARTED_KEY)}
      testId="you-menu-getting-started"
      onSelect={() => {
        onShow();
        setHidden(accountId, false);
        void navigate({ href: `/organization/${slug}/automations` });
      }}
    />
  );
}

/**
 * The You avatar (H:6684–6685): one initial in the display face, 800, on mint —
 * 32px / 14px on the button, 40px / 16px in the menu's header.
 */
function YouAvatar({ initial, size }: { initial: string; size: 'button' | 'header' }) {
  return (
    <span
      aria-hidden
      data-slot="pill"
      data-testid="you-avatar"
      className={cn(
        'font-heading inline-flex flex-none items-center justify-center rounded-full leading-none font-extrabold',
        TONE_CLASSES.mint.surface,
        size === 'button' ? 'size-8 text-sm' : 'size-10 text-base',
      )}
    >
      {initial}
    </span>
  );
}

/**
 * The You button (top right, 44×44, a 32px avatar on mint) and its menu: a
 * popover from `md` (300 wide, H:1856), a bottom sheet on a phone (D3).
 * Header (avatar, name, email) · Profile · Security · Email notifications ·
 * Theme · Appearance & language · Help and shortcuts · Show Getting started (while hidden, #31) · Report a bug (D30) ·
 * Sign out (`arrow-right`, muted like every row — H:6687).
 */
export function YouMenu() {
  const { t } = useTranslation(LAYOUT_NS);
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [open, setOpen] = useState(false);
  const desktop = useMediaQuery(MEDIA_QUERIES.desktop);
  // The first non-empty of name and email ('' falls through too), else the fallback.
  const name = [user?.name, user?.email].find(Boolean) ?? t(LAYOUT_KEYS.app.userFallback);
  // The email line, unless the name already is the email (no display name yet).
  const email = user?.email && user.email !== name ? user.email : null;
  // One letter, as the design draws it (H:6684): the first of the initials.
  const initial = personInitials(name).slice(0, 1);

  const run = (action: () => void) => () => {
    setOpen(false);
    action();
  };
  const openSettings = (section: AccountSettingsSection) =>
    void navigate({ to: '.', hash: settingsHash('account', section) });

  return (
    <ResponsivePopover
      open={open}
      onOpenChange={setOpen}
      label={t(keys.you)}
      testId="account-menu"
      menu
      trigger={
        <button
          type="button"
          aria-label={t(keys.youLabel, { name })}
          data-testid="user-menu-trigger"
          className="hover:bg-muted flex size-11 flex-none cursor-pointer items-center justify-center rounded-lg transition-colors"
        >
          <YouAvatar initial={initial} size="button" />
        </button>
      }
    >
      <div className="flex items-center gap-3 p-2" data-testid="account-menu-identity">
        <YouAvatar initial={initial} size="header" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[0.90625rem] font-bold">{name}</span>
          {email ? (
            <span className="text-muted-foreground text-caption truncate">{email}</span>
          ) : null}
        </span>
      </div>
      <ShellMenuDivider />
      {SETTINGS_ROWS.filter(({ section }) =>
        isSettingsModuleEnabled({ scope: 'account', section }),
      ).map((row) => (
        <ShellMenuItem
          key={row.section}
          icon={row.icon}
          label={t(row.labelKey)}
          testId={row.testId}
          onSelect={run(() => openSettings(row.section))}
        />
      ))}
      {/* A theme-locked deployment (`VITE_THEME_LOCK`) pins the mode. */}
      {platformConfig.themeLock ? null : <ThemeRow />}
      <ShellMenuItem
        icon={Palette}
        label={t(LAYOUT_KEYS.app.sectionBar.appearanceLanguage)}
        testId="account-menu-appearance"
        onSelect={run(() => openSettings('appearance'))}
      />
      <ShellMenuItem
        icon={CircleHelp}
        label={t(keys.helpShortcuts)}
        testId="account-menu-shortcuts"
        onSelect={run(() =>
          // shell.md: Help is a toast, not a sheet ("…Press ? for shortcuts"). There is
          // no help centre to open yet, so the toast says so; with a keyboard (desktop)
          // it carries "Shortcuts" for the list `?` opens. A phone gets the line alone.
          notify.info(t(desktop ? keys.helpToastDesktop : keys.helpToastPhone), {
            id: 'you-menu-help',
            ...(desktop
              ? {
                  action: {
                    label: t(keys.helpToastShortcuts),
                    onClick: () => useUIStore.getState().setShortcutsOpen(true),
                  },
                }
              : {}),
          }),
        )}
      />
      <ShowGettingStartedItem onShow={() => setOpen(false)} />
      <ShellMenuItem
        icon={Bug}
        label={t(keys.reportBug)}
        testId="you-menu-report-bug"
        onSelect={run(() => useUIStore.getState().setBugReportOpen(true))}
      />
      <ShellMenuItem
        icon={ArrowRight}
        iconClassName="rtl:-scale-x-100"
        label={t(keys.signOut)}
        testId="logout-button"
        onSelect={run(() => void logout({ reason: 'logout' }))}
      />
    </ResponsivePopover>
  );
}
