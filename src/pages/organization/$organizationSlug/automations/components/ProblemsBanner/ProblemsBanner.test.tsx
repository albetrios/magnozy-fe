import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { HealthProblem } from '../../shared/automation-contracts.ts';
import { isBusinessSignedOut, problemBadge, problemFix } from './problem-look.ts';
import { ProblemsBanner } from './ProblemsBanner.tsx';

const problem: HealthProblem = {
  id: 'hlpr_1',
  kind: 'post_unavailable',
  automation: { id: 'aut_1', name: 'Send the guide' },
  channelConnectionId: null,
  reasons: [],
};

describe('problem look', () => {
  it('routes account kinds to Reconnect', () => {
    expect(problemFix({ kind: 'token_expired', reasons: [] })).toBe('reconnect');
    expect(problemBadge('token_expired')).toBe('account');
  });
  it('tells a signed-out business from an automation problem', () => {
    const business = { ...problem, kind: 'token_expired' as const, automation: null };
    expect(isBusinessSignedOut({ ...business, channelConnectionId: 'chc_1' })).toBe(true);
    expect(isBusinessSignedOut(business)).toBe(false);
    expect(isBusinessSignedOut(problem)).toBe(false);
  });
  it('retries failing deliveries and opens the rest', () => {
    expect(problemFix({ kind: 'delivery_failing', reasons: [] })).toBe('retry');
    expect(problemBadge('delivery_failing')).toBe('degraded');
    expect(problemFix({ kind: 'post_unavailable', reasons: [] })).toBe('open');
    expect(problemBadge('post_unavailable')).toBe('stopped');
  });
});

describe('ProblemsBanner', () => {
  it.each([
    ['Retry failed', 'one can be sent again', ['wrong_permission', 'tries_used_up']],
    ['Retry failed', 'the reasons are not known', []],
    ['Open', 'none can be sent again', ['wrong_permission', 'no_answer']],
  ])('offers %s on failing messages when %s (#29)', async (label, _when, reasons) => {
    renderWithProviders(
      <ProblemsBanner
        problems={[
          {
            ...problem,
            kind: 'delivery_failing',
            reasons: reasons.map((reason) => ({ reason, count: 3 })),
          },
        ]}
        handle="nora"
        canFix
        canReconnect
        busyId={null}
        onFix={vi.fn()}
        onHide={vi.fn()}
      />,
    );
    expect(await screen.findByRole('button', { name: label })).toBeVisible();
    const strip = screen.getByTestId('automations-banner-problems');
    if (label === 'Open') {
      expect(strip).toHaveTextContent('Open it to see why.');
      expect(strip).not.toHaveTextContent('Retrying');
    } else expect(strip).toHaveTextContent('Retrying sends them again.');
  });

  it('renders nothing without problems', () => {
    renderWithProviders(
      <ProblemsBanner
        problems={[]}
        handle="nora"
        canFix
        canReconnect
        busyId={null}
        onFix={vi.fn()}
        onHide={vi.fn()}
      />,
    );
    expect(screen.queryByTestId('automations-banner-problems')).not.toBeInTheDocument();
  });

  it('fixes a problem', async () => {
    const onFix = vi.fn();
    renderWithProviders(
      <ProblemsBanner
        problems={[problem]}
        handle="nora"
        canFix
        canReconnect
        busyId={null}
        onFix={onFix}
        onHide={vi.fn()}
      />,
    );
    fireEvent.click(await screen.findByTestId('automations-problem-fix-hlpr_1'));
    expect(onFix).toHaveBeenCalledWith(problem);
  });

  it('hides fix buttons from viewers', async () => {
    renderWithProviders(
      <ProblemsBanner
        problems={[problem]}
        handle="nora"
        canFix={false}
        canReconnect={false}
        busyId={null}
        onFix={vi.fn()}
        onHide={vi.fn()}
      />,
    );
    await screen.findByTestId('automations-banner-problems');
    expect(
      screen.queryByTestId('automations-problem-fix-hlpr_1'),
    ).not.toBeInTheDocument();
  });

  it('gives a signed-out business its own reconnect card', async () => {
    const onFix = vi.fn();
    const business: HealthProblem = {
      id: 'hlpr_2',
      kind: 'token_expired',
      automation: null,
      channelConnectionId: 'chc_1',
    };
    renderWithProviders(
      <ProblemsBanner
        problems={[business]}
        handle="@nora"
        canFix
        canReconnect
        busyId={null}
        onFix={onFix}
        onHide={vi.fn()}
      />,
    );
    await screen.findByTestId('automations-banner-business-reconnect');
    expect(screen.queryByTestId('automations-banner-problems')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('automations-problem-fix-hlpr_2'));
    expect(onFix).toHaveBeenCalledWith(business);
  });

  describe('an Editor, who edits automations but cannot manage accounts (bug 14)', () => {
    const accountProblem: HealthProblem = {
      id: 'hlpr_3',
      kind: 'token_expired',
      automation: { id: 'aut_1', name: 'Send the guide' },
      channelConnectionId: null,
      reasons: [],
    };
    const business: HealthProblem = {
      id: 'hlpr_2',
      kind: 'token_expired',
      automation: null,
      channelConnectionId: 'chc_1',
    };
    const renderAsEditor = (problems: HealthProblem[]) =>
      renderWithProviders(
        <ProblemsBanner
          problems={problems}
          handle="@nora"
          canFix
          canReconnect={false}
          busyId={null}
          onFix={vi.fn()}
          onHide={vi.fn()}
        />,
      );

    it('sees "Ask an Admin to reconnect." in place of Reconnect in the strip', async () => {
      renderAsEditor([accountProblem]);
      expect(
        await screen.findByTestId('automations-problem-ask-admin-hlpr_3'),
      ).toHaveTextContent('Ask an Admin to reconnect.');
      expect(
        screen.queryByTestId('automations-problem-fix-hlpr_3'),
      ).not.toBeInTheDocument();
    });

    it('sees the note on the business reconnect card too', async () => {
      renderAsEditor([business]);
      await screen.findByTestId('automations-banner-business-reconnect');
      expect(
        screen.getByTestId('automations-problem-ask-admin-hlpr_2'),
      ).toBeInTheDocument();
      expect(
        screen.queryByTestId('automations-problem-fix-hlpr_2'),
      ).not.toBeInTheDocument();
    });

    it('keeps every other fix button', async () => {
      renderAsEditor([problem]);
      expect(
        await screen.findByTestId('automations-problem-fix-hlpr_1'),
      ).toBeInTheDocument();
      expect(
        screen.queryByTestId('automations-problem-ask-admin-hlpr_1'),
      ).not.toBeInTheDocument();
    });
  });
});
