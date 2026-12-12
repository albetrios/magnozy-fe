import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAutomationTotals } from './useAutomationTotals.ts';

const { getAutomationTotals } = vi.hoisted(() => ({ getAutomationTotals: vi.fn() }));
vi.mock('@/shared/api/automation-totals-api.ts', () => ({
  getAutomationTotals,
  automationTotalsQueryKey: (accountId: string | null) =>
    ['automations', 'totals', accountId] as const,
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useAutomationTotals', () => {
  beforeEach(() => getAutomationTotals.mockReset());

  it('reads the account’s totals', async () => {
    getAutomationTotals.mockResolvedValue({ liveCount: 2, runsStarted: 10 });
    const { result } = renderHook(() => useAutomationTotals('cha_1'), { wrapper });
    await waitFor(() => expect(result.current.data?.liveCount).toBe(2));
    expect(getAutomationTotals).toHaveBeenCalledWith('cha_1');
  });

  it('never asks without an account or when disabled', () => {
    renderHook(() => useAutomationTotals(null), { wrapper });
    renderHook(() => useAutomationTotals('cha_1', { enabled: false }), { wrapper });
    expect(getAutomationTotals).not.toHaveBeenCalled();
  });
});
