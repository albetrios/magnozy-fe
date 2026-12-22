import { waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { accountModeToFollow, useThemeStore } from './useThemeStore.ts';

/** A v7 save from the retired studio: a generated look, every orthogonal axis set. */
const STUDIO_SAVE = {
  state: {
    theme: 'dark',
    preset: 'custom',
    customTheme: {
      hue: 12,
      chartHue: 190,
      bodyFontId: 'serif',
      headingFontId: 'mono',
      radiusId: 'sharp',
      densityId: 'compact',
      motionId: 'calm',
      elevationId: 'floating',
      contrastId: 'amoled',
      harmonyId: 'split',
      intensityId: 'max',
      separationId: 'shadow',
      shapeId: 'sharp',
      typeScaleId: 'grand',
      focusId: 'glow',
    },
    baseId: 'olive',
    menu: 'glass',
    iconWeight: 'bold',
    iconColor: 'primary',
    iconLibrary: 'phosphor',
    seed: 4242,
    layoutWidth: 'reading',
  },
  version: 7,
};

beforeEach(() => {
  useThemeStore.setState({ theme: 'light', reduceMotion: false, accountDarkMode: null });
  const root = document.documentElement;
  root.classList.remove('dark');
  delete root.dataset.theme;
  root.removeAttribute('data-reduce-motion');
});

afterEach(() => {
  localStorage.removeItem('theme-preference');
  localStorage.removeItem('theme-boot-vars');
});

describe('useThemeStore — the mode over the one look', () => {
  it('starts light, the design’s default', () => {
    expect(useThemeStore.getInitialState().theme).toBe('light');
  });

  it('holds only the mode — no presets, looks, seeds or axes', () => {
    const state = useThemeStore.getState() as unknown as Record<string, unknown>;
    for (const retired of [
      'preset',
      'customTheme',
      'baseId',
      'menu',
      'iconWeight',
      'iconColor',
      'iconLibrary',
      'seed',
      'layoutWidth',
      'setPreset',
      'updateLook',
      'applyThemeSeed',
      'shuffleTheme',
    ]) {
      expect(state, retired).not.toHaveProperty(retired);
    }
  });

  it('dark mode adds the .dark class; light removes it', () => {
    useThemeStore.getState().setTheme('dark');
    expect(useThemeStore.getState().theme).toBe('dark');
    expect(document.documentElement).toHaveClass('dark');

    useThemeStore.getState().setTheme('light');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('system mode follows the OS preference', () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      ...original(query),
      matches: query.includes('dark'),
    })) as typeof window.matchMedia;
    try {
      useThemeStore.getState().setTheme('system');
      expect(document.documentElement).toHaveClass('dark');
    } finally {
      window.matchMedia = original;
    }
  });

  it('switching the mode sets no inline token', () => {
    useThemeStore.getState().setTheme('dark');
    expect(document.documentElement.getAttribute('style') ?? '').toBe('');
  });
});

