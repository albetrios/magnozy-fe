import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useBuilderView } from './useBuilderView.ts';

describe('useBuilderView', () => {
  it('lights a jumped-to step and shows its screen', () => {
    const { result } = renderHook(() => useBuilderView({ current: null }, 'comment'));
    expect(result.current.surface).toBe('src');
    act(() => result.current.jump('messages'));
    expect(result.current.current).toBe('messages');
    expect(result.current.surface).toBe('dm');
  });
});
