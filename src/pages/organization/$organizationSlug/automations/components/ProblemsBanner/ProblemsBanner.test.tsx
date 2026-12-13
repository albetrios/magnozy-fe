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
};

describe('problem look', () => {
  it('routes account kinds to Reconnect', () => {
    expect(problemFix('token_expired')).toBe('reconnect');
    expect(problemBadge('token_expired')).toBe('account');
  });
  it('tells a signed-out business from an automation problem', () => {
    const business = { ...problem, kind: 'token_expired' as const, automation: null };
    expect(isBusinessSignedOut({ ...business, channelConnectionId: 'chc_1' })).toBe(true);
    expect(isBusinessSignedOut(business)).toBe(false);
    expect(isBusinessSignedOut(problem)).toBe(false);
  });
  it('retries failing deliveries and opens the rest', () => {
    expect(problemFix('delivery_failing')).toBe('retry');
    expect(problemBadge('delivery_failing')).toBe('degraded');
    expect(problemFix('post_unavailable')).toBe('open');
    expect(problemBadge('post_unavailable')).toBe('stopped');
  });
});

describe('ProblemsBanner', () => {
  it('renders nothing without problems', () => {
    renderWithProviders(
      <ProblemsBanner
        problems={[]}
        handle="nora"
        canFix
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
});
