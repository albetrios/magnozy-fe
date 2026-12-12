import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { sectionInView, useScrollSpy } from './useScrollSpy.ts';

describe('sectionInView', () => {
  it('names the last section past the reading line', () => {
    const sections = [
      { step: 'keywords', top: 0 },
      { step: 'messages', top: 180 },
      { step: 'tags', top: 600 },
    ];
    expect(sectionInView(sections, 0, 800)).toBe('messages');
    expect(sectionInView([], 0, 800)).toBeNull();
  });
});

describe('useScrollSpy', () => {
  it('names a jumped-to section at once', () => {
    const { result } = renderHook(() => useScrollSpy({ current: null }));
    act(() => result.current.lockTo('tags'));
    expect(result.current.current).toBe('tags');
  });
});
