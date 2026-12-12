import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useGoLive } from './useGoLive.ts';

function Wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
}

const base = {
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
    expect(jump).toHaveBeenCalledWith('keywords');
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
