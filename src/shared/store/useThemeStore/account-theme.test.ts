import { waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as UserSettingsApiModule from '@/shared/api/user-settings-api.ts';

const { fetchUserSettingsMock, saveDarkModeMock, platformOverrides } = vi.hoisted(() => ({
  fetchUserSettingsMock: vi.fn(),
  saveDarkModeMock: vi.fn(),
  platformOverrides: { themeLock: false },
}));
vi.mock('@/shared/api/user-settings-api.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof UserSettingsApiModule>()),
  fetchUserSettings: fetchUserSettingsMock,
  saveDarkMode: saveDarkModeMock,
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
import { HttpError } from '@/shared/errors/HttpError.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';

import { saveAccountTheme, startAccountThemeFollow } from './account-theme.ts';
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

/** A load that restores the same session: the follow starts again, the user already set. */
function reload(): void {
  stop();
  queryClient.clear();
  stop = startAccountThemeFollow();
}

beforeEach(() => {
  fetchUserSettingsMock.mockReset();
  saveDarkModeMock.mockReset();
  saveDarkModeMock.mockResolvedValue(undefined);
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
    await waitFor(() =>
      expect(useThemeStore.getState().accountDarkMode).toEqual({
        userId: 'usr_ada',
        value: false,
      }),
    );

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

    await waitFor(() =>
      expect(useThemeStore.getState().accountDarkMode).toEqual({
        userId: 'usr_ada',
        value: true,
      }),
    );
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
    // A 4xx is never retried (queryClient.ts), so the read settles at once.
    fetchUserSettingsMock.mockRejectedValue(
      new HttpError('Not found', 404, '/api/v1/users/me/settings', 'GET'),
    );
    useThemeStore.setState({ theme: 'dark' });
    stop = startAccountThemeFollow();

    signIn(ADA);

    await waitFor(() =>
      expect(queryClient.getQueryState(userSettingsQueryKeys.settings())?.status).toBe(
        'error',
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(fetchUserSettingsMock).toHaveBeenCalledTimes(1);
    expect(useThemeStore.getState().theme).toBe('dark');
    expect(useThemeStore.getState().accountDarkMode).toBeNull();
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

describe('saveAccountTheme', () => {
  it('saves Light or Dark to the account, and System not at all', async () => {
    signIn(ADA);

    await saveAccountTheme('dark');
    await saveAccountTheme('system');

    expect(saveDarkModeMock).toHaveBeenCalledTimes(1);
    expect(saveDarkModeMock).toHaveBeenCalledWith(true);
  });

  it('a save is what this device last knew, in the store and the shared settings read', async () => {
    signIn(ADA);
    queryClient.setQueryData(userSettingsQueryKeys.settings(), {
      signInWorkspaceId: 'org_acme',
      isDarkModeEnabled: false,
    });

    await saveAccountTheme('dark');

    expect(useThemeStore.getState().accountDarkMode).toEqual({
      userId: 'usr_ada',
      value: true,
    });
    expect(queryClient.getQueryData(userSettingsQueryKeys.settings())).toEqual({
      signInWorkspaceId: 'org_acme',
      isDarkModeEnabled: true,
    });
  });

  it('records nothing when the save fails', async () => {
    signIn(ADA);
    saveDarkModeMock.mockRejectedValue(new Error('offline'));

    await expect(saveAccountTheme('dark')).rejects.toThrow('offline');

    expect(useThemeStore.getState().accountDarkMode).toBeNull();
  });

  it('A reads Light, saves Dark, device B saves Light → A’s next load is Light', async () => {
    accountSays(false);
    stop = startAccountThemeFollow();
    signIn(ADA);
    await waitFor(() =>
      expect(useThemeStore.getState().accountDarkMode?.value).toBe(false),
    );

    useThemeStore.getState().setTheme('dark');
    await saveAccountTheme('dark');
    // Device B saves Light; A loads again.
    accountSays(false);
    reload();

    await waitFor(() => expect(useThemeStore.getState().theme).toBe('light'));
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('A saves Dark, then picks Light from the You menu → a reload keeps Light', async () => {
    accountSays(false);
    stop = startAccountThemeFollow();
    signIn(ADA);
    await waitFor(() =>
      expect(useThemeStore.getState().accountDarkMode?.value).toBe(false),
    );

    useThemeStore.getState().setTheme('dark');
    await saveAccountTheme('dark');
    // The You menu saves nothing to the account.
    useThemeStore.getState().setTheme('light');
    accountSays(true);
    reload();

    await waitFor(() => expect(fetchUserSettingsMock).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(queryClient.getQueryData(userSettingsQueryKeys.settings())).toBeDefined(),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(useThemeStore.getState().theme).toBe('light');
  });
});
