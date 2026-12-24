import { fireEvent, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import {
  listHealthProblems,
  retryFailedMessages,
} from '../../../../shared/automation-api.ts';
import type {
  HealthProblem,
  ProblemKind,
} from '../../../../shared/automation-contracts.ts';
import { ProblemsCard } from './ProblemsCard.tsx';

const navigate = vi.hoisted(() => vi.fn());
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => navigate,
}));

vi.mock('@/shared/store/useOrganizationStore/index.ts', () => ({
  useOrganizationStore: (pick: (state: { organizationSlug: string }) => unknown) =>
    pick({ organizationSlug: 'acme' }),
}));

const accountPause = vi.hoisted(() => ({ value: false }));
vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccount: (id: string | null) =>
    id && {
      id,
      handle: 'studio',
      connectionId: 'chc_1',
      isPaused: accountPause.value,
    },
}));

const access = vi.hoisted(() => ({ canReconnect: true }));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({
  useCan: ({ permission }: { permission: string }) =>
    permission === 'channel-account:manage' ? access.canReconnect : true,
}));

vi.mock('../../../../shared/automation-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  retryFailedMessages: vi.fn(() => Promise.resolve()),
  listHealthProblems: vi.fn().mockResolvedValue([
    {
      id: 'p1',
      kind: 'delivery_failing',
      automation: { id: 'aut_1', name: 'Guide' },
      channelConnectionId: null,
      reasons: [],
    },
    {
      id: 'p2',
      kind: 'delivery_failing',
      automation: { id: 'aut_2', name: 'Other' },
      channelConnectionId: null,
      reasons: [],
    },
    {
      id: 'p3',
      kind: 'token_expired',
      automation: { id: 'aut_3', name: 'Signed out' },
      channelConnectionId: null,
      reasons: [],
    },
  ]),
}));

type Automation = NonNullable<ComponentProps<typeof ProblemsCard>['automation']>;
const saved = (over: Partial<Automation>): Automation => ({
  id: 'aut_1',
  name: 'Guide',
  status: 'live',
  health: 'healthy',
  stoppedReason: null,
  channelAccountId: 'cha_1',
  ...over,
});

