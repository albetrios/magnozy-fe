import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDeferredDeletion } from './useDeferredDeletion.ts';

describe('useDeferredDeletion (D34)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('hides the rows at once and erases only after 7,000ms', async () => {
    const commit = vi.fn(async () => undefined);
    const { result } = renderHook(() => useDeferredDeletion());
    act(() =>
      result.current.schedule({
        ids: ['ct_1'],
        pendingMessage: 'Deleting…',
        committedMessage: 'Deleted',
        commit,
      }),
    );
    expect(result.current.hidden.has('ct_1')).toBe(true);
    await act(async () => {
      vi.advanceTimersByTime(6_999);
    });
    expect(commit).not.toHaveBeenCalled();
    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(commit).toHaveBeenCalledTimes(1);
  });

  it('cancels what is still waiting when the page goes', async () => {
    const commit = vi.fn(async () => undefined);
    const { result, unmount } = renderHook(() => useDeferredDeletion());
    act(() =>
      result.current.schedule({
        ids: ['ct_1'],
        pendingMessage: 'Deleting…',
        committedMessage: 'Deleted',
        commit,
      }),
    );
    unmount();
    await act(async () => {
      vi.advanceTimersByTime(10_000);
    });
    expect(commit).not.toHaveBeenCalled();
  });
});
