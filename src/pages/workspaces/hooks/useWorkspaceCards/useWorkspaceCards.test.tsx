import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useWorkspaceCards, workspaceCardsQueryKey } from './useWorkspaceCards.ts';

const fetchWorkspaceCards = vi.hoisted(() => vi.fn());
vi.mock('../../workspaces.api.ts', () => ({ fetchWorkspaceCards }));

describe('useWorkspaceCards', () => {
  it('lives under the shared organization list key', () => {
    expect(workspaceCardsQueryKey.slice(0, 2)).toEqual(['tenancy', 'my-organizations']);
  });

  it('returns the cards', async () => {
    fetchWorkspaceCards.mockResolvedValue([{ id: 'org_1' }]);
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useWorkspaceCards(), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual([{ id: 'org_1' }]));
  });
});
