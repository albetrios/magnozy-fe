import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { contactFixture } from '../../audience.fixtures.ts';
import { audienceQueryKeys } from '../../audience-query-keys.ts';
import { useContacts, useCreateProperty } from './useAudience.ts';

const { listContacts, createContactProperty } = vi.hoisted(() => ({
  listContacts: vi.fn(),
  createContactProperty: vi.fn(),
}));
vi.mock('../../audience-api.ts', () => ({ listContacts, createContactProperty }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

/** A wrapper over a client the test seeds. */
function wrapperOf(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe('useAudience', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listContacts.mockReset();
    createContactProperty.mockReset();
  });

  it('starts the list at the URL’s page cursor', async () => {
    listContacts.mockResolvedValue({
      rows: [contactFixture()],
      next: null,
      hasMore: false,
      estimatedTotal: 1,
    });
    const { result } = renderHook(
      () => useContacts('cha_a', { has_email: 'true' }, 'c1'),
      {
        wrapper,
      },
    );
    await waitFor(() => expect(result.current.rows).toHaveLength(1));
    expect(listContacts).toHaveBeenCalledWith('cha_a', { has_email: 'true' }, 'c1');
  });

  it('numbers a key the account already has and sends options for any language (#51)', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(audienceQueryKeys.properties('org_1', 'cha_a'), [
      { id: 'cpr_1', key: 'property', label: 'સ્તર', type: 'text', options: null },
    ]);
    createContactProperty.mockResolvedValue({
      id: 'cpr_2',
      key: 'property_2',
      label: 'શહેર',
      type: 'one_of',
      options: null,
    });
    const { result } = renderHook(() => useCreateProperty('cha_a'), {
      wrapper: wrapperOf(client),
    });
    await act(async () => {
      await result.current.mutateAsync({
        label: 'શહેર',
        type: 'one_of',
        options: 'Gold, ચાંદી, સોનું',
      });
    });
    expect(createContactProperty).toHaveBeenCalledWith({
      channelAccountId: 'cha_a',
      key: 'property_2',
      label: 'શહેર',
      type: 'one_of',
      options: [
        { value: 'gold', label: 'Gold' },
        { value: 'option_2', label: 'ચાંદી' },
        { value: 'option_3', label: 'સોનું' },
      ],
    });
  });
});
