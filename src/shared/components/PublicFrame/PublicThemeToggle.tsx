import { useTranslation } from 'react-i18next';

import { platformConfig } from '@/core/config/env.ts';
import { cn } from '@/lib/utils.ts';
import { Moon, Sun } from '@/shared/icons/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';

const MODES = [
  { value: 'light', icon: Sun, labelKey: LAYOUT_KEYS.app.shell.lightMode },
  { value: 'dark', icon: Moon, labelKey: LAYOUT_KEYS.app.shell.darkMode },
] as const;

/**
 * The signed-out canvas's theme control (sign-in.md "Form column top bar"):
 * a pill holding two 32px buttons, Light and Dark, the active one lifted on
 * the card colour. System stays in Settings › Appearance (D24) — while the
 * stored mode is System neither is pressed, as in the You menu. Plain buttons,
 * no menu chunk, so the status canvas in the entry chunk can carry it too. A
 * theme-locked deployment (`VITE_THEME_LOCK`) renders nothing.
 */
export function PublicThemeToggle({ className }: { className?: string }) {
  const { t } = useTranslation(LAYOUT_NS);
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  if (platformConfig.themeLock) return null;

  return (
    <fieldset
      aria-label={t(LAYOUT_KEYS.app.shell.theme)}
      data-slot="pill"
      data-testid="theme-toggle"
      className={cn(
        // The track is the ink at 6% with the line edge (H:3160 `--line2`), so the card-white
        // thumb of the active mode stands out on the pale canvas.
        'bg-foreground/6 border-border m-0 flex min-w-0 flex-none items-center gap-0.5 rounded-full border p-1',
        className,
      )}
    >
      {MODES.map((mode) => {
        const active = theme === mode.value;
        const label = t(mode.labelKey);
        return (
          <button
            key={mode.value}
            type="button"
            aria-label={label}
            title={label}
            aria-pressed={active}
            onClick={() => setTheme(mode.value)}
            data-testid={`theme-${mode.value}`}
            className={cn(
              'flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors',
              active
                ? 'bg-card text-foreground shadow-(--elevation-control)'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <mode.icon className="size-3.75" aria-hidden />
          </button>
        );
      })}
    </fieldset>
  );
}
