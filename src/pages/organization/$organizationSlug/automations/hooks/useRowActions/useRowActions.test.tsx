import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { AutomationRow } from '../../shared/automation-contracts.ts';
import { allowWrite, useRowActions } from './useRowActions.ts';

const row: AutomationRow = {
  id: 'aut_1',
  name: 'Send the guide',
  status: 'live',
  triggerType: 'comment',
  answersAnything: false,
  health: 'healthy',
  stoppedReason: null,
  hasWindow: false,
  runsStarted: 0,
  tappedPercent: null,
  lastTriggeredAt: null,
  updatedAt: '2026-12-12T00:00:00Z',
  createdAt: '2026-12-12T00:00:00Z',
};

function createQueryWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe('allowWrite', () => {
  it('calls the denied toast for a viewer', () => {
    const denied = vi.fn();
    expect(allowWrite(false, denied)).toBe(false);
    expect(denied).toHaveBeenCalled();
    expect(allowWrite(true, denied)).toBe(true);
  });
});

describe('useRowActions', () => {
  it('asks to pause a live row with follow-ups kept', () => {
    const { result } = renderHook(
      () =>
        useRowActions({
          canCreate: true,
          canWrite: true,
          canDelete: true,
          isFirstLive: false,
          openRow: vi.fn(),
        }),
      { wrapper: createQueryWrapper() },
    );
    act(() => result.current.askToggle(row));
    expect(result.current.pending?.kind).toBe('pause');
    expect(result.current.keepFollowUps).toBe(true);
  });

  it('keeps a viewer out of the confirm', () => {
    const { result } = renderHook(
      () =>
        useRowActions({
          canCreate: false,
          canWrite: false,
          canDelete: false,
          isFirstLive: false,
          openRow: vi.fn(),
        }),
      { wrapper: createQueryWrapper() },
    );
    act(() => result.current.askDelete(row));
    expect(result.current.pending).toBeNull();
  });
});
