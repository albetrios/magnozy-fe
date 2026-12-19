import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { useOnboardingStore } from '@/shared/store/useOnboardingStore/index.ts';
import type { MeContext, OrganizationSummary } from '@/shared/tenancy/me-context.ts';

import { closedTeamLandingOf, useOnboardingWizard } from './useOnboardingWizard.ts';

const {
  navigateMock,
  switchMock,
  completeOnboardingMock,
  hydrateMock,
  notifyErrorMock,
  reportErrorMock,
} = vi.hoisted(() => ({
  navigateMock: vi.fn(() => Promise.resolve()),
  switchMock: vi.fn(),
  completeOnboardingMock: vi.fn(() => Promise.resolve()),
  hydrateMock: vi.fn(),
  notifyErrorMock: vi.fn(),
  reportErrorMock: vi.fn(),
}));

/** The one team an invitee joined; its owner turned the 2FA rule on. */
const team = {
  id: 'org_team',
  slug: 'acme',
  name: 'Acme',
  type: 'TEAM',
  status: 'ACTIVE',
} as unknown as OrganizationSummary;

/** Signed in without 2FA (contract C4): the token carries the personal workspace, not the team. */
const context = {
  user: { firstName: 'Nora', email: 'nora@example.com' },
  activeOrganization: { id: 'org_personal' },
} as unknown as MeContext;

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useNavigate: () => navigateMock,
  useSearch: () => ({}),
}));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({ data: context, isPending: false, isError: false }),
}));
vi.mock('@/shared/tenancy/my-organization-summaries.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useMyOrganizationSummaries: () => ({ data: [team], isPending: false, isError: false }),
}));
vi.mock('@/shared/tenancy/switch.ts', () => ({ switchToOrganization: switchMock }));
vi.mock('@/shared/tenancy/session-context.ts', () => ({
  hydrateSessionContext: hydrateMock,
}));
vi.mock('@/shared/auth/token.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getAccessToken: () => 'access-token',
}));
vi.mock('@/shared/api/auth-api.ts', () => ({
  authApi: {
    updateProfile: () => Promise.resolve(),
    completeOnboarding: completeOnboardingMock,
  },
}));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { error: notifyErrorMock, success: vi.fn(), info: vi.fn(), warning: vi.fn() },
}));
vi.mock('@/shared/errors/errorHandler.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  reportError: reportErrorMock,
}));

/** magnozy-be's answer to a switch into a team whose 2FA rule this session has not met (C4). */
const twoFactorRule = () =>
  new HttpError('Forbidden', 403, '/api/v1/auth/switch-to-organization', 'POST', {
    error: { reason: 'mfa_required', detail: 'This organization requires 2FA.' },
  });

beforeEach(() => {
  useOnboardingStore.getState().reset();
  hydrateMock.mockResolvedValue({ activeOrganization: { id: 'org_personal' } });
});

afterEach(() => {
  vi.resetAllMocks();
});

describe('useOnboardingWizard — a joined team closed by its 2FA rule (#28)', () => {
  it('lands on the team at once when the first switch meets the rule', async () => {
    switchMock.mockRejectedValue(twoFactorRule());
    renderHook(() => useOnboardingWizard());

    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({
        href: '/organization/acme',
        replace: true,
      }),
    );
    expect(completeOnboardingMock).toHaveBeenCalledTimes(1);
    expect(useOnboardingStore.getState().completed).toBe(true);
    expect(notifyErrorMock).not.toHaveBeenCalled();
    expect(reportErrorMock).not.toHaveBeenCalled();
  });

  it('when landing on the team fails, it says so and the wizard carries on (and can land later)', async () => {
    switchMock.mockRejectedValue(twoFactorRule());
    const landingFailure = new HttpError(
      'Server error',
      500,
      '/api/v1/auth/onboarding',
      'POST',
    );
    completeOnboardingMock.mockRejectedValueOnce(landingFailure);
    const { result } = renderHook(() => useOnboardingWizard());

    // Reported, said once ("couldn't finish"), and the wizard is usable — not a dead spinner.
    await waitFor(() => expect(result.current.activeReady).toBe(true));
    expect(reportErrorMock).toHaveBeenCalledWith(landingFailure, {
      scope: 'onboarding.closed-team',
    });
    expect(notifyErrorMock).toHaveBeenCalledTimes(1);
    expect(notifyErrorMock).toHaveBeenCalledWith(expect.any(String), {
      id: 'onboarding-finish',
    });
    expect(navigateMock).not.toHaveBeenCalled();
    expect(useOnboardingStore.getState().completed).toBe(false);

    // The failed landing is not remembered: the next step that meets the rule lands.
    void act(() => {
      void result.current.exit('skip');
    });
    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({
        href: '/organization/acme',
        replace: true,
      }),
    );
    expect(completeOnboardingMock).toHaveBeenCalledTimes(2);
    expect(useOnboardingStore.getState().completed).toBe(true);
  });

  it('a step that switches into the team (ensureWorkspace) lands there instead of failing', async () => {
    // The wizard's own switch went through; the step's switch meets the rule.
    switchMock.mockResolvedValueOnce(undefined).mockRejectedValue(twoFactorRule());
    const { result } = renderHook(() => useOnboardingWizard());
    await waitFor(() => expect(result.current.activeReady).toBe(true));

    void act(() => {
      void result.current.exit('skip');
    });

    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({
        href: '/organization/acme',
        replace: true,
      }),
    );
    expect(completeOnboardingMock).toHaveBeenCalledTimes(1);
    expect(useOnboardingStore.getState().completed).toBe(true);
    // Neither "couldn't set up the workspace" nor "couldn't finish": the team's screen says why.
    expect(notifyErrorMock).not.toHaveBeenCalled();
  });

  it('finishing still lands when the last switch meets the rule', async () => {
    // Both switches before the finish went through; the one after completing onboarding did not.
    switchMock
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
      .mockRejectedValue(twoFactorRule());
    const { result } = renderHook(() => useOnboardingWizard());
    await waitFor(() => expect(result.current.activeReady).toBe(true));

    await act(async () => {
      await result.current.exit('skip');
    });

    expect(completeOnboardingMock).toHaveBeenCalledTimes(1);
    expect(useOnboardingStore.getState().completed).toBe(true);
    expect(navigateMock).toHaveBeenCalledWith({
      href: '/organization/acme/automations',
      replace: true,
    });
    expect(notifyErrorMock).not.toHaveBeenCalled();
  });

  it('any other failed finish switch is still a failed finish', async () => {
    switchMock
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
      .mockRejectedValue(new HttpError('Server error', 500, '/api/v1/x', 'POST'));
    const { result } = renderHook(() => useOnboardingWizard());
    await waitFor(() => expect(result.current.activeReady).toBe(true));

    await act(async () => {
      await result.current.exit('skip');
    });

    expect(useOnboardingStore.getState().completed).toBe(false);
    expect(navigateMock).not.toHaveBeenCalled();
    expect(notifyErrorMock).toHaveBeenCalledTimes(1);
  });

  it('lands on the team URL, or on / for a team without a slug', () => {
    expect(closedTeamLandingOf(team).href).toBe('/organization/acme');
    expect(closedTeamLandingOf({ ...team, slug: null }).href).toBe('/');
  });
});
