import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { usePauseAccount } from './useConnectedAccounts.ts';

const api = vi.hoisted(() => ({
  pauseAccount: vi.fn(async () => undefined),
  resumeAccount: vi.fn(async () => undefined),
}));
vi.mock('./connected-accounts-api.ts', () => api);

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => usePauseAccount(), { wrapper });
  return { result, invalidate };
}

describe('usePauseAccount', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
  });

  it.each([
    ['pausing', true, api.pauseAccount],
    ['resuming', false, api.resumeAccount],
  ])(
    "refreshes the shell's account list after %s, so the broadcasts notice follows",
    async (_label, pause, call) => {
      const { result, invalidate } = setup();
      await act(() => result.current.mutateAsync({ id: 'cha_1', pause }));
      expect(call).toHaveBeenCalledWith('cha_1');
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: ['channel-accounts', 'org_1'],
      });
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: ['settings', 'connected-accounts', 'org_1'],
      });
    },
  );
});
