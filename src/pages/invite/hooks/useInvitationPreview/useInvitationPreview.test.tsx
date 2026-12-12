import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useInvitationPreview } from './useInvitationPreview.ts';

const fetchInvitationPreview = vi.hoisted(() => vi.fn());
vi.mock('../../invite.api.ts', () => ({ fetchInvitationPreview }));

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
}

describe('useInvitationPreview', () => {
  beforeEach(() => fetchInvitationPreview.mockReset());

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
});
