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
    const wrapper = ({ children }: { children: ReactNode }) => (
      <AudienceActionsProvider schedule={schedule} accountId="cha_1">
        {children}
      </AudienceActionsProvider>
    );
    const { result } = renderHook(() => useAudienceActions(), { wrapper });
    expect(result.current?.accountId).toBe('cha_1');
    result.current?.removeContact({ id: 'ct_1', handle: '@sunny' });
    expect(schedule).toHaveBeenCalledWith(expect.objectContaining({ ids: ['ct_1'] }));
  });
});
