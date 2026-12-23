import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useGoLive } from './useGoLive.ts';

function Wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
}

const base = {
  recheckLocks: vi.fn(),
  detail: null,
  name: 'Guide',
  needsSave: true,
  saveQuietly: vi.fn().mockResolvedValue(null),
  onCreated: vi.fn(),
  onDone: vi.fn(),
};

describe('useGoLive', () => {
  it('names the first problem and jumps to it instead of asking', () => {
    const jump = vi.fn();
    const { result } = renderHook(
      () => useGoLive({ ...base, jump, issues: [{ key: 'keywords', step: 'keywords' }] }),
      { wrapper: Wrapper },
    );
    act(() => result.current.request());
    expect(jump).toHaveBeenCalledWith({ key: 'keywords', step: 'keywords' });
    expect(result.current.asking).toBe(false);
  });

  it('reads the plan again before it refuses a paid step: an upgrade opens it at once', async () => {
    const jump = vi.fn();
    const recheckLocks = vi.fn().mockResolvedValue([]);
    const { result } = renderHook(
      () =>
        useGoLive({
          ...base,
          jump,
          recheckLocks,
          issues: [{ key: 'planEmail', step: 'collect' }],
        }),
      { wrapper: Wrapper },
    );
    await act(async () => {
      result.current.request();
      result.current.request();
      await Promise.resolve();
    });
    expect(recheckLocks).toHaveBeenCalledTimes(1);
    expect(jump).not.toHaveBeenCalled();
    expect(result.current.asking).toBe(true);
  });

  it('still names the paid step when the plan has not changed', async () => {
    const issue = { key: 'planEmail', step: 'collect' } as const;
    const jump = vi.fn();
    const { result } = renderHook(
      () =>
        useGoLive({
          ...base,
          jump,
          recheckLocks: vi.fn().mockResolvedValue([issue]),
          issues: [issue],
        }),
      { wrapper: Wrapper },
    );
    await act(async () => {
      result.current.request();
      await Promise.resolve();
    });
    expect(jump).toHaveBeenCalledWith(issue);
    expect(result.current.asking).toBe(false);
  });

  it('asks to confirm when ready, and stays when the save fails', async () => {
    const { result } = renderHook(
      () => useGoLive({ ...base, jump: vi.fn(), issues: [] }),
      {
        wrapper: Wrapper,
      },
    );
    act(() => result.current.request());
    expect(result.current.asking).toBe(true);
    await act(() => result.current.confirm());
    expect(result.current.celebrating).toBe(false);
  });
});
