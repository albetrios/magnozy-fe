import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useHoverSync } from './useHoverSync.ts';

describe('useHoverSync', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('follows a hover after 130ms, a direct set at once', () => {
    const { result } = renderHook(() => useHoverSync('src'));
    act(() => result.current[1]('dm'));
    act(() => vi.advanceTimersByTime(129));
    expect(result.current[0]).toBe('src');
    act(() => vi.advanceTimersByTime(1));
    expect(result.current[0]).toBe('dm');
    act(() => result.current[2]('inbox'));
    expect(result.current[0]).toBe('inbox');
  });
});
