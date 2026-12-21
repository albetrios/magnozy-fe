import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  useAudienceSegments,
  useRuleCounts,
  useSaveSegment,
  useSegmentCounts,
} from './useAudienceSegments.ts';

const { listContacts, segmentsApi } = vi.hoisted(() => ({
  listContacts: vi.fn(),
  segmentsApi: {
    listAudienceSegments: vi.fn(),
    saveAudienceSegment: vi.fn(),
    countAudienceSegment: vi.fn(),
  },
}));
vi.mock('../../audience-api.ts', () => ({ listContacts }));
vi.mock('../../audience-segments.ts', () => segmentsApi);

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const SEARCH = { q: '', tag: '', sort: 'recent', page: '' } as const;

describe('useAudienceSegments', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listContacts.mockReset();
    for (const fn of Object.values(segmentsApi)) fn.mockReset();
  });

  it('lists the segments and saves a new one with an idempotency key', async () => {
    const phones = {
      id: 'seg_1',
      name: 'Phones',
      rules: [{ kind: 'phone', value: 'has' }],
    };
    segmentsApi.listAudienceSegments
      .mockResolvedValueOnce([])
      .mockResolvedValue([phones]);
    segmentsApi.saveAudienceSegment.mockResolvedValue(phones);
    const { result } = renderHook(
      () => ({ list: useAudienceSegments('cha_hook'), save: useSaveSegment('cha_hook') }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.list.data).toEqual([]));
    await act(async () => {
      await result.current.save.mutateAsync({
        name: 'Phones',
        rules: phones.rules as never,
      });
    });
    expect(segmentsApi.saveAudienceSegment).toHaveBeenCalledWith(
      'cha_hook',
      'Phones',
      phones.rules,
      expect.any(String),
    );
    await waitFor(() => expect(result.current.list.data).toHaveLength(1));
  });

  it('counts each rule set from the contacts estimate', async () => {
    listContacts.mockResolvedValue({
      rows: [],
      next: null,
      hasMore: false,
      estimatedTotal: 9,
    });
    const { result } = renderHook(
      () => useRuleCounts('cha_hook', SEARCH, [[], [{ kind: 'email', value: 'has' }]], 0),
      { wrapper },
    );
    await waitFor(() => expect(result.current).toEqual([9, 9]));
    expect(listContacts).toHaveBeenCalledTimes(2);
  });

  it('asks a repeated rule set or segment once and fans the count back (A7)', async () => {
    listContacts.mockResolvedValue({
      rows: [],
      next: null,
      hasMore: false,
      estimatedTotal: 4,
    });
    segmentsApi.countAudienceSegment.mockImplementation((_account, segmentId: string) =>
      Promise.resolve({ matched: segmentId === 'seg_1' ? 1 : 2, is_counting: false }),
    );
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    // The segment menu with no filter: All (`[]`) and the custom rules (`[]`) are one count.
    const { result } = renderHook(
      () => ({
        rules: useRuleCounts('cha_hook', SEARCH, [[], []], 0),
        segments: useSegmentCounts('cha_hook', ['seg_1', 'seg_2', 'seg_1']),
      }),
      { wrapper },
    );
    await waitFor(() =>
      expect(result.current).toEqual({ rules: [4, 4], segments: [1, 2, 1] }),
    );
    expect(listContacts).toHaveBeenCalledTimes(1);
    expect(segmentsApi.countAudienceSegment).toHaveBeenCalledTimes(2);
    const logged = [...warn.mock.calls, ...error.mock.calls].flat().join(' ');
    expect(logged).not.toContain('Duplicate Queries');
    warn.mockRestore();
    error.mockRestore();
  });

  it('counts saved segments with the audience count', async () => {
    segmentsApi.countAudienceSegment.mockResolvedValue({
      matched: 12,
      is_counting: false,
    });
    const { result } = renderHook(() => useSegmentCounts('cha_hook', ['seg_1']), {
      wrapper,
    });
    await waitFor(() => expect(result.current).toEqual([12]));
    expect(segmentsApi.countAudienceSegment).toHaveBeenCalledWith(
      'cha_hook',
      'seg_1',
      expect.any(String),
    );
  });
});
