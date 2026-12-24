import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { myOrganizationsQueryKey } from '@/shared/tenancy/my-organization-summaries.ts';

import {
  useDisconnectAccount,
  useDisconnectBusiness,
  usePauseAccount,
} from './useConnectedAccounts.ts';

const api = vi.hoisted(() => ({
  pauseAccount: vi.fn(async () => undefined),
  resumeAccount: vi.fn(async () => undefined),
  disconnectAccount: vi.fn(async () => undefined),
  disconnectBusiness: vi.fn(async () => undefined),
}));
vi.mock('./connected-accounts-api.ts', () => api);

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => usePauseAccount(), { wrapper });
  return { result, invalidate, client };
}

function setupDisconnect(
  hook: typeof useDisconnectAccount | typeof useDisconnectBusiness,
) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => hook(), { wrapper });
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

  it.each([
    ['pausing', true],
    ['resuming', false],
  ])(
    'after %s, the workspaces page reads its live counts again (AU-S1)',
    async (_label, pause) => {
      const { result, client } = setup();
      const cards = [...myOrganizationsQueryKey, 'cards'];
      client.setQueryData(cards, [{ liveAutomations: 3 }]);
      await act(() => result.current.mutateAsync({ id: 'cha_1', pause }));
      expect(client.getQueryState(cards)?.isInvalidated).toBe(true);
    },
  );
});

describe('useDisconnectAccount and useDisconnectBusiness', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
  });

  it.each([
    ['an account', useDisconnectAccount, api.disconnectAccount, 'cha_1'],
    ['a business', useDisconnectBusiness, api.disconnectBusiness, 'chc_1'],
  ] as const)(
    "refreshes the shell's account list after disconnecting %s, so the top bar drops it (bug 9)",
    async (_label, hook, call, id) => {
      const { result, invalidate } = setupDisconnect(hook);
      await act(() => result.current.mutateAsync(id));
      expect(call.mock.calls[0]?.[0]).toBe(id);
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: ['channel-accounts', 'org_1'],
      });
      // The disconnect cancelled its unfinished broadcasts: the broadcasts page reads them again.
      expect(invalidate).toHaveBeenCalledWith({ queryKey: ['broadcasts', 'org_1'] });
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: ['settings', 'connected-accounts', 'org_1'],
      });
    },
  );
});
