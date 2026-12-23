import { QueryClient } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/auth/service.ts', () => ({ logout: vi.fn(async () => undefined) }));
const notifyInfo = vi.hoisted(() => vi.fn());
vi.mock('@/shared/notify/index.ts', () => ({ notify: { info: notifyInfo } }));
const desktop = vi.hoisted(() => ({ value: true }));
vi.mock('@/shared/hooks/useMediaQuery/index.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useMediaQuery: () => desktop.value,
}));

const navigate = vi.hoisted(() => vi.fn());
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => navigate,
}));
vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({ current: { id: 'cha_1' } }),
}));

// magnozy-be's own flag: whether this person finished onboarding, on any device.
const onboarded = vi.hoisted(() => ({ value: true }));
vi.mock('@/shared/tenancy/me-context.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  fetchMeContext: vi.fn(async () => ({
    user: { id: 'usr_a', onboardingCompleted: onboarded.value },
  })),
}));

import { logout } from '@/shared/auth/service.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useGettingStartedStore } from '@/shared/store/useGettingStartedStore/index.ts';
import { useOnboardingStore } from '@/shared/store/useOnboardingStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';
import { useUIStore } from '@/shared/store/useUIStore/index.ts';
import { meContextQueryKey } from '@/shared/tenancy/me-context.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { YouMenu } from './YouMenu.tsx';

beforeEach(() => {
  useAuthStore.setState({
    user: { id: 'usr_a', email: 'nora@example.com', role: 'user', name: 'Nora Diaz' },
  });
  useUIStore.setState({ bugReportOpen: false, shortcutsOpen: false });
  desktop.value = true;
  notifyInfo.mockReset();
});

async function openMenu(queryClient?: QueryClient) {
  const user = userEvent.setup();
  renderWithProviders(<YouMenu />, { queryClient });
  await user.click(await screen.findByTestId('user-menu-trigger'));
  return user;
}

describe('YouMenu (launch §3.2, D3, D24, D30)', () => {
  it('names the trigger "You: <name>" and shows the header', async () => {
    await openMenu();
    expect(screen.getByTestId('user-menu-trigger')).toHaveAccessibleName(
      'You: Nora Diaz',
    );
    expect(screen.getByText('nora@example.com')).toBeInTheDocument();
  });

  it('offers Light and Dark only (System lives in Settings)', async () => {
    const user = await openMenu();
    expect(screen.queryByTestId('account-menu-theme-system')).toBeNull();
    await user.click(screen.getByTestId('account-menu-theme-dark'));
    expect(useThemeStore.getState().theme).toBe('dark');
  });

  it('opens Report a bug from its row', async () => {
    const user = await openMenu();
    await user.click(screen.getByTestId('you-menu-report-bug'));
    expect(useUIStore.getState().bugReportOpen).toBe(true);
  });

  it('answers Help with a toast whose action opens the shortcuts (shell.md)', async () => {
    const user = await openMenu();
    await user.click(screen.getByTestId('account-menu-shortcuts'));
    expect(useUIStore.getState().shortcutsOpen).toBe(false);
    const [message, options] = notifyInfo.mock.calls[0] as [
      string,
      { action?: { label: string; onClick: () => void } },
    ];
    expect(message).toMatch(/Press \? for shortcuts/);
    options.action?.onClick();
    expect(useUIStore.getState().shortcutsOpen).toBe(true);
  });

  it('gives a phone the help line without the shortcuts action', async () => {
    desktop.value = false;
    const user = await openMenu();
    await user.click(screen.getByTestId('account-menu-shortcuts'));
    const [message, options] = notifyInfo.mock.calls[0] as [string, { action?: unknown }];
    expect(message).toBe('The help centre is on its way');
    expect(options.action).toBeUndefined();
  });

  it('signs out through logout()', async () => {
    const user = await openMenu();
    await user.click(screen.getByTestId('logout-button'));
    expect(logout).toHaveBeenCalledWith({ reason: 'logout' });
  });

  it('shows the email once when there is no display name yet', async () => {
    useAuthStore.setState({
      user: { id: 'usr_b', email: 'sam@example.com', role: 'user', name: '' },
    });
    await openMenu();
    expect(screen.getAllByText('sam@example.com')).toHaveLength(1);
  });

  describe('Show Getting started (#31)', () => {
    beforeEach(() => {
      navigate.mockReset();
      localStorage.clear();
      onboarded.value = true;
      // What every sign-out leaves behind: the wizard's own memory is wiped.
      useOnboardingStore.getState().reset();
      useOrganizationStore.setState({ organizationSlug: 'acme' });
      useGettingStartedStore.setState({ hiddenByAccount: { cha_1: true } });
    });

    it('brings the hidden card back on Automations', async () => {
      const user = await openMenu();
      await user.click(await screen.findByTestId('you-menu-getting-started'));
      expect(useGettingStartedStore.getState().hiddenByAccount.cha_1).toBe(false);
      expect(navigate).toHaveBeenCalledWith({ href: '/organization/acme/automations' });
    });

    it('still offers it after a sign-out and a sign-in on this device', async () => {
      useGettingStartedStore.getState().setHidden('cha_1', true);
      // The next load starts from the device alone.
      useGettingStartedStore.setState({ hiddenByAccount: {} });
      await openMenu();
      expect(await screen.findByTestId('you-menu-getting-started')).toBeVisible();
    });

    it.each([
      ['the card is not hidden for this account', { cha_1: false, cha_2: true }, true],
      ['onboarding is not finished', { cha_1: true }, false],
    ])('is not offered when %s', async (_case, hiddenByAccount, completed) => {
      useGettingStartedStore.setState({ hiddenByAccount });
      onboarded.value = completed;
      const queryClient = new QueryClient();
      await openMenu(queryClient);
      await waitFor(() =>
        expect(queryClient.getQueryData(meContextQueryKey)).toBeDefined(),
      );
      expect(screen.queryByTestId('you-menu-getting-started')).toBeNull();
    });
  });
});
