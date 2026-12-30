import { QueryClient } from '@tanstack/react-query';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { automationTotalsQueryKey } from '@/shared/api/automation-totals-api.ts';
import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { useGettingStartedStore } from '@/shared/store/useGettingStartedStore/index.ts';
import { useOnboardingStore } from '@/shared/store/useOnboardingStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { meContextQueryKey } from '@/shared/tenancy/me-context.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import {
  type AutomationContent,
  getAutomationContent,
  getOnboardingChecklist,
  listAutomations,
  listAutomationSuggestions,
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
  getAutomationContent: vi.fn(),
  goLiveAutomation: vi.fn(async () => []),
  listAutomationSuggestions: vi.fn(async () => ['story_reply', 'first_message']),
  getOnboardingChecklist: vi.fn(async () => ({
    accountConnected: true,
    firstAutomationLive: true,
    firstInboxReply: true,
    firstBroadcastSent: false,
  })),
}));

const listPlanLockedFeatures = vi.hoisted(() => vi.fn());
vi.mock('../../shared/plan-locks.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  listPlanLockedFeatures,
}));

const toast = vi.hoisted(() => ({
  info: vi.fn(),
  success: vi.fn(),
  warning: vi.fn(),
  error: vi.fn(),
  undo: vi.fn(),
}));
vi.mock('@/shared/notify/index.ts', () => ({ notify: toast }));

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

const FULL_ACCESS = { canCreate: true, canWrite: true, canDelete: true };

const home = (account: Parameters<typeof AutomationsHome>[0]['account']) => (
  <AutomationsHome account={account} base="/organization/acme" access={FULL_ACCESS} />
);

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

  it('shows the followers the account came with', async () => {
    renderWithProviders(home({ ...ACCOUNT, followersCount: 1234 }));
    expect(await screen.findByText(/1,234/)).toBeInTheDocument();
  });

  it('asks for ideas after the list, and hands the list’s totals to the top bar', async () => {
    vi.mocked(listAutomationSuggestions).mockClear();
    let answer = () => {};
    vi.mocked(listAutomations).mockImplementationOnce(
      (_accountId, _sort, onTotals) =>
        new Promise((resolve) => {
          answer = () => {
            onTotals?.({ liveCount: 2, runsStarted: 7 });
            resolve([row]);
          };
        }),
    );
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    renderWithProviders(home(ACCOUNT), { queryClient });
    await waitFor(() => expect(getOnboardingChecklist).toHaveBeenCalled());
    expect(listAutomationSuggestions).not.toHaveBeenCalled();

    act(() => answer());
    await waitFor(() => expect(listAutomationSuggestions).toHaveBeenCalledOnce());
    expect(queryClient.getQueryData(automationTotalsQueryKey('cha_1'))).toEqual({
      liveCount: 2,
      runsStarted: 7,
    });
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
    const pausedRow = await screen.findByTestId('automations-row-aut_1');
    expect(within(pausedRow).getByText('Account paused')).toBeInTheDocument();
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

describe('the getting-started card says "answering" only when one is (AU-S1)', () => {
  const liveStep = () => screen.findByTestId('automations-getting-started-live');

  it('says the account is paused, and one answers again once it is resumed', async () => {
    function Page() {
      const [isPaused, setPaused] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setPaused(false)}>
            resume it
          </button>
          {home({ ...ACCOUNT, isPaused })}
        </>
      );
    }
    renderWithProviders(<Page />);
    const step = await liveStep();
    expect(await screen.findByTestId('automations-row-aut_1')).toBeInTheDocument();
    expect(step).toHaveAttribute('data-done', 'true');
    expect(step).toHaveTextContent('Account paused');
    expect(screen.getByTestId('automations-getting-started')).not.toHaveTextContent(
      /answering/,
    );
    await userEvent.click(screen.getByRole('button', { name: 'resume it' }));
    expect(await liveStep()).toHaveTextContent('One is answering now');
    expect(await liveStep()).not.toHaveTextContent('Account paused');
  });

  it.each([
    ['ended', { hasWindow: true, windowEndsAt: '2020-01-01T00:00:00Z' }],
    ['not started', { hasWindow: true, windowStartsAt: '2999-01-01T00:00:00Z' }],
    ['stopped', { health: 'stopped', stoppedReason: 'bad_text' }],
    ['paused by hand', { status: 'paused' }],
  ] as const)(
    'says only that one went live when every one is %s',
    async (_case, over) => {
      vi.mocked(listAutomations).mockResolvedValueOnce([{ ...row, ...over }]);
      renderWithProviders(home(ACCOUNT));
      expect(await screen.findByTestId('automations-row-aut_1')).toBeInTheDocument();
      const step = await liveStep();
      expect(step).toHaveAttribute('data-done', 'true');
      expect(step).toHaveTextContent('Your first one has gone live');
      expect(step).not.toHaveTextContent(/answering/);
    },
  );

  it('claims nothing while the list is still loading', async () => {
    vi.mocked(listAutomations).mockReturnValueOnce(new Promise(() => {}));
    renderWithProviders(home(ACCOUNT));
    expect(await liveStep()).toHaveTextContent('Your first one has gone live');
  });
});

