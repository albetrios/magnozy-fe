import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { i18n } from '@/lib/i18n/index.ts';
import builderCopy from '@/locales/en/automationBuilder.json';
import {
  type OnboardingGoal,
  useOnboardingStore,
} from '@/shared/store/useOnboardingStore/index.ts';
import type { MeContext, OrganizationSummary } from '@/shared/tenancy/me-context.ts';

import { useOnboardingWizard } from './useOnboardingWizard.ts';

const { navigateMock, createMock, goLiveMock, accountsMock } = vi.hoisted(() => ({
  accountsMock: vi.fn(),
  navigateMock: vi.fn(() => Promise.resolve()),
  createMock: vi.fn(),
  goLiveMock: vi.fn(() => Promise.resolve()),
}));

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useNavigate: () => navigateMock,
  useSearch: () => ({}),
}));
vi.mock('../../onboarding.api.ts', () => ({
  createOnboardingAutomation: createMock,
  goLiveOnboardingAutomation: goLiveMock,
  listOnboardingAccounts: accountsMock,
}));
const toast = vi.hoisted(() => ({ info: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock('@/shared/notify/index.ts', () => ({ notify: toast }));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({
    data: {
      user: { firstName: 'Nora', email: 'nora@example.com' },
      activeOrganization: { id: 'org_team' },
    } as unknown as MeContext,
    isPending: false,
    isError: false,
  }),
}));
const team = {
  id: 'org_team',
  slug: 'acme',
  name: 'Acme',
  type: 'TEAM',
  status: 'ACTIVE',
} as unknown as OrganizationSummary;
vi.mock('@/shared/tenancy/my-organization-summaries.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useMyOrganizationSummaries: () => ({ data: [team], isPending: false, isError: false }),
}));
vi.mock('@/shared/tenancy/session-context.ts', () => ({
  hydrateSessionContext: () =>
    Promise.resolve({ activeOrganization: { id: 'org_team' } }),
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
);

describe('useOnboardingWizard — going live with the first automation (#16)', () => {
  beforeEach(async () => {
    await i18n.loadNamespaces('onboarding');
    useOnboardingStore.getState().reset();
    navigateMock.mockClear();
    goLiveMock.mockClear();
    accountsMock.mockReset().mockResolvedValue([{ id: 'cha_1', handle: 'nora' }]);
    createMock.mockReset().mockResolvedValue({ id: 'aut_1', name: 'First' });
  });

  const goLive = async (goal: OnboardingGoal | null) => {
    if (goal) useOnboardingStore.getState().patch({ goal });
    const { result } = renderHook(() => useOnboardingWizard(), { wrapper });
    await act(() => result.current.exit('live'));
    expect(createMock).toHaveBeenCalledTimes(1);
  };

  it.each(['comments', 'sell', null] as const)(
    'opens the draft in the builder instead when its words promise a button (%s)',
    async (goal) => {
      await goLive(goal);
      expect(goLiveMock).not.toHaveBeenCalled();
      expect(navigateMock).toHaveBeenCalledWith(
        expect.objectContaining({
          href: '/organization/acme/automations/aut_1/edit',
        }),
      );
    },
  );

  const stepsSent = () =>
    (createMock.mock.lastCall as unknown as [{ steps: Record<string, unknown> }])[0]
      .steps;

  it.each(['comments', null] as const)(
    'creates the comment draft with the builder’s own hello on, ready for its link (%s)',
    async (goal) => {
      await goLive(goal);
      expect(stepsSent().hello).toEqual({
        on: true,
        versions: [
          {
            text: builderCopy.seed.helloText,
            buttons: [{ title: builderCopy.seed.helloButton, action: 'next' }],
          },
        ],
      });
    },
  );

  it.each(['sell', 'email', 'support'] as const)(
    'writes no hello for %s, which needs none',
    async (goal) => {
      await goLive(goal);
      expect(stepsSent()).not.toHaveProperty('hello');
    },
  );

  it.each(['email', 'support'] as const)('goes live for %s', async (goal) => {
    await goLive(goal);
    expect(goLiveMock).toHaveBeenCalledWith('aut_1');
  });

  it.each([
    [false, 'live', 'success', '“First” is live 🎉'],
    [
      true,
      'welcome',
      'info',
      '“First” is on, but the account is paused. Nobody is answered until the account is resumed.',
    ],
  ] as const)(
    'celebrates only on an account that answers (paused: %s)',
    async (isPaused, landing, kind, words) => {
      for (const call of Object.values(toast)) call.mockClear();
      accountsMock.mockResolvedValue([{ id: 'cha_1', handle: 'nora', isPaused }]);
      await goLive('email');
      expect(useOnboardingStore.getState().landing).toEqual({ kind: landing });
      expect(toast[kind]).toHaveBeenCalledExactlyOnceWith(words);
      expect(toast[isPaused ? 'success' : 'info']).not.toHaveBeenCalled();
    },
  );

  it('promises nothing when the account cannot be read after the go-live', async () => {
    for (const call of Object.values(toast)) call.mockClear();
    accountsMock.mockResolvedValueOnce([{ id: 'cha_1', handle: 'nora' }]);
    accountsMock.mockRejectedValueOnce(new Error('offline'));
    await goLive('email');
    expect(goLiveMock).toHaveBeenCalledWith('aut_1');
    expect(useOnboardingStore.getState().landing).toEqual({ kind: 'welcome' });
    expect(toast.success).toHaveBeenCalledExactlyOnceWith('Welcome to Acme, Nora');
  });

  const leaveWithoutAccount = async (
    goal: OnboardingGoal | null,
    exit: 'live' | 'edit',
  ) => {
    accountsMock.mockResolvedValue([]);
    if (goal) useOnboardingStore.getState().patch({ goal });
    const { result } = renderHook(() => useOnboardingWizard(), { wrapper });
    await act(() => result.current.exit(exit));
    expect(createMock).not.toHaveBeenCalled();
    return navigateMock.mock.lastCall as unknown as [{ href: string }];
  };
  const CONNECT = '/organization/acme/connect?from=%2Forganization%2Facme%2Fautomations';

  it.each([
    ['comments', 'edit'],
    ['comments', 'live'],
    ['sell', 'edit'],
    [null, 'edit'],
    ['email', 'live'],
    ['support', 'live'],
  ] as const)(
    'connects Instagram first without an account (%s, %s)',
    async (goal, exit) => {
      expect((await leaveWithoutAccount(goal, exit))[0].href).toBe(CONNECT);
    },
  );

  it.each(['email', 'support'] as const)(
    'still opens a new draft for Edit it first without an account (%s)',
    async (goal) => {
      expect((await leaveWithoutAccount(goal, 'edit'))[0].href).toContain(
        '/automations/new/edit?start=',
      );
    },
  );

  it('makes a new one for another goal or account, and reuses it for the same (#16)', async () => {
    const pick = (goal: OnboardingGoal) =>
      act(() => useOnboardingStore.getState().patch({ goal }));
    createMock.mockImplementation((_body: unknown, key: string) =>
      Promise.resolve({ id: key, name: 'First' }),
    );
    const { result } = renderHook(() => useOnboardingWizard(), { wrapper });
    pick('sell');
    await act(() => result.current.exit('edit'));
    pick('email');
    await act(() => result.current.exit('live'));
    expect(goLiveMock).toHaveBeenLastCalledWith(
      'onboarding-automation:org_team:email:cha_1',
    );
    await act(() => result.current.exit('live'));
    expect(createMock).toHaveBeenCalledTimes(2);
    accountsMock.mockResolvedValue([{ id: 'cha_2', handle: 'nora.two' }]);
    await act(() => result.current.exit('live'));
    expect(goLiveMock).toHaveBeenLastCalledWith(
      'onboarding-automation:org_team:email:cha_2',
    );
  });
});
