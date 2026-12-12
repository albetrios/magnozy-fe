import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { AudienceActionsProvider } from './AudienceActionsProvider.tsx';
import { useAudienceActions } from './useAudienceActions.ts';

describe('useAudienceActions', () => {
  it('is null outside the audience page', () => {
    const { result } = renderHook(() => useAudienceActions());
    expect(result.current).toBeNull();
  });

  it('lends the page’s contact deletion and account', () => {
    const schedule = vi.fn();
    // The provider owns the contact-delete mutation its scheduled commit runs.
    const queryClient = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        <AudienceActionsProvider schedule={schedule} accountId="cha_1">
          {children}
        </AudienceActionsProvider>
      </QueryClientProvider>
    );
    const { result } = renderHook(() => useAudienceActions(), { wrapper });
    expect(result.current?.accountId).toBe('cha_1');
    result.current?.removeContact({ id: 'ct_1', handle: '@sunny' });
    expect(schedule).toHaveBeenCalledWith(
      expect.objectContaining({ ids: ['ct_1'], commit: expect.any(Function) }),
    );
  });
});
