import { screen } from '@testing-library/react';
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

import { logout } from '@/shared/auth/service.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';
import { useUIStore } from '@/shared/store/useUIStore/index.ts';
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

async function openMenu() {
  const user = userEvent.setup();
  renderWithProviders(<YouMenu />);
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
});
