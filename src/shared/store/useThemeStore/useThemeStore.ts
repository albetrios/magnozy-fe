import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { applyTheme } from '@/shared/theme/index.ts';

/** The mode a device shows: Light, Dark, or whatever the OS asks for. */
export type ThemeMode = 'light' | 'dark' | 'system';

const MODES: readonly string[] = [
  'light',
  'dark',
  'system',
] satisfies readonly ThemeMode[];

/** The device's localStorage key — `public/theme-init.js` reads the same one. */
const THEME_STORAGE_KEY = 'theme-preference';

/** The account's Light (`false`) or Dark (`true`), and whose account it is. */
export interface AccountDarkMode {
  userId: string;
  value: boolean;
}

interface ThemeStore {
  /** Light/dark mode. */
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  /**
   * The in-app "Reduce motion" switch (Settings → Appearance, D62), on this
   * device. Reduced motion is this OR the OS setting: on, it puts
   * `data-reduce-motion` on <html>, which `index.css` and
   * `prefersReducedMotion()` read beside `prefers-reduced-motion`.
   */
  reduceMotion: boolean;
  setReduceMotion: (reduceMotion: boolean) => void;
  /**
   * The account's Light or Dark as this device last read or saved it
   * (`/users/me/settings` › `is_dark_mode_enabled`), with whose account it was,
   * or `null` when it never has — what tells a pick made on another device from
   * the one this device already followed. Another person's value reads as never read.
   */
  accountDarkMode: AccountDarkMode | null;
  /** Follow the account's Light or Dark at a session start — {@link accountModeToFollow}. */
  syncAccountDarkMode: (read: {
    userId: string;
    isDarkModeEnabled: boolean | null;
  }) => void;
  /**
   * Remember a Light or Dark this device just saved to the account, so the next
   * session start does not read it as a pick made elsewhere. Changes no mode.
   */
  noteAccountDarkMode: (saved: AccountDarkMode) => void;
}

/**
 * The persisted mode, or the default — light, the design's default — for
 * anything else: a missing value, a corrupt one, or a payload from a build that
 * never had this key.
 */
function readMode(persisted: unknown): ThemeMode {
  const theme =
    persisted && typeof persisted === 'object'
      ? (persisted as { theme?: unknown }).theme
      : undefined;
  return typeof theme === 'string' && MODES.includes(theme)
    ? (theme as ThemeMode)
    : 'light';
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

/** The persisted account value, or `null` for anything that is not a user's boolean. */
function readAccountDarkMode(persisted: unknown): AccountDarkMode | null {
  const stored =
    persisted && typeof persisted === 'object'
      ? (persisted as { accountDarkMode?: unknown }).accountDarkMode
      : undefined;
  if (!stored || typeof stored !== 'object') return null;
  const { userId, value } = stored as { userId?: unknown; value?: unknown };
  return typeof userId === 'string' && typeof value === 'boolean'
    ? { userId, value }
    : null;
}

/**
 * The mode this device takes from the account's Light or Dark at a session
 * start (#34, D9), or `null` to keep its own.
 *
 * @remarks
 * - **System stays per device** — it has nothing to save, so the account never
 *   overrides it; nor does an answer without the field (`null`).
 * - **Only a change is followed.** The account's value is taken when it differs
 *   from the one this device last read or saved for that person (`lastRead`): a
 *   pick saved on another device reaches this one, and a mode picked here and
 *   not saved (the Account menu, ⌘K) is not undone at every load.
 * - **A device that never read it follows only Dark**: magnozy-be answers
 *   `false` for an account that never picked, so Light there may be no pick at all.
 */
export function accountModeToFollow({
  theme,
  lastRead,
  isDarkModeEnabled,
}: {
  theme: ThemeMode;
  /** The person's value as this device last read or saved it, or `null`. */
  lastRead: boolean | null;
  isDarkModeEnabled: boolean | null;
}): ThemeMode | null {
  if (isDarkModeEnabled === null || theme === 'system') return null;
  const changed = lastRead === null ? isDarkModeEnabled : isDarkModeEnabled !== lastRead;
  if (!changed) return null;
  const mode: ThemeMode = isDarkModeEnabled ? 'dark' : 'light';
  return mode === theme ? null : mode;
}

function applyReduceMotion(reduceMotion: boolean) {
  const root = document.documentElement;
  if (reduceMotion) root.setAttribute('data-reduce-motion', '');
  else root.removeAttribute('data-reduce-motion');
}

function applyMode(theme: ThemeMode) {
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
 * and look before first paint, so the boot never flashes the other one, and
 * another tab's change is taken at once (`storage`). A session start follows
 * the account's Light or Dark once (`account-theme.ts` →
 * {@link accountModeToFollow}).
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
      syncAccountDarkMode: ({ userId, isDarkModeEnabled }) => {
        if (isDarkModeEnabled === null) return;
        const { theme, accountDarkMode } = get();
        const lastRead =
          accountDarkMode?.userId === userId ? accountDarkMode.value : null;
        const mode = accountModeToFollow({ theme, lastRead, isDarkModeEnabled });
        if (mode) applyMode(mode);
        set({
          accountDarkMode: { userId, value: isDarkModeEnabled },
          ...(mode ? { theme: mode } : {}),
        });
      },
      noteAccountDarkMode: (saved) => set({ accountDarkMode: saved }),
    }),
    {
      name: THEME_STORAGE_KEY,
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

  // Another tab wrote the device's theme (a pick, or the account's value it
  // followed): take it, so this tab neither shows a stale mode nor writes its
  // stale copy back over the newer one at its next change.
  window.addEventListener(
    'storage',
    (event) => {
      if (event.key === THEME_STORAGE_KEY) void useThemeStore.persist.rehydrate();
    },
    { signal: themeListenerController.signal },
  );

  // Cleanup on HMR
  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      themeListenerController.abort();
    });
  }
}
