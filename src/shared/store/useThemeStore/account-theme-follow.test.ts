import { waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as UserSettingsApiModule from '@/shared/api/user-settings-api.ts';

const { fetchUserSettingsMock, platformOverrides } = vi.hoisted(() => ({
  fetchUserSettingsMock: vi.fn(),
  platformOverrides: { themeLock: false },
}));
vi.mock('@/shared/api/user-settings-api.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof UserSettingsApiModule>()),
  fetchUserSettings: fetchUserSettingsMock,
}));
vi.mock('@/core/config/env.ts', async (importOriginal) => {
  const actual = await importOriginal<{ platformConfig: Record<string, unknown> }>();
  return {
    ...actual,
    platformConfig: {
      ...actual.platformConfig,
      get themeLock() {
        return platformOverrides.themeLock;
      },
    },
  };
});

import { queryClient } from '@/core/http/queryClient.ts';
import { userSettingsQueryKeys } from '@/shared/api/user-settings-api.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';

import { startAccountThemeFollow } from './account-theme-follow.ts';
import { useThemeStore } from './useThemeStore.ts';

const ADA = { id: 'usr_ada', email: 'ada@example.test', role: 'user' };
const GRACE = { id: 'usr_grace', email: 'grace@example.test', role: 'user' };

let stop: () => void = () => undefined;

function signIn(user: typeof ADA) {
  useAuthStore.getState().setUser(user);
}

function accountSays(isDarkModeEnabled: boolean | null) {
  fetchUserSettingsMock.mockResolvedValue({ signInWorkspaceId: null, isDarkModeEnabled });
}

beforeEach(() => {
  fetchUserSettingsMock.mockReset();
  platformOverrides.themeLock = false;
  queryClient.clear();
  useAuthStore.getState().clearAuth();
  useThemeStore.setState({ theme: 'light', accountDarkMode: null });
  document.documentElement.classList.remove('dark');
});

afterEach(() => {
  stop();
  localStorage.removeItem('theme-preference');
});

describe('startAccountThemeFollow', () => {
  it('a sign-in on a new browser opens in the account’s Dark', async () => {
    accountSays(true);
    stop = startAccountThemeFollow();

    signIn(ADA);

    await waitFor(() => expect(useThemeStore.getState().theme).toBe('dark'));
    expect(document.documentElement).toHaveClass('dark');
    expect(fetchUserSettingsMock).toHaveBeenCalledTimes(1);
  });

  it('follows a session that was already up when it started (a restored load)', async () => {
    accountSays(true);
    signIn(ADA);

    stop = startAccountThemeFollow();

    await waitFor(() => expect(useThemeStore.getState().theme).toBe('dark'));
  });

  it('reads once per session start, not on every token refresh', async () => {
    accountSays(true);
    stop = startAccountThemeFollow();
    signIn(ADA);
    await waitFor(() => expect(useThemeStore.getState().theme).toBe('dark'));

    // A refresh sets the same user again; the person then picks Light here.
    signIn({ ...ADA });
    useThemeStore.getState().setTheme('light');
    signIn({ ...ADA });

    await Promise.resolve();
    expect(fetchUserSettingsMock).toHaveBeenCalledTimes(1);
    expect(useThemeStore.getState().theme).toBe('light');
  });

  it('reads again at the next sign-in', async () => {
    accountSays(false);
    stop = startAccountThemeFollow();
    signIn(ADA);
    await waitFor(() => expect(useThemeStore.getState().accountDarkMode).toBe(false));

    useAuthStore.getState().clearAuth();
    queryClient.clear();
    accountSays(true);
    signIn(GRACE);

    await waitFor(() => expect(useThemeStore.getState().theme).toBe('dark'));
    expect(fetchUserSettingsMock).toHaveBeenCalledTimes(2);
  });

  it('sends no second request when the settings are already loaded', async () => {
    queryClient.setQueryData(userSettingsQueryKeys.settings(), {
      signInWorkspaceId: 'org_acme',
      isDarkModeEnabled: true,
    });
    stop = startAccountThemeFollow();

    signIn(ADA);

    await waitFor(() => expect(useThemeStore.getState().theme).toBe('dark'));
    expect(fetchUserSettingsMock).not.toHaveBeenCalled();
  });

  it('leaves a device that follows the system as it is', async () => {
    accountSays(true);
    useThemeStore.setState({ theme: 'system' });
    stop = startAccountThemeFollow();

    signIn(ADA);

    await waitFor(() => expect(useThemeStore.getState().accountDarkMode).toBe(true));
    expect(useThemeStore.getState().theme).toBe('system');
  });

  it('changes nothing when the account has no theme to give', async () => {
    accountSays(null);
    useThemeStore.setState({ theme: 'dark' });
    stop = startAccountThemeFollow();

    signIn(ADA);

    await waitFor(() => expect(useThemeStore.getState().accountDarkMode).toBeNull());
    await waitFor(() =>
      expect(queryClient.getQueryData(userSettingsQueryKeys.settings())).toBeDefined(),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(useThemeStore.getState().theme).toBe('dark');
  });

  it('keeps this device’s mode when the read fails', async () => {
    fetchUserSettingsMock.mockRejectedValue(new Error('offline'));
    stop = startAccountThemeFollow();

    signIn(ADA);

    await waitFor(() => expect(fetchUserSettingsMock).toHaveBeenCalled());
    await Promise.resolve();
    expect(useThemeStore.getState().theme).toBe('light');
  });

  it('drops an answer that lands after a sign-out', async () => {
    const answers: ((value: unknown) => void)[] = [];
    fetchUserSettingsMock.mockReturnValue(
      new Promise((resolve) => {
        answers.push(resolve);
      }),
    );
    stop = startAccountThemeFollow();
    signIn(ADA);
    useAuthStore.getState().clearAuth();

    answers[0]?.({ signInWorkspaceId: null, isDarkModeEnabled: true });
    await waitFor(() =>
      expect(queryClient.getQueryData(userSettingsQueryKeys.settings())).toBeDefined(),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(useThemeStore.getState().theme).toBe('light');
    expect(useThemeStore.getState().accountDarkMode).toBeNull();
  });

  it('reads nothing on a theme-locked deployment', async () => {
    platformOverrides.themeLock = true;
    accountSays(true);
    stop = startAccountThemeFollow();

    signIn(ADA);

    await Promise.resolve();
    expect(fetchUserSettingsMock).not.toHaveBeenCalled();
    expect(useThemeStore.getState().theme).toBe('light');
  });
});
