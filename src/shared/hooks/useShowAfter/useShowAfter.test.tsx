import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SKELETON_DELAY_MS, useShowAfter } from './useShowAfter.ts';

describe('useShowAfter', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('stays hidden for the delay, then shows', () => {
    const { result } = renderHook(() => useShowAfter());
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(SKELETON_DELAY_MS - 1));
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(true);
  });

  it('shows at once with no delay', () => {
    const { result } = renderHook(() => useShowAfter(0));
    expect(result.current).toBe(true);
  });
});
