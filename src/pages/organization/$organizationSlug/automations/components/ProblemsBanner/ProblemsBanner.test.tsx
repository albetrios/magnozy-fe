import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { HealthProblem } from '../../shared/automation-contracts.ts';
import { problemBadge, problemFix } from './problem-look.ts';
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
});
