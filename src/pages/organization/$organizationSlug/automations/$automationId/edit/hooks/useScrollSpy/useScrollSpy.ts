import { type RefObject, useEffect, useRef, useState } from 'react';

import { BUILDER_TIMING_MS } from '../../edit.constants.ts';
import type { BuilderStep } from '../../edit.rail.ts';

/** Pure: the last section whose top has passed the reading line (a quarter down the body). */
export function sectionInView(
  sections: readonly { step: string; top: number }[],
  bodyTop: number,
  bodyHeight: number,
): string | null {
  const line = bodyTop + bodyHeight / 4;
  let current: string | null = sections[0]?.step ?? null;
  for (const section of sections) {
    if (section.top <= line) current = section.step;
  }
  return current;
}

/**
 * The rail's scroll-spy: which section is in view. A rail jump names its section at once and
 * locks the spy for 800ms (H:7151), so the smooth scroll does not light the sections it passes.
 */
export function useScrollSpy(
  bodyRef: RefObject<HTMLElement | null>,
  /** Called when scrolling brings another section into view (the phone follows it). */
  onSection?: (step: BuilderStep) => void,
) {
  const [current, setCurrent] = useState<BuilderStep | null>(null);
  const lockedUntil = useRef(0);
  const shown = useRef<string | null>(null);
  const onSectionRef = useRef(onSection);
  useEffect(() => {
    onSectionRef.current = onSection;
  });

  useEffect(() => {
    // Listen on the document (capture: scroll does not bubble) and match the body there: the
    // sheet's portal mounts the body after this effect runs, so `bodyRef.current` is still
    // null on mount and a listener on it would never be attached.
    const onScroll = (event: Event) => {
      const body = bodyRef.current;
      if (!body || event.target !== body) return;
      if (Date.now() < lockedUntil.current) return;
      const box = body.getBoundingClientRect();
      const sections = [...body.querySelectorAll<HTMLElement>('[data-step]')]
        .filter((element) => element.dataset.step !== 'trigger')
        .map((element) => ({
          step: element.dataset.step ?? '',
          top: element.getBoundingClientRect().top,
        }));
      const step = sectionInView(sections, box.top, box.height) as BuilderStep | null;
      setCurrent(step);
      if (step && step !== shown.current) {
        shown.current = step;
        onSectionRef.current?.(step);
      }
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', onScroll, { capture: true });
  }, [bodyRef]);

  const lockTo = (step: BuilderStep | null) => {
    lockedUntil.current = Date.now() + BUILDER_TIMING_MS.spyLock;
    shown.current = step;
    setCurrent(step);
  };
  return { current, lockTo };
}
