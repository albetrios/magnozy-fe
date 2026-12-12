import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDryRun } from './useDryRun.ts';

describe('useDryRun', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('plays the story frames and stops by itself', () => {
    const { result } = renderHook(() => useDryRun('story_reply'));
    act(() => result.current.play());
    expect(result.current.stage).toBe('story');
    act(() => vi.advanceTimersByTime(2100));
    expect(result.current.stage).toBe('messages');
    act(() => vi.advanceTimersByTime(2100));
    expect(result.current.stage).toBe('complete');
    act(() => vi.advanceTimersByTime(1900));
    expect(result.current.playing).toBe(false);
  });

  it('stops on demand', () => {
    const { result } = renderHook(() => useDryRun('comment'));
    act(() => result.current.play());
    act(() => result.current.stop());
    expect(result.current.stage).toBeNull();
  });
});
