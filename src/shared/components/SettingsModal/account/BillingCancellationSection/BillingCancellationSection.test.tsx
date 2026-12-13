import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import type { BillingSubscription } from '@/shared/api/billing-contracts.ts';

import { SETTINGS_KEYS, SETTINGS_NS } from '../../settings.constants.ts';

const KEYS = SETTINGS_KEYS.panels.billing.cancellation;

/** The section's copy as the bundle renders it — never the English literal. */
const copy = (key: string, lng = 'en') => i18n.t(key, { ns: SETTINGS_NS, lng });

const { cancelMutate, resumeMutate, ctl } = vi.hoisted(() => ({
  cancelMutate: vi.fn(),
  resumeMutate: vi.fn(),
  /** Settles whichever lifecycle write is in flight. */
  ctl: { finish: null as null | (() => void) },
}));

/**
 * Stateful stubs: the pending flag IS the subject here, and a mock frozen at
 * `isPending: false` cannot show a confirm that fails to hold itself open.
 */
vi.mock('@/shared/hooks/useSubscription/index.ts', async () => {
  const { useState } = await import('react');
  function useLifecycle(spy: typeof cancelMutate) {
    const [isPending, setIsPending] = useState(false);
    function mutate(id: string, options?: { onSuccess?: () => void }) {
      spy(id, options);
      setIsPending(true);
      ctl.finish = settle.bind(null, options);
    }
    function settle(options?: { onSuccess?: () => void }) {
      setIsPending(false);
      options?.onSuccess?.();
    }
    function mutateAsync(id: string) {
      spy(id);
      setIsPending(true);
      return new Promise<void>((resolve) => {
        ctl.finish = () => {
          setIsPending(false);
          resolve();
        };
      });
    }
    return { isPending, mutate, mutateAsync };
  }
  return {
    useCancelSubscription: () => useLifecycle(cancelMutate),
    useResumeSubscription: () => useLifecycle(resumeMutate),
  };
});

import { BillingCancellationSection } from './BillingCancellationSection.tsx';

const SUB: BillingSubscription = {
  id: 'sub_test',
  planId: 'pln_pro',
  status: 'active',
  billingCycle: 'monthly',
  currentPeriodStart: '2026-01-01T00:00:00.000Z',
  currentPeriodEnd: '2026-12-01T00:00:00.000Z',
  trialEnd: null,
  cancelAtPeriodEnd: false,
  canceledAt: null,
  provider: 'stripe',
  seatsTotal: 3,
  seatsUsed: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function renderSection(canManage = true, subscription: BillingSubscription = SUB) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return render(
    <QueryClientProvider client={client}>
      <BillingCancellationSection
        subscription={subscription}
        planName="Creator"
        canManage={canManage}
      />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  ctl.finish = null;
});

describe('BillingCancellationSection', () => {
  it('says what is kept and until when, with Cancel at period end', async () => {
    const { container } = renderSection();
    const card = screen.getByTestId('billing-cancellation-card');
    expect(card).toHaveTextContent(/Cancel any time\. You keep Creator until .*Dec/);
    expect(screen.getByTestId('billing-cancel')).toHaveTextContent(
      copy(KEYS.cancelAction),
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('offers nothing to press to a member who cannot manage billing', () => {
    renderSection(false);
    expect(screen.queryByTestId('billing-cancel')).not.toBeInTheDocument();
    expect(screen.getByTestId('billing-cancellation-card')).toBeInTheDocument();
  });

  it('confirms with the summary box, and holds the confirm open until the cancel resolves', async () => {
    const user = userEvent.setup();
    renderSection();
    await user.click(screen.getByTestId('billing-cancel'));
    const dialog = await screen.findByTestId('billing-cancel-dialog');
    expect(dialog).toHaveAccessibleName(copy(KEYS.confirmTitle));
    const summary = screen.getByTestId('billing-cancel-summary');
    expect(summary).toHaveTextContent(copy(KEYS.rowUntil));
    expect(summary).toHaveTextContent(copy(KEYS.rowAfterValue));

    await user.click(screen.getByTestId('billing-cancel-dialog-confirm'));
    expect(cancelMutate).toHaveBeenCalledWith('sub_test');
    // Still open while the request runs: a failure lands on the confirm that caused it.
    expect(screen.getByTestId('billing-cancel-dialog')).toBeInTheDocument();
    expect(screen.getByTestId('billing-cancel-dialog-cancel')).toBeDisabled();
    act(() => ctl.finish?.());
    await waitFor(() =>
      expect(screen.queryByTestId('billing-cancel-dialog')).not.toBeInTheDocument(),
    );
  });

  it('reads "Cancelled" once set to end, and keeps the plan with Keep subscription', async () => {
    const user = userEvent.setup();
    renderSection(true, { ...SUB, cancelAtPeriodEnd: true });
    expect(screen.getByTestId('billing-cancellation-card')).toHaveTextContent(
      /Cancelled\. You keep Creator until .*Dec.*, then move to Free\./,
    );
    expect(screen.queryByTestId('billing-cancel')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('billing-resubscribe'));
    expect(resumeMutate).toHaveBeenCalledWith('sub_test', undefined);
  });
});
