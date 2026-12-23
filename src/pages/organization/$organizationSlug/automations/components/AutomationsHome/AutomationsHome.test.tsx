import { screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useOnboardingStore } from '@/shared/store/useOnboardingStore/index.ts';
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

const ACCOUNT = {
  id: 'cha_1',
  handle: 'nora.studio',
  status: 'connected',
  connectionId: 'chc_1',
} as const;

afterEach(() => {
  useOnboardingStore.setState({ completed: false });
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

  it('offers the ways to start magnozy-be suggests', async () => {
    renderWithProviders(
      <AutomationsHome
        account={{
          id: 'cha_1',
          handle: 'nora.studio',
          status: 'connected',
          connectionId: 'chc_1',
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
    useOnboardingStore.setState({ completed: true });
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

  it('hides the getting-started card on a personal organization', async () => {
    vi.mocked(getOnboardingChecklist).mockResolvedValueOnce(null);
    useOnboardingStore.setState({ completed: true });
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
