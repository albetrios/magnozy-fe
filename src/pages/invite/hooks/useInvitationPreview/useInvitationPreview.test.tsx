import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { queryClient } from '@/core/http/queryClient.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';

import { useInvitationPreview } from './useInvitationPreview.ts';

const fetchInvitationPreview = vi.hoisted(() => vi.fn());
vi.mock('../../invite.api.ts', () => ({ fetchInvitationPreview }));

/** The app's own query defaults (its retry rule), without the back-off wait. */
function wrapper({ children }: { children: ReactNode }) {
  const defaults = queryClient.getDefaultOptions();
  const client = new QueryClient({
    defaultOptions: { ...defaults, queries: { ...defaults.queries, retryDelay: 0 } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const refusal = (status: number) =>
  new HttpError(`HTTP ${status}`, status, '/preview', 'POST');

describe('useInvitationPreview', () => {
  beforeEach(() => {
    fetchInvitationPreview.mockReset();
  });

  it('reads the preview with the link token', async () => {
    fetchInvitationPreview.mockResolvedValue({ state: 'valid' });
    const { result } = renderHook(() => useInvitationPreview('inv_abc', 'tok'), {
      wrapper,
    });
    await waitFor(() => expect(result.current.data).toEqual({ state: 'valid' }));
    expect(fetchInvitationPreview).toHaveBeenCalledWith('inv_abc', 'tok');
  });

  it('asks nothing without a token', () => {
    renderHook(() => useInvitationPreview('inv_abc', ''), { wrapper });
    expect(fetchInvitationPreview).not.toHaveBeenCalled();
  });

  it.each([400, 404])('asks once when the server answers %i (bug #2)', async (status) => {
    fetchInvitationPreview.mockImplementation(async () => {
      throw refusal(status);
    });
    const { result } = renderHook(() => useInvitationPreview('inv_bad', 'tok'), {
      wrapper,
    });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(fetchInvitationPreview).toHaveBeenCalledTimes(1);
  });

  it('retries a server failure as the app does', async () => {
    fetchInvitationPreview.mockImplementation(async () => {
      throw refusal(503);
    });
    const { result } = renderHook(() => useInvitationPreview('inv_abc', 'tok'), {
      wrapper,
    });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(fetchInvitationPreview).toHaveBeenCalledTimes(3);
  });
});
