import { fireEvent, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOnboardingStore } from '@/shared/store/useOnboardingStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { OnboardingPage } from './OnboardingPage.tsx';

const wizard = {
  meContextQuery: { isPending: false, isError: false },
  organizationsQuery: { isPending: false, isError: false } as Record<string, unknown>,
  contextReady: true,
  activeReady: true,
  firstName: 'Nora',
  joined: null,
  step: 'connect',
  goal: null,
  data: { workspaceName: '', goal: null, connection: null },
  createdOrganizationSlug: null,
  search: {},
  busy: null,
  defaultName: (name: string) => `${name}'s workspace`,
  ensureWorkspace: vi.fn(),
  afterConnect: vi.fn(),
  confirmWorkspace: vi.fn(),
  exit: vi.fn(),
};

// Only the hook is faked; its pure helpers (`asList`, …) stay real for the steps.
vi.mock('./hooks/useOnboardingWizard/index.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useOnboardingWizard: () => wizard,
}));

const flow = {
  stage: 'intro',
  picked: [],
  chose: false,
  going: false,
  start: vi.fn(),
  toIntro: vi.fn(),
};
vi.mock('@/shared/channel-connect/useConnectFlow/index.ts', () => ({
  useConnectFlow: () => flow,
}));

vi.mock('@/shared/auth/service.ts', () => ({ logout: vi.fn(() => Promise.resolve()) }));

describe('OnboardingPage', () => {
  beforeEach(() => {
    wizard.step = 'connect';
    vi.resetAllMocks();
  });

  it('opens on Connect Instagram with Skip moving to the workspace step', async () => {
    renderWithProviders(<OnboardingPage />);
    expect(await screen.findByTestId('onboarding-page')).toBeInTheDocument();
    expect(screen.getByTestId('onboarding-connect-cta')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('onboarding-skip'));
    expect(wizard.afterConnect).toHaveBeenCalledWith(null);
  });

  it('skips the goal to the first automation', async () => {
    wizard.step = 'goal';
    renderWithProviders(<OnboardingPage />);
    fireEvent.click(await screen.findByTestId('onboarding-skip'));
    expect(useOnboardingStore.getState().stepIndex).toBe(3);
    expect(useOnboardingStore.getState().data.goal).toBeNull();
  });

  it('shows the session gate while me/context loads', async () => {
    wizard.contextReady = false;
    wizard.meContextQuery = { isPending: true, isError: false };
    renderWithProviders(<OnboardingPage />);
    expect(await screen.findByTestId('onboarding-context-gate')).toBeInTheDocument();
    wizard.contextReady = true;
    wizard.meContextQuery = { isPending: false, isError: false };
  });

  it('offers a retry when the organization list fails, not a blank card', async () => {
    const refetch = vi.fn(() => Promise.resolve());
    wizard.contextReady = false;
    wizard.organizationsQuery = {
      isPending: false,
      isError: true,
      isFetching: false,
      fetchStatus: 'idle',
      refetch,
    };
    renderWithProviders(<OnboardingPage />);
    const gate = await screen.findByTestId('onboarding-context-gate');
    fireEvent.click(within(gate).getByRole('button'));
    expect(refetch).toHaveBeenCalled();
    wizard.contextReady = true;
    wizard.organizationsQuery = { isPending: false, isError: false };
  });
});
