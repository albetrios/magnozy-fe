import { act, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useGettingStartedStore } from '@/shared/store/useGettingStartedStore/index.ts';
import { useOnboardingStore } from '@/shared/store/useOnboardingStore/index.ts';
import { meContextQueryKey } from '@/shared/tenancy/me-context.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import {
  getOnboardingChecklist,
  listAutomations,
  listHealthProblems,
} from '../../shared/automation-api.ts';
import type { AutomationRow } from '../../shared/automation-contracts.ts';
import { AutomationsHome } from './AutomationsHome.tsx';

const row: AutomationRow = {
  id: 'aut_1',
  name: 'Send the guide',
  status: 'live',
  triggerType: 'comment',
  answersAnything: false,
  health: 'healthy',
  stoppedReason: null,
  hasWindow: false,
  runsStarted: 3,
  tappedPercent: null,
  followersCount: 0,
  messagesCount: 0,
  keywords: [],
  firstMessage: null,
  firstButtonTitle: null,
  messageCount: 0,
  postId: null,
  lastTriggeredAt: null,
  updatedAt: '2026-12-12T00:00:00Z',
  createdAt: '2026-12-12T00:00:00Z',
};

vi.mock('../../shared/automation-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  listAutomations: vi.fn(async () => [row]),
  listHealthProblems: vi.fn(async () => []),
  getAccountFollowers: vi.fn(async () => null),
  listAutomationSuggestions: vi.fn(async () => ['story_reply', 'first_message']),
  getOnboardingChecklist: vi.fn(async () => ({
    accountConnected: true,
    firstAutomationLive: true,
    firstInboxReply: true,
    firstBroadcastSent: false,
  })),
}));

// magnozy-be's own flag: whether this person finished onboarding, on any device.
const onboarded = vi.hoisted(() => ({ value: true }));
vi.mock('@/shared/tenancy/me-context.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  fetchMeContext: vi.fn(async () => ({
    user: { id: 'usr_a', onboardingCompleted: onboarded.value },
  })),
}));

const ACCOUNT = {
  id: 'cha_1',
  handle: 'nora.studio',
  status: 'connected',
  connectionId: 'chc_1',
  pictureUrl: null,
  isPaused: false,
} as const;

beforeEach(() => {
  localStorage.clear();
  useGettingStartedStore.setState({ hiddenByAccount: {} });
  // What every sign-out leaves behind: the wizard's own memory is wiped (#31).
  useOnboardingStore.getState().reset();
  onboarded.value = true;
  vi.mocked(getOnboardingChecklist).mockClear();
});

