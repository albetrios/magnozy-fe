import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { applyTheme } from '@/shared/theme/index.ts';

type Mode = 'light' | 'dark' | 'system';

const MODES: readonly string[] = ['light', 'dark', 'system'] satisfies readonly Mode[];

interface ThemeStore {
  /** Light/dark mode. */
  theme: Mode;
  setTheme: (theme: Mode) => void;
  /**
   * The in-app "Reduce motion" switch (Settings → Appearance, D62), on this
   * device. Reduced motion is this OR the OS setting: on, it puts
   * `data-reduce-motion` on <html>, which `index.css` and
   * `prefersReducedMotion()` read beside `prefers-reduced-motion`.
   */
  reduceMotion: boolean;
  setReduceMotion: (reduceMotion: boolean) => void;
  /**
   * The account's Light (`false`) or Dark (`true`) as this device last read it
   * (`GET /users/me/settings` › `is_dark_mode_enabled`), or `null` when it never
   * has — what tells a pick made on another device from the one this device
   * already followed.
   */
  accountDarkMode: boolean | null;
  /** Follow the account's Light or Dark at a session start — {@link accountModeToFollow}. */
  syncAccountDarkMode: (isDarkModeEnabled: boolean | null) => void;
}

/**
 * The persisted mode, or the default — light, the design's default — for
 * anything else: a missing value, a corrupt one, or a payload from a build that
 * never had this key.
 */
function readMode(persisted: unknown): Mode {
  const theme =
    persisted && typeof persisted === 'object'
      ? (persisted as { theme?: unknown }).theme
      : undefined;
  return typeof theme === 'string' && MODES.includes(theme) ? (theme as Mode) : 'light';
}

/**
 * The resolved palette the retired generated looks left for the boot script
 * (`theme-boot-vars`). Nothing reads it any more; cleared once, with the
 * migration that retires the looks.
 */
const RETIRED_BOOT_SNAPSHOT_KEY = 'theme-boot-vars';

function dropRetiredBootSnapshot(): void {
  try {
    localStorage.removeItem(RETIRED_BOOT_SNAPSHOT_KEY);
  } catch {
    // Storage unavailable (private mode): nothing was written there either.
  }
}

/** The persisted Reduce motion switch, or off for anything that is not `true`. */
function readReduceMotion(persisted: unknown): boolean {
  return (
    !!persisted &&
    typeof persisted === 'object' &&
    (persisted as { reduceMotion?: unknown }).reduceMotion === true
  );
}

/** The persisted account value, or `null` for anything that is not a boolean. */
function readAccountDarkMode(persisted: unknown): boolean | null {
  const value =
    persisted && typeof persisted === 'object'
      ? (persisted as { accountDarkMode?: unknown }).accountDarkMode
      : undefined;
  return typeof value === 'boolean' ? value : null;
}

/**
 * The mode this device takes from the account's Light or Dark at a session
 * start (#34, D9), or `null` to keep its own.
 *
 * @remarks
 * - **System stays per device** — it has nothing to save, so the account never
 *   overrides it; nor does an answer without the field (`null`).
 * - **Only a change is followed.** The account's value is taken when it differs
 *   from the one this device last read: a pick saved on another device reaches
 *   this one, and a mode picked here and not saved (the Account menu, ⌘K) is not
 *   undone at every load.
 * - **A device that never read it follows only Dark**: magnozy-be answers
 *   `false` for an account that never picked, so Light there may be no pick at all.
 */
export function accountModeToFollow({
  theme,
  accountDarkMode,
  isDarkModeEnabled,
}: {
  theme: Mode;
  accountDarkMode: boolean | null;
  isDarkModeEnabled: boolean | null;
}): Mode | null {
  if (isDarkModeEnabled === null || theme === 'system') return null;
  const changed =
    accountDarkMode === null ? isDarkModeEnabled : isDarkModeEnabled !== accountDarkMode;
  if (!changed) return null;
  const mode: Mode = isDarkModeEnabled ? 'dark' : 'light';
  return mode === theme ? null : mode;
}

function applyReduceMotion(reduceMotion: boolean) {
  const root = document.documentElement;
  if (reduceMotion) root.setAttribute('data-reduce-motion', '');
  else root.removeAttribute('data-reduce-motion');
}

function applyMode(theme: Mode) {
  const root = document.documentElement;
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (theme === 'dark' || (theme === 'system' && systemDark)) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

/**
 * The mode — light, dark or the OS's — over the app's one look. Persisted on
 * the device (`theme-preference`); `public/theme-init.js` applies the same mode
 * and look before first paint, so the boot never flashes the other one. A
 * session start follows the account's Light or Dark once
 * (`account-theme-follow.ts` → {@link accountModeToFollow}).
 */
export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'light',
      setTheme: (theme) => {
        applyMode(theme);
        set({ theme });
      },
      reduceMotion: false,
      setReduceMotion: (reduceMotion) => {
        applyReduceMotion(reduceMotion);
        set({ reduceMotion });
      },
      accountDarkMode: null,
      syncAccountDarkMode: (isDarkModeEnabled) => {
        if (isDarkModeEnabled === null) return;
        const { theme, accountDarkMode } = get();
        const mode = accountModeToFollow({ theme, accountDarkMode, isDarkModeEnabled });
        if (mode) applyMode(mode);
        set({ accountDarkMode: isDarkModeEnabled, ...(mode ? { theme: mode } : {}) });
      },
    }),
    {
      name: 'theme-preference',
      // v8 retires the Appearance studio: presets, the generated look and its
      // seed, base colour, menu style, icon weight / colour / library and the
      // content width are no longer the user's to pick. Only the mode survives
      // the migration; every other field an earlier build saved is dropped, so
      // no old value can reach the page.
      // v9 adds the device's Reduce motion switch (D62), off unless saved on.
      version: 9,
      migrate: (persisted) => {
        dropRetiredBootSnapshot();
        return {
          theme: readMode(persisted),
          reduceMotion: readReduceMotion(persisted),
        } as ThemeStore;
      },
      // A stored mode outside the three (a hand edit, a corrupt write) falls
      // back to light instead of reaching the page.
      merge: (persisted, current) => ({
        ...current,
        theme: readMode(persisted),
        reduceMotion: readReduceMotion(persisted),
        accountDarkMode: readAccountDarkMode(persisted),
      }),
      partialize: (state) => ({
        theme: state.theme,
        reduceMotion: state.reduceMotion,
        accountDarkMode: state.accountDarkMode,
      }),
      onRehydrateStorage: () => (state) => {
        applyMode(state?.theme ?? 'light');
        applyReduceMotion(state?.reduceMotion ?? false);
        applyTheme();
      },
    },
  ),
);

// Listen for system theme changes with proper cleanup via AbortController
const themeListenerController = new AbortController();

if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const handler = () => {
    if (useThemeStore.getState().theme !== 'system') return;
    applyMode('system');
  };

  mediaQuery.addEventListener('change', handler, {
    signal: themeListenerController.signal,
  });

  // Cleanup on HMR
  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      themeListenerController.abort();
    });
  }
}
