import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { billingQueryKeys } from '@/shared/api/billing-query-keys.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import {
  planLocksKey,
  useFetchPlanLocks,
  usePlanLocks,
  useReadPlanLocks,
} from './usePlanLocks.ts';

const { account, listPlanLockedFeatures } = vi.hoisted(() => ({
  account: { current: { id: 'cha_1' } as { id: string } | null },
  listPlanLockedFeatures: vi.fn(),
}));

vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({ current: account.current }),
}));
vi.mock('../../plan-locks.ts', () => ({ listPlanLockedFeatures }));

/** Prints the locked parts, in a fixed order. */
function Probe() {
  const locks = usePlanLocks();
  return <p data-testid="locks">{[...locks].sort().join(',') || 'none'}</p>;
}

describe('usePlanLocks (#39)', () => {
  beforeEach(() => {
    account.current = { id: 'cha_1' };
    listPlanLockedFeatures.mockReset();
    useOrganizationStore.setState({ organizationId: 'org_1' });
  });

  afterEach(() => {
    useOrganizationStore.setState({ organizationId: null });
  });

  it("is keyed under the workspace's billing key", () => {
    expect(planLocksKey('org_1', 'cha_1').slice(0, 3)).toEqual(
      billingQueryKeys.org('org_1'),
    );
  });

  it('reads the lock again when billing changes — an upgrade unlocks without a reload', async () => {
    listPlanLockedFeatures.mockResolvedValue(['email_ask']);
    const { queryClient } = renderWithProviders(<Probe />);
    expect(await screen.findByText('email_ask')).toBeInTheDocument();
    listPlanLockedFeatures.mockResolvedValue([]);
    await act(async () => {
      await queryClient.invalidateQueries({ queryKey: billingQueryKeys.all });
    });
    expect(await screen.findByText('none')).toBeInTheDocument();
    expect(listPlanLockedFeatures).toHaveBeenCalledTimes(2);
  });

  it("locks the parts the account's plan lacks", async () => {
    listPlanLockedFeatures.mockResolvedValue(['phone_ask', 'email_ask']);
    renderWithProviders(<Probe />);
    expect(await screen.findByText('email_ask,phone_ask')).toBeInTheDocument();
    expect(listPlanLockedFeatures).toHaveBeenCalledWith('cha_1');
  });

  it('locks nothing while the read is in flight', async () => {
    listPlanLockedFeatures.mockReturnValue(new Promise(() => {}));
    renderWithProviders(<Probe />);
    expect(await screen.findByTestId('locks')).toHaveTextContent('none');
    expect(listPlanLockedFeatures).toHaveBeenCalledWith('cha_1');
  });

  it('locks nothing when the read fails', async () => {
    listPlanLockedFeatures.mockRejectedValue(new Error('offline'));
    renderWithProviders(<Probe />);
    await waitFor(() => expect(listPlanLockedFeatures).toHaveBeenCalled());
    expect(await screen.findByTestId('locks')).toHaveTextContent('none');
  });

  it('reads nothing and locks nothing with no account', async () => {
    account.current = null;
    renderWithProviders(<Probe />);
    expect(await screen.findByTestId('locks')).toHaveTextContent('none');
    expect(listPlanLockedFeatures).not.toHaveBeenCalled();
  });

  it('tells the list a read failed, so it promises nothing (AU-L3)', async () => {
    listPlanLockedFeatures.mockRejectedValue(new Error('offline'));
    const outcomes: string[] = [];
    function Fetcher() {
      const fetchLocks = useFetchPlanLocks();
      const press = () =>
        void fetchLocks().then(
          () => outcomes.push('read'),
          () => outcomes.push('failed'),
        );
      return (
        <button type="button" onClick={press}>
          fetch
        </button>
      );
    }
    renderWithProviders(<Fetcher />);
    fireEvent.click(await screen.findByRole('button', { name: 'fetch' }));
    await waitFor(() => expect(outcomes).toEqual(['failed']));
  });

  it('reads the plan again on demand, and a failed read holds nothing back', async () => {
    listPlanLockedFeatures.mockResolvedValue(['email_ask']);
    const answers: string[][] = [];
    function Reader() {
      const read = useReadPlanLocks();
      return (
        <>
          <Probe />
          <button
            type="button"
            onClick={() => void read().then((l) => answers.push([...l]))}
          >
            read
          </button>
        </>
      );
    }
    const pressRead = () => fireEvent.click(screen.getByRole('button', { name: 'read' }));
    renderWithProviders(<Reader />);
    await waitFor(() =>
      expect(screen.getByTestId('locks')).toHaveTextContent('email_ask'),
    );
    // Upgraded in another tab: the fresh answer counts at once, and the switches follow it.
    listPlanLockedFeatures.mockResolvedValue([]);
    pressRead();
    await waitFor(() => expect(answers).toEqual([[]]));
    await waitFor(() => expect(screen.getByTestId('locks')).toHaveTextContent('none'));
    // A read that fails holds nothing back either.
    listPlanLockedFeatures.mockRejectedValue(new Error('offline'));
    pressRead();
    await waitFor(() => expect(answers).toEqual([[], []]));
  });
});
