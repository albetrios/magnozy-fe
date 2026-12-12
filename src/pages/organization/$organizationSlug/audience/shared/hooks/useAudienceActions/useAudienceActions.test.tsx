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

  it('lends the page’s deletions and account', () => {
    const schedule = vi.fn();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <AudienceActionsProvider deletion={{ schedule }} accountId="cha_1">
        {children}
      </AudienceActionsProvider>
    );
    const { result } = renderHook(() => useAudienceActions(), { wrapper });
    expect(result.current?.accountId).toBe('cha_1');
    expect(result.current?.deletion.schedule).toBe(schedule);
  });
});
