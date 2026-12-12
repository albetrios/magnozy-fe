import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import type * as AppearanceApiModule from '@/shared/components/SettingsModal/account/appearance/appearance-api.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string) => i18n.t(key, { ns: SETTINGS_NS, lng: 'en' });

const K = SETTINGS_KEYS.panels.appearance;

const { saveDarkModeMock, notifyErrorMock } = vi.hoisted(() => ({
  saveDarkModeMock: vi.fn(),
  notifyErrorMock: vi.fn(),
}));

vi.mock(
  '@/shared/components/SettingsModal/account/appearance/appearance-api.ts',
  async (importOriginal) => ({
    ...(await importOriginal<typeof AppearanceApiModule>()),
    saveDarkMode: saveDarkModeMock,
  }),
);
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { error: notifyErrorMock, success: vi.fn(), info: vi.fn() },
}));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({ data: undefined }),
}));
// The locale cards have their own suites; here they only have to be on the page.
vi.mock('@/shared/components/LanguagePrefsCard/index.ts', () => ({
  LanguagePrefsCard: () => <div data-testid="language-prefs-card" />,
}));
vi.mock('@/shared/components/DateTimePrefsCard/index.ts', () => ({
  DateTimePrefsCard: () => <div data-testid="datetime-prefs-card" />,
}));
vi.mock('@/shared/components/MoneyPrefsCard/index.ts', () => ({
  MoneyPrefsCard: () => <div data-testid="money-prefs-card" />,
}));

import { AccountAppearancePanel } from './AccountAppearancePanel.tsx';

beforeEach(() => {
  vi.resetAllMocks();
  saveDarkModeMock.mockResolvedValue(undefined);
  useThemeStore.setState({ theme: 'light', reduceMotion: false });
});

describe('AccountAppearancePanel', () => {
  it('renders the theme cards, motion switch and locale cards', async () => {
    const { container } = render(<AccountAppearancePanel />);
    const group = screen.getByRole('group', { name: copy(K.themeGroup) });
    expect(group).toBeInTheDocument();
    expect(screen.getByTestId('appearance-theme-light')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByTestId('appearance-theme-dark')).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByTestId('language-prefs-card')).toBeInTheDocument();
    expect(screen.getByTestId('datetime-prefs-card')).toBeInTheDocument();
    expect(screen.getByTestId('money-prefs-card')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('switches to Dark and saves it to the account', async () => {
    const user = userEvent.setup();
    render(<AccountAppearancePanel />);
    await user.click(screen.getByTestId('appearance-theme-dark'));
    expect(useThemeStore.getState().theme).toBe('dark');
    expect(saveDarkModeMock).toHaveBeenCalledWith(true);
    expect(screen.getByTestId('appearance-theme-dark')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('keeps System on this device only', async () => {
    const user = userEvent.setup();
    render(<AccountAppearancePanel />);
    await user.click(screen.getByTestId('appearance-theme-system'));
    expect(useThemeStore.getState().theme).toBe('system');
    expect(saveDarkModeMock).not.toHaveBeenCalled();
  });

  it('does nothing when the current theme is picked again', async () => {
    const user = userEvent.setup();
    render(<AccountAppearancePanel />);
    await user.click(screen.getByTestId('appearance-theme-light'));
    expect(saveDarkModeMock).not.toHaveBeenCalled();
  });

  it('reports a failed save', async () => {
    saveDarkModeMock.mockRejectedValue(new Error('offline'));
    const user = userEvent.setup();
    render(<AccountAppearancePanel />);
    await user.click(screen.getByTestId('appearance-theme-dark'));
    await waitFor(() => expect(notifyErrorMock).toHaveBeenCalledWith(copy(K.saveFailed)));
  });

  it('toggles Reduce motion', async () => {
    const user = userEvent.setup();
    render(<AccountAppearancePanel />);
    const toggle = screen.getByRole('switch', { name: copy(K.reduceMotion) });
    await user.click(toggle);
    expect(useThemeStore.getState().reduceMotion).toBe(true);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });
});
