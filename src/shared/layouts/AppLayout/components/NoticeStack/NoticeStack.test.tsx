import { screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthUser } from '@/shared/auth/types.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { NoticeStack } from './NoticeStack.tsx';

const { meContextMock } = vi.hoisted(() => ({ meContextMock: vi.fn() }));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({ useMeContext: meContextMock }));
// The setup notice reads the workspace's accounts; one is connected here.
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({
  listChannelAccounts: async () => [
    {
      id: 'cha_1',
      handle: 'nora',
      status: 'connected',
      connectionId: 'chc_1',
      pictureUrl: null,
    },
  ],
}));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

beforeEach(() => {
  vi.resetAllMocks();
  meContextMock.mockReturnValue({ data: undefined });
  useAuthStore.setState({
    user: { id: 'usr_me', email: 'owner@elsewhere.com', role: 'user' } as AuthUser,
  });
  useOrganizationStore.getState().setOrganization('org_test', 'acme');
});
afterEach(() => {
  useAuthStore.setState({ user: null });
});

describe('NoticeStack', () => {
  it('shows nothing without a notice', async () => {
    renderWithProviders(<NoticeStack />);
    expect(screen.queryByTestId('email-verify-banner')).toBeNull();
  });

  it('draws the email notice as a pill', async () => {
    meContextMock.mockReturnValue({
      data: { user: { isEmailVerified: false, email: 'riya@acme.test' } },
    });
    renderWithProviders(<NoticeStack />);
    const pill = await screen.findByTestId('email-verify-banner');
    expect(pill).toHaveAttribute('data-slot', 'notice-pill');
  });
});
