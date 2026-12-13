import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { DateTimePrefsCard } from '@/shared/components/DateTimePrefsCard/index.ts';
import { LanguagePrefsCard } from '@/shared/components/LanguagePrefsCard/index.ts';
import { MoneyPrefsCard } from '@/shared/components/MoneyPrefsCard/index.ts';
import {
  darkModeFor,
  saveDarkMode,
  type ThemeChoice,
} from '@/shared/components/SettingsModal/account/appearance/appearance-api.ts';
import {
  SettingsPageBody,
  SettingsPageSection,
  SettingsRow,
  SettingsRows,
  SettingsSwitch,
  SettingsTile,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { type AppIcon, Monitor, Moon, Sun, Zap } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';

const K = SETTINGS_KEYS.panels.appearance;

const THEMES: { id: ThemeChoice; icon: AppIcon }[] = [
  { id: 'light', icon: Sun },
  { id: 'dark', icon: Moon },
  { id: 'system', icon: Monitor },
];

/**
 * One mini chat preview (H:7616–7619): a top bar, an incoming bubble and an outgoing
 * one, drawn from the theme's own tokens (D66) — the light one pinned to the light
 * ramp, the dark one scoped under `.dark` with the active preset.
 */
function PreviewPane({
  mode,
  className,
}: {
  mode: 'light' | 'dark';
  className?: string;
}) {
  const preset =
    typeof document === 'undefined' ? undefined : document.documentElement.dataset.theme;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative block overflow-hidden',
        // Light under a dark app: the light-pinned scope re-declares the base ramp but
        // not the page tint, so the canvas (#F6F3FA-ish) stands in for it there.
        mode === 'dark' ? 'dark bg-background' : 'bg-background dark:bg-canvas',
        className,
      )}
      data-surface={mode === 'light' ? 'light-pinned' : undefined}
      data-theme={mode === 'dark' ? preset : undefined}
    >
      <span className="bg-card absolute inset-x-2.5 top-2.5 block h-3.5 rounded-sm" />
      {/* The incoming bubble is the design's lavender in both previews (H:7617). */}
      <span
        className={cn(
          'absolute start-2.5 top-9.5 block h-6.5 w-[44%] rounded-md rounded-es-xs',
          // The design's #CDBDFF in both. Light: the solid tone fill, which a dark app
          // keeps pastel (index.css re-declares a full `bg-tone-lavender` to the light
          // values — and its ink to indigo, so the light pane must not paint the ink).
          // Dark: the dark ramp's lavender ink, the same lilac.
          mode === 'dark' ? 'bg-tone-lavender-foreground' : 'bg-tone-lavender',
        )}
      />
      <span className="bg-foreground absolute end-2.5 top-18.5 block h-7.5 w-[54%] rounded-md rounded-ee-xs" />
    </span>
  );
}

function ThemePreview({ id }: { id: ThemeChoice }) {
  const frame = 'block h-29.5 overflow-hidden rounded-md border';
  if (id === 'system') {
    return (
      <span className={cn(frame, 'grid grid-cols-2')}>
        <PreviewPane mode="light" className="h-full" />
        <PreviewPane mode="dark" className="h-full" />
      </span>
    );
  }
  return <PreviewPane mode={id} className={frame} />;
}

/**
 * Settings › Appearance (L43; H:7612–7622, D18): Theme cards Light / Dark / System
 * (System added, D22) — Light and Dark also save to the account, Reduce motion on
 * this device (D62), then the existing locale-preference cards (D18, D51).
 */
export function AccountAppearancePanel() {
  const { t } = useTranslation(SETTINGS_NS);
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const reduceMotion = useThemeStore((s) => s.reduceMotion);
  const setReduceMotion = useThemeStore((s) => s.setReduceMotion);

  const pick = (next: ThemeChoice) => {
    if (next === theme) return;
    setTheme(next);
    const dark = darkModeFor(next);
    if (dark !== null) {
      saveDarkMode(dark).catch(() => notify.error(t(K.saveFailed)));
    }
  };

  return (
    <div data-testid="settings-section-appearance">
      <SettingsSectionHeader section="appearance" />
      <SettingsPageBody>
        <SettingsPageSection title={t(K.themeTitle)} data-testid="appearance-theme">
          <div
            role="group"
            aria-label={t(K.themeGroup)}
            className="mt-3.5 flex flex-wrap gap-3"
          >
            {THEMES.map(({ id, icon: Icon }) => {
              const on = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(id)}
                  data-testid={`appearance-theme-${id}`}
                  className={cn(
                    'bg-card text-foreground flex max-w-80 flex-[1_1_13.75rem] flex-col gap-3 rounded-xl border-2 p-3 text-start transition-[border-color,box-shadow] duration-200',
                    on
                      ? 'border-foreground shadow-[3px_4px_0_var(--color-hard)]'
                      : 'border-border hover:border-border-strong',
                  )}
                >
                  <ThemePreview id={id} />
                  <span className="flex items-center gap-2 text-[0.9375rem] font-semibold">
                    <Icon className="size-4" aria-hidden />
                    {t(SETTINGS_KEYS.nav.values[id])}
                  </span>
                  {id === 'system' ? (
                    <span className="text-muted-foreground -mt-2 text-xs">
                      {t(K.systemHint)}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </SettingsPageSection>

        <SettingsPageSection title={t(K.motionTitle)} data-testid="appearance-motion">
          <SettingsRows>
            <SettingsRow
              tile={<SettingsTile index={3} icon={Zap} />}
              title={t(K.reduceMotion)}
              sub={t(K.reduceMotionSub)}
              actions={
                <SettingsSwitch
                  checked={reduceMotion}
                  onCheckedChange={setReduceMotion}
                  aria-label={t(K.reduceMotion)}
                  data-testid="appearance-reduce-motion"
                />
              }
            />
          </SettingsRows>
        </SettingsPageSection>

        <LanguagePrefsCard />
        <DateTimePrefsCard />
        <MoneyPrefsCard />
      </SettingsPageBody>
    </div>
  );
}