describe('useThemeStore — persistence and the studio’s retirement (v9)', () => {
  it('persists the mode, the Reduce motion switch and the account’s last mode, nothing else', () => {
    const partialize = useThemeStore.persist.getOptions().partialize;
    expect(partialize?.(useThemeStore.getState())).toEqual({
      theme: 'light',
      reduceMotion: false,
      accountDarkMode: null,
    });
  });

  it('migrating any earlier save keeps the mode and drops everything else', () => {
    const migrate = useThemeStore.persist.getOptions().migrate;
    expect(migrate?.(STUDIO_SAVE.state, 7)).toEqual({
      theme: 'dark',
      reduceMotion: false,
    });
    expect(migrate?.({ theme: 'system', toastVariant: 2 }, 3)).toEqual({
      theme: 'system',
      reduceMotion: false,
    });
  });

  it('an old save can’t crash it: a missing, corrupt or foreign mode is light', () => {
    const migrate = useThemeStore.persist.getOptions().migrate;
    const light = { theme: 'light', reduceMotion: false };
    expect(migrate?.(null, 1)).toEqual(light);
    expect(migrate?.('not-an-object', 2)).toEqual(light);
    expect(migrate?.({ theme: 'blue' }, 5)).toEqual(light);
    expect(migrate?.({ theme: 42, reduceMotion: 'yes' }, 6)).toEqual(light);
  });

  it('a stored v7 studio look loads as its mode alone, on the one look, saved as v9', async () => {
    localStorage.setItem('theme-preference', JSON.stringify(STUDIO_SAVE));
    // The resolved palette the generated looks left for the boot script.
    localStorage.setItem('theme-boot-vars', JSON.stringify({ preset: 'custom' }));

    await useThemeStore.persist.rehydrate();

    expect(useThemeStore.getState().theme).toBe('dark');
    const root = document.documentElement;
    expect(root).toHaveClass('dark');
    expect(root.dataset.theme).toBe('magnozy-aubergine-pastel');
    // None of the look's axes reached the page.
    for (const axis of ['base', 'menu', 'iconColor', 'shape', 'elevation', 'focus']) {
      expect(root.dataset, axis).not.toHaveProperty(axis);
    }
    expect(root.getAttribute('style') ?? '').toBe('');

    const stored = JSON.parse(localStorage.getItem('theme-preference') ?? '{}');
    expect(stored).toEqual({
      state: { theme: 'dark', reduceMotion: false, accountDarkMode: null },
      version: 9,
    });
    expect(localStorage.getItem('theme-boot-vars')).toBeNull();
  });

  it('a current save with a mode outside the three falls back to light', async () => {
    localStorage.setItem(
      'theme-preference',
      JSON.stringify({ state: { theme: 'sepia' }, version: 9 }),
    );

    await useThemeStore.persist.rehydrate();

    expect(useThemeStore.getState().theme).toBe('light');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('rehydrating puts the one look on the document', () => {
    const onRehydrate = useThemeStore.persist.getOptions().onRehydrateStorage;
    const apply = onRehydrate?.(useThemeStore.getState());

    apply?.({ ...useThemeStore.getState(), theme: 'light' });

    expect(document.documentElement.dataset.theme).toBe('magnozy-aubergine-pastel');
  });
});

describe('useThemeStore — Reduce motion (D62)', () => {
  it('is off by default', () => {
    expect(useThemeStore.getState().reduceMotion).toBe(false);
    expect(document.documentElement).not.toHaveAttribute('data-reduce-motion');
  });

  it('turning it on and off sets and clears the <html> flag', () => {
    useThemeStore.getState().setReduceMotion(true);
    expect(document.documentElement).toHaveAttribute('data-reduce-motion');
    useThemeStore.getState().setReduceMotion(false);
    expect(document.documentElement).not.toHaveAttribute('data-reduce-motion');
  });

  it('a saved switch is put back on the document when the store rehydrates', async () => {
    localStorage.setItem(
      'theme-preference',
      JSON.stringify({ state: { theme: 'light', reduceMotion: true }, version: 9 }),
    );
    await useThemeStore.persist.rehydrate();
    expect(useThemeStore.getState().reduceMotion).toBe(true);
    expect(document.documentElement).toHaveAttribute('data-reduce-motion');
  });
});

const ADA = 'usr_ada';
const GRACE = 'usr_grace';

/** What a session start hands the store for one person. */
function sync(userId: string, isDarkModeEnabled: boolean | null) {
  useThemeStore.getState().syncAccountDarkMode({ userId, isDarkModeEnabled });
}

describe('useThemeStore — the account’s Light or Dark at a session start (#34)', () => {
  it('a new device takes the account’s Dark', () => {
    sync(ADA, true);

    expect(useThemeStore.getState().theme).toBe('dark');
    expect(useThemeStore.getState().accountDarkMode).toEqual({
      userId: ADA,
      value: true,
    });
    expect(document.documentElement).toHaveClass('dark');
  });

  it('a device set to System keeps the system theme, and remembers the account’s', () => {
    useThemeStore.setState({ theme: 'system' });

    sync(ADA, true);

    expect(useThemeStore.getState().theme).toBe('system');
    expect(useThemeStore.getState().accountDarkMode).toEqual({
      userId: ADA,
      value: true,
    });
  });

  it('an answer without the field changes nothing', () => {
    useThemeStore.setState({
      theme: 'dark',
      accountDarkMode: { userId: ADA, value: false },
    });

    sync(ADA, null);

    expect(useThemeStore.getState().theme).toBe('dark');
    expect(useThemeStore.getState().accountDarkMode).toEqual({
      userId: ADA,
      value: false,
    });
  });

  it('follows a pick saved on another device, both ways', () => {
    sync(ADA, true);
    expect(useThemeStore.getState().theme).toBe('dark');

    sync(ADA, false);
    expect(useThemeStore.getState().theme).toBe('light');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('does not undo a mode picked here when the account has not changed', () => {
    sync(ADA, true);
    // The Account menu's Light, which saves nothing to the account.
    useThemeStore.getState().setTheme('light');

    sync(ADA, true);

    expect(useThemeStore.getState().theme).toBe('light');
  });

  it('a save noted here is not read back as a pick made elsewhere', () => {
    sync(ADA, false);
    useThemeStore.getState().setTheme('dark');
    useThemeStore.getState().noteAccountDarkMode({ userId: ADA, value: true });
    useThemeStore.getState().setTheme('light');

    sync(ADA, true);

    expect(useThemeStore.getState().theme).toBe('light');
  });

  it('another person’s value on a shared browser reads as never read', () => {
    // Ada (Dark) signs out; Grace, who never picked (false), signs in.
    sync(ADA, true);

    sync(GRACE, false);

    expect(useThemeStore.getState().theme).toBe('dark');
    expect(useThemeStore.getState().accountDarkMode).toEqual({
      userId: GRACE,
      value: false,
    });
  });

  it('persists whose value it is, and reads a missing or malformed one as never read', async () => {
    localStorage.setItem(
      'theme-preference',
      JSON.stringify({
        state: { theme: 'dark', accountDarkMode: { userId: ADA, value: true } },
        version: 9,
      }),
    );
    await useThemeStore.persist.rehydrate();
    expect(useThemeStore.getState().accountDarkMode).toEqual({
      userId: ADA,
      value: true,
    });

    // A v9 save from before the field: absent.
    localStorage.setItem(
      'theme-preference',
      JSON.stringify({ state: { theme: 'dark', reduceMotion: false }, version: 9 }),
    );
    await useThemeStore.persist.rehydrate();
    expect(useThemeStore.getState().accountDarkMode).toBeNull();

    for (const malformed of ['yes', true, { userId: ADA }, { userId: 7, value: true }]) {
      localStorage.setItem(
        'theme-preference',
        JSON.stringify({
          state: { theme: 'dark', accountDarkMode: malformed },
          version: 9,
        }),
      );
      await useThemeStore.persist.rehydrate();
      expect(
        useThemeStore.getState().accountDarkMode,
        JSON.stringify(malformed),
      ).toBeNull();
    }
  });
});

describe('useThemeStore — another tab', () => {
  it('takes a change another tab wrote, so a stale copy is never written back', async () => {
    sync(ADA, false);
    // Another tab followed the account's Dark and wrote it.
    localStorage.setItem(
      'theme-preference',
      JSON.stringify({
        state: {
          theme: 'dark',
          reduceMotion: false,
          accountDarkMode: { userId: ADA, value: true },
        },
        version: 9,
      }),
    );

    window.dispatchEvent(new StorageEvent('storage', { key: 'theme-preference' }));

    await waitFor(() => expect(useThemeStore.getState().theme).toBe('dark'));
    expect(useThemeStore.getState().accountDarkMode).toEqual({
      userId: ADA,
      value: true,
    });
    expect(document.documentElement).toHaveClass('dark');
  });

  it('ignores another key', async () => {
    localStorage.setItem(
      'theme-preference',
      JSON.stringify({ state: { theme: 'dark' }, version: 9 }),
    );

    window.dispatchEvent(new StorageEvent('storage', { key: 'something-else' }));

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(useThemeStore.getState().theme).toBe('light');
  });
});

describe('accountModeToFollow', () => {
  it.each([
    // theme, last read, answer, expected
    ['light', null, true, 'dark'],
    ['dark', null, false, null],
    ['light', null, false, null],
    ['light', false, true, 'dark'],
    ['dark', true, false, 'light'],
    ['dark', true, true, null],
    ['light', true, true, null],
    ['system', null, true, null],
    ['system', false, true, null],
    ['dark', false, null, null],
  ] as const)(
    '%s, last read %s, account %s → %s',
    (theme, lastRead, answer, expected) => {
      expect(accountModeToFollow({ theme, lastRead, isDarkModeEnabled: answer })).toBe(
        expected,
      );
    },
  );
});
