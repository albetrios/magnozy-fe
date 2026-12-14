import { afterEach, describe, expect, it, vi } from 'vitest';

import { prefersReducedMotion } from './prefers-reduced-motion.ts';

describe('prefersReducedMotion', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.removeAttribute('data-reduce-motion');
  });

  it('returns true when matchMedia reports reduce', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });
    expect(prefersReducedMotion()).toBe(true);
  });

  it('returns false when motion is allowed', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: false,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });
    expect(prefersReducedMotion()).toBe(false);
  });

  it('returns true when the in-app Reduce motion switch is on, whatever the OS says', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: false,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });
    document.documentElement.setAttribute('data-reduce-motion', '');
    expect(prefersReducedMotion()).toBe(true);
  });
});
