/**
 * True when the user prefers reduced motion — the OS setting OR the in-app
 * "Reduce motion" switch (D62), which puts `data-reduce-motion` on <html> — or
 * when `matchMedia` is unavailable.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  if (document.documentElement.hasAttribute('data-reduce-motion')) return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