describe('AutomationsHome', () => {
  it('lists the account automations', async () => {
    renderWithProviders(
      <AutomationsHome
        account={{
          id: 'cha_1',
          handle: 'nora.studio',
          status: 'connected',
          connectionId: 'chc_1',
          pictureUrl: null,
          isPaused: false,
        }}
        base="/organization/acme"
        access={{ canCreate: true, canWrite: true, canDelete: true }}
      />,
    );
    expect(await screen.findByTestId('automations-row-aut_1')).toBeInTheDocument();
  });

  it('shows an automation Instagram’s refusals stopped as Stopped, why, and what to do (#25)', async () => {
    vi.mocked(listAutomations).mockResolvedValueOnce([
      { ...row, health: 'degraded', stoppedReason: 'bad_text' },
    ]);
    vi.mocked(listHealthProblems).mockResolvedValueOnce([
      {
        id: 'hlpr_1',
        kind: 'delivery_failing',
        automation: { id: 'aut_1', name: 'Send the guide' },
        channelConnectionId: null,
        reasons: [],
      },
    ]);
    renderWithProviders(
      <AutomationsHome
        account={ACCOUNT}
        base="/organization/acme"
        access={{ canCreate: true, canWrite: true, canDelete: true }}
      />,
    );
    const shown = await screen.findByTestId('automations-row-aut_1');
    expect(shown).toHaveAttribute('data-status', 'stopped');
    expect(shown).toHaveTextContent('Instagram refused its text 5 times in a row.');
    expect(shown).not.toHaveTextContent('Needs attention');
    expect(await screen.findByRole('button', { name: 'Edit message' })).toBeVisible();
    expect(
      screen.queryByRole('button', { name: 'Retry failed' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('1 is stopped.');
  });

  it('says a paused account answers nothing, on the page and on each live row (AU-S1)', async () => {
    renderWithProviders(
      <AutomationsHome
        account={{ ...ACCOUNT, isPaused: true }}
        base="/organization/acme"
        access={{ canCreate: true, canWrite: true, canDelete: true }}
      />,
    );
    expect(await screen.findByText('Account paused')).toBeInTheDocument();
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('@nora.studio is paused.');
    expect(heading).not.toHaveTextContent('answering for you');
  });

  it('counts no automation outside its dates as answering (AU-L2)', async () => {
    vi.mocked(listAutomations).mockResolvedValueOnce([
      { ...row, hasWindow: true, windowEndsAt: '2020-01-01T00:00:00Z' },
    ]);
    renderWithProviders(
      <AutomationsHome
        account={ACCOUNT}
        base="/organization/acme"
        access={{ canCreate: true, canWrite: true, canDelete: true }}
      />,
    );
    expect(await screen.findByText('Dates ended')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'No automations are answering for you.',
    );
  });

  it('reads the top bar’s count again when an automation’s dates end on the open page', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date('2026-12-23T12:00:00Z') });
    try {
      vi.mocked(listAutomations).mockResolvedValueOnce([
        { ...row, hasWindow: true, windowEndsAt: '2026-12-23T12:00:30Z' },
      ]);
      const { queryClient } = renderWithProviders(
        <AutomationsHome
          account={ACCOUNT}
          base="/organization/acme"
          access={{ canCreate: true, canWrite: true, canDelete: true }}
        />,
      );
      const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
      expect(await screen.findByText('Live')).toBeInTheDocument();
      expect(invalidate).not.toHaveBeenCalled();
      await act(() => vi.advanceTimersByTimeAsync(61_000));
      expect(await screen.findByText('Dates ended')).toBeInTheDocument();
      expect(invalidate).toHaveBeenCalledExactlyOnceWith({
        queryKey: ['automations', 'totals', 'cha_1'],
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it('offers the ways to start magnozy-be suggests', async () => {
    renderWithProviders(
      <AutomationsHome
        account={{
          id: 'cha_1',
          handle: 'nora.studio',
          status: 'connected',
          connectionId: 'chc_1',
          pictureUrl: null,
          isPaused: false,
        }}
        base="/organization/acme"
        access={{ canCreate: true, canWrite: true, canDelete: true }}
      />,
    );
    expect(
      await screen.findByTestId('automations-idea-first_message'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('automations-idea-story_reply')).toBeInTheDocument();
    expect(screen.queryByTestId('automations-idea-comment')).not.toBeInTheDocument();
  });

  it('ticks the getting-started steps the onboarding checklist says are done', async () => {
    renderWithProviders(
      <AutomationsHome
        account={ACCOUNT}
        base="/organization/acme"
        access={{ canCreate: true, canWrite: true, canDelete: true }}
      />,
    );
    const inbox = await screen.findByTestId('automations-getting-started-inbox');
    expect(inbox).toHaveAttribute('data-done', 'true');
    expect(screen.getByTestId('automations-getting-started-live')).toHaveAttribute(
      'data-done',
      'true',
    );
  });

  it('keeps the getting-started card hidden after a sign-out and a sign-in (#31)', async () => {
    useGettingStartedStore.getState().setHidden('cha_1', true);
    // The next load starts from the device alone.
    useGettingStartedStore.setState({ hiddenByAccount: {} });
    renderWithProviders(
      <AutomationsHome
        account={ACCOUNT}
        base="/organization/acme"
        access={{ canCreate: true, canWrite: true, canDelete: true }}
      />,
    );
    expect(await screen.findByTestId('automations-row-aut_1')).toBeInTheDocument();
    expect(screen.queryByTestId('automations-getting-started')).not.toBeInTheDocument();
    // As the You menu's "Show Getting started" does.
    act(() => useGettingStartedStore.getState().setHidden('cha_1', false));
    expect(await screen.findByTestId('automations-getting-started')).toBeVisible();
  });

  it('shows no getting-started card before onboarding is finished', async () => {
    onboarded.value = false;
    const { queryClient } = renderWithProviders(
      <AutomationsHome
        account={ACCOUNT}
        base="/organization/acme"
        access={{ canCreate: true, canWrite: true, canDelete: true }}
      />,
    );
    expect(await screen.findByTestId('automations-row-aut_1')).toBeInTheDocument();
    await waitFor(() =>
      expect(queryClient.getQueryData(meContextQueryKey)).toBeDefined(),
    );
    expect(screen.queryByTestId('automations-getting-started')).not.toBeInTheDocument();
    expect(getOnboardingChecklist).not.toHaveBeenCalled();
  });

  it('hides the getting-started card on a personal organization', async () => {
    vi.mocked(getOnboardingChecklist).mockResolvedValueOnce(null);
    renderWithProviders(
      <AutomationsHome
        account={ACCOUNT}
        base="/organization/acme"
        access={{ canCreate: true, canWrite: true, canDelete: true }}
      />,
    );
    expect(await screen.findByTestId('automations-row-aut_1')).toBeInTheDocument();
    await waitFor(() => expect(getOnboardingChecklist).toHaveBeenCalled());
    await waitFor(() =>
      expect(screen.queryByTestId('automations-getting-started')).not.toBeInTheDocument(),
    );
  });
});
