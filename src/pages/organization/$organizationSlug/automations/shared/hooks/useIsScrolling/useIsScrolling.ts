import { useEffect, useState } from 'react';

/** How long after the last scroll event the page counts as still scrolling. */
export const SCROLL_SETTLE_MS = 250;

/**
 * Whether the page or any scroller in it moved in the last {@link SCROLL_SETTLE_MS} ms — so a
 * hover card does not pop open on every post the pointer slides over while the user scrolls.
 * One capture listener on the document sees inner scrollers too.
 */
export function useIsScrolling(): boolean {
  const [scrolling, setScrolling] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      setScrolling(true);
      clearTimeout(timer);
      timer = setTimeout(() => setScrolling(false), SCROLL_SETTLE_MS);
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      clearTimeout(timer);
    };
  }, []);
  return scrolling;
}