describe('Go live from the list tells the truth before the confirm', () => {
  const emails: AutomationContent = {
    keywords: ['guide'],
    stoppedReason: null,
    publicReplyOn: false,
    humanOn: false,
    emailOn: true,
    phoneOn: false,
    helloOn: false,
    helloText: '',
    helloButtons: [],
    followOn: false,
    followText: '',
    messages: [{ text: 'Hi', hasLink: false }],
  };
  const PROMISE = 'It starts answering real people straight away.';

  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1' });
    vi.mocked(getAutomationContent).mockReset().mockResolvedValue(emails);
    listPlanLockedFeatures.mockReset().mockResolvedValue([]);
    for (const call of Object.values(toast)) call.mockReset();
  });
  afterEach(() => useOrganizationStore.setState({ organizationId: null }));

  const pressToggle = async (
    status: AutomationRow['status'],
    account: Parameters<typeof AutomationsHome>[0]['account'] = ACCOUNT,
  ) => {
    const user = userEvent.setup();
    vi.mocked(listAutomations).mockResolvedValueOnce([{ ...row, status }]);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Number.POSITIVE_INFINITY } },
    });
    queryClient.setQueryData(channelAccountQueryKeys.list('org_1'), [account]);
    renderWithProviders(
      <AutomationsHome
        account={account}
        base="/organization/acme"
        access={FULL_ACCESS}
      />,
      { queryClient },
    );
    await user.click(await screen.findByTestId('automations-row-menu'));
    await user.click(await screen.findByTestId('automations-row-toggle'));
  };

  it.each(['draft', 'paused'] as const)(
    'Free plan: a %s one with the email step says why, and promises nothing (AU-L3)',
    async (status) => {
      listPlanLockedFeatures.mockResolvedValue(['email_ask']);
      await pressToggle(status);
      const dialog = await screen.findByTestId('automations-confirm-notReady');
      expect(dialog).toHaveTextContent(
        '“Ask for their email” is on the Creator plan. Turn it off, or upgrade in Billing.',
      );
      expect(screen.queryByText(PROMISE)).not.toBeInTheDocument();
    },
  );

  it('a plan with the step asks as before', async () => {
    await pressToggle('draft');
    const dialog = await screen.findByTestId('automations-confirm-goLive');
    expect(dialog).toHaveTextContent(PROMISE);
    expect(listPlanLockedFeatures).toHaveBeenCalledWith('cha_1');
  });

  it.each([
    ['draft', 'goLive'],
    ['paused', 'resume'],
  ] as const)(
    'while the account is paused, a %s one says it answers nobody yet (AU-S1)',
    async (status, kind) => {
      await pressToggle(status, { ...ACCOUNT, isPaused: true });
      const dialog = await screen.findByTestId(`automations-confirm-${kind}`);
      expect(dialog).toHaveTextContent('@nora.studio is paused. No automation answers');
      expect(dialog).not.toHaveTextContent(PROMISE);
      const actionName = kind === 'resume' ? 'Resume' : 'Go live';
      await userEvent.click(within(dialog).getByRole('button', { name: actionName }));
      await waitFor(() =>
        expect(toast.info).toHaveBeenCalledWith(
          "It's on, but the account is paused. Nobody is answered until the account is resumed.",
        ),
      );
      expect(toast.success).not.toHaveBeenCalled();
    },
  );
});