describe('ProblemsCard', () => {
  it("lists this automation's problems with their fix", async () => {
    renderWithProviders(
      <ProblemsCard
        automation={saved({ id: 'aut_1', status: 'live' })}
        canFix
        onChoosePost={vi.fn()}
        onEditMessage={vi.fn()}
      />,
    );
    expect(await screen.findByTestId('builder-problems')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Retry failed' })).toBeInTheDocument();
  });

  it('shows nothing for a draft', () => {
    renderWithProviders(
      <ProblemsCard
        automation={saved({ id: 'aut_1', status: 'draft' })}
        canFix
        onChoosePost={vi.fn()}
        onEditMessage={vi.fn()}
      />,
    );
    expect(screen.queryByTestId('builder-problems')).not.toBeInTheDocument();
  });

  it.each([
    ['an Owner or Admin sees Reconnect', true],
    ['an Editor sees "Ask an Admin to reconnect." instead (bug 14)', false],
  ])('%s', async (_label, canReconnect) => {
    access.canReconnect = canReconnect;
    renderWithProviders(
      <ProblemsCard
        automation={saved({ id: 'aut_3', status: 'live' })}
        canFix
        onChoosePost={vi.fn()}
        onEditMessage={vi.fn()}
      />,
    );
    await screen.findByTestId('builder-problems');
    expect(screen.queryByRole('button', { name: 'Reconnect' }) !== null).toBe(
      canReconnect,
    );
    expect(screen.queryByTestId('automations-problem-ask-admin-p3') !== null).toBe(
      !canReconnect,
    );
  });

  it('says Instagram refused the text and jumps to the messages (#25)', async () => {
    const onEditMessage = vi.fn();
    const onChoosePost = vi.fn();
    renderWithProviders(
      <ProblemsCard
        automation={saved({ stoppedReason: 'bad_text' })}
        canFix
        onChoosePost={onChoosePost}
        onEditMessage={onEditMessage}
      />,
    );
    expect(await screen.findByText('Instagram refused its text')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Edit message' }));
    expect(onEditMessage).toHaveBeenCalledOnce();
    expect(onChoosePost).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('button', { name: 'Retry failed' }),
    ).not.toBeInTheDocument();
  });

  describe("the account's problems that stop it (#29)", () => {
    const accountProblem = (
      kind: ProblemKind,
      channelConnectionId: string | null = null,
    ) => ({
      id: kind,
      kind,
      automation: null,
      channelConnectionId,
      reasons: [],
    });
    const ownProblem = (id: string, name: string) => ({
      id: `own_${id}`,
      kind: 'delivery_failing' as const,
      automation: { id, name },
      channelConnectionId: null,
      reasons: [],
    });
    const open = (
      problems: HealthProblem[],
      over: Partial<Automation> = {},
      canFix = true,
    ) => {
      vi.mocked(listHealthProblems).mockClear().mockResolvedValueOnce(problems);
      return renderWithProviders(
        <ProblemsCard
          automation={saved({ health: 'stopped', ...over })}
          canFix={canFix}
          onChoosePost={vi.fn()}
          onEditMessage={vi.fn()}
        />,
      );
    };

    it('says the login ended, and Reconnect opens the connect page', async () => {
      access.canReconnect = true;
      navigate.mockClear();
      open([accountProblem('account_disconnected')]);
      const card = await screen.findByTestId('builder-problems');
      expect(card).toHaveTextContent('Instagram account needs reconnecting');
      expect(card).toHaveTextContent('out of @studio. Reconnect to keep replying.');
      fireEvent.click(screen.getByRole('button', { name: 'Reconnect' }));
      expect(navigate).toHaveBeenCalledWith({ href: '/organization/acme/connect' });
    });

    it("reads its own account's problems with that account's business", async () => {
      open([accountProblem('token_expired', 'chc_1')], { channelAccountId: 'cha_2' });
      expect(await screen.findByText('Instagram login ended')).toBeInTheDocument();
      expect(listHealthProblems).toHaveBeenCalledWith({
        accountId: 'cha_2',
        connectionId: 'chc_1',
      });
    });

    it('asks an Editor to get an Admin, and offers a Viewer nothing', async () => {
      access.canReconnect = false;
      const { unmount } = open([accountProblem('account_disconnected')]);
      expect(await screen.findByText('Ask an Admin to reconnect.')).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      unmount();
      open([accountProblem('account_disconnected')], {}, false);
      await screen.findByTestId('builder-problems');
      expect(screen.queryByText('Ask an Admin to reconnect.')).not.toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it("comes above its own problems, without another automation's or one that stops nothing", async () => {
      access.canReconnect = true;
      open([
        ownProblem('aut_1', 'Guide'),
        ownProblem('aut_2', 'Other'),
        accountProblem('token_expiring'),
        accountProblem('insights_refused'),
        accountProblem('conversation_routing'),
        accountProblem('webhooks_silent'),
      ]);
      await screen.findByTestId('builder-problems');
      expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
        expect.stringContaining('Instagram stopped sending messages'),
        expect.stringContaining('Retry failed'),
      ]);
    });

    it('leaves out an account problem that does not stop this one', async () => {
      open([accountProblem('permission_missing'), ownProblem('aut_1', 'Guide')], {
        health: 'degraded',
      });
      await screen.findByTestId('builder-problems');
      expect(screen.getAllByRole('listitem')).toHaveLength(1);
      expect(screen.queryByText('A permission is missing')).not.toBeInTheDocument();
    });
  });

  describe('a delivery problem says why (#29)', () => {
    const open = async (
      kind: 'delivery_stopped' | 'delivery_failing',
      reasons: { reason: string; count: number }[],
      over: Partial<ComponentProps<typeof ProblemsCard>> = {},
    ) => {
      vi.mocked(listHealthProblems).mockResolvedValueOnce([
        {
          id: 'p9',
          kind,
          automation: { id: 'aut_1', name: 'Guide' },
          channelConnectionId: null,
          reasons,
        },
      ]);
      renderWithProviders(
        <ProblemsCard
          automation={saved({})}
          canFix
          onChoosePost={vi.fn()}
          onEditMessage={vi.fn()}
          {...over}
        />,
      );
      return screen.findByTestId('builder-problems');
    };

    it('names each reason with its count and the next step, never "Open it to see why"', async () => {
      access.canReconnect = true;
      const card = await open('delivery_stopped', [
        { reason: 'wrong_permission', count: 3 },
        { reason: 'person_error', count: 1 },
      ]);
      expect(card).toHaveTextContent('Messages stopped');
      expect(card).toHaveTextContent(
        '3 messages: Instagram says this account may not send them.',
      );
      expect(card).toHaveTextContent('Reconnect the account');
      expect(card).toHaveTextContent('1 message: this person can’t get it from you.');
      expect(card).toHaveTextContent('Nothing to fix.');
      expect(card).not.toHaveTextContent('Open it to see why');
      expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
        'Reconnect',
      ]);
    });

    it('points a chat another app owns at Conversation Routing, with no button here', async () => {
      const card = await open('delivery_stopped', [
        { reason: 'conversation_owned_elsewhere', count: 3 },
      ]);
      expect(card).toHaveTextContent('3 messages: another app answers these chats');
      expect(card).toHaveTextContent('Conversation Routing');
      expect(card).not.toHaveTextContent('Nothing to fix');
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it.each([
      [
        'a message that waited too long',
        [{ reason: 'reply_too_old', count: 1 }],
        /as usual/,
      ],
      ['messages still waiting', [], /If they do not go out soon/],
    ])(
      'promises no answers under a paused account: %s (AU-S1)',
      async (_case, reasons, promise) => {
        accountPause.value = true;
        try {
          const card = await open('delivery_stopped', reasons);
          expect(card).toHaveTextContent('@studio is paused.');
          expect(card).not.toHaveTextContent(promise);
        } finally {
          accountPause.value = false;
        }
      },
    );

    it('says the messages still wait when nothing has ended', async () => {
      const card = await open('delivery_stopped', []);
      expect(card).toHaveTextContent('Its messages are still waiting to be sent.');
      expect(card).not.toHaveTextContent('Open it to see why');
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('offers a retry only where one can help, and the messages for a refused text', async () => {
      const onEditMessage = vi.fn();
      await open('delivery_failing', [{ reason: 'bad_text', count: 6 }], {
        onEditMessage,
      });
      expect(screen.queryByRole('button', { name: 'Retry failed' })).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Edit message' }));
      expect(onEditMessage).toHaveBeenCalledOnce();
    });

    it('sends the failed ones again that used up their tries', async () => {
      await open('delivery_stopped', [{ reason: 'tries_used_up', count: 4 }]);
      fireEvent.click(screen.getByRole('button', { name: 'Retry failed' }));
      expect(retryFailedMessages).toHaveBeenCalledWith('aut_1', expect.any(String));
    });

    it('sends nothing twice when Instagram never confirmed it', async () => {
      const card = await open('delivery_stopped', [{ reason: 'no_answer', count: 3 }]);
      expect(card).toHaveTextContent('3 messages: Instagram did not confirm them.');
      expect(card).toHaveTextContent('so nothing is sent twice');
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('asks an Editor to get an Admin for a reconnect, and offers a Viewer nothing', async () => {
      access.canReconnect = false;
      await open('delivery_stopped', [{ reason: 'wrong_permission', count: 3 }]);
      expect(screen.getByText('Ask an Admin to reconnect.')).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
  });
});
