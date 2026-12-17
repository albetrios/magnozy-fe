import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useShownWindow } from './useShownWindow.ts';

describe('useShownWindow', () => {
  it('shows 20, then 20 more per load, and stops at the end', () => {
    const { result } = renderHook(() => useShownWindow(45, 'all'));
    expect(result.current.count).toBe(20);
    expect(result.current.paging.hasNextPage).toBe(true);
    act(() => result.current.paging.fetchNextPage?.());
    expect(result.current.count).toBe(40);
    act(() => result.current.paging.fetchNextPage?.());
    expect(result.current.count).toBe(60);
    expect(result.current.paging.hasNextPage).toBe(false);
  });

  it('starts again from 20 when the filter changes', () => {
    const { result, rerender } = renderHook(({ key }) => useShownWindow(45, key), {
      initialProps: { key: 'all' },
    });
    act(() => result.current.paging.fetchNextPage?.());
    expect(result.current.count).toBe(40);
    rerender({ key: 'live' });
    expect(result.current.count).toBe(20);
  });

  it('has no more when the list fits', () => {
    const { result } = renderHook(() => useShownWindow(12, 'all'));
    expect(result.current.paging.hasNextPage).toBe(false);
  });
});
