import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MEDIA_QUERIES, useMediaQuery } from './useMediaQuery.ts';

function mockMatchMedia(matches: boolean) {
  const listeners = new Set<() => void>();
  const list = {
    matches,
    media: '',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    dispatchEvent: vi.fn(),
  };
  vi.spyOn(window, 'matchMedia').mockReturnValue(list as unknown as MediaQueryList);
  return {
    set(next: boolean) {
      list.matches = next;
      for (const listener of listeners) listener();
    },
  };
}

afterEach(() => vi.restoreAllMocks());

describe('useMediaQuery', () => {
  it('reports the query and follows its changes', () => {
    const media = mockMatchMedia(true);
    const { result } = renderHook(() => useMediaQuery(MEDIA_QUERIES.desktop));
    expect(result.current).toBe(true);
    act(() => media.set(false));
    expect(result.current).toBe(false);
  });

  it('names the launch breakpoints', () => {
    expect(MEDIA_QUERIES).toEqual({
      dialog: '(min-width: 40rem)',
      desktop: '(min-width: 48rem)',
      wide: '(min-width: 56.25rem)',
    });
  });
});
