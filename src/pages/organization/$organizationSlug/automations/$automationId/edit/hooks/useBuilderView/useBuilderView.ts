import type { RefObject } from 'react';

import type { TriggerType } from '../../../../shared/automation-contracts.ts';
import { type PreviewSurface, surfaceOfStep } from '../../edit.preview.ts';
import type { BuilderStep } from '../../edit.rail.ts';
import { useDryRun } from '../useDryRun/index.ts';
import { useHoverSync } from '../useHoverSync/index.ts';
import { useScrollSpy } from '../useScrollSpy/index.ts';

/**
 * What the builder shows where (L28): the rail's lit step (scroll-spy, locked 800ms after a
 * jump), the phone's screen (follows a hovered section after 130ms, or a tab), and the dry run.
 */
export function useBuilderView(
  bodyRef: RefObject<HTMLDivElement | null>,
  trigger: TriggerType,
) {
  const [surface, hoverSurface, setSurface] = useHoverSync<PreviewSurface>(
    surfaceOfStep('trigger', trigger),
  );
  // Scrolling a section into view shows its screen (the messages show the DM, prototype).
  const spy = useScrollSpy(bodyRef, (step) => setSurface(surfaceOfStep(step, trigger)));
  const dryRun = useDryRun(trigger);

  const jump = (step: BuilderStep | 'trigger') => {
    spy.lockTo(step === 'trigger' ? null : step);
    setSurface(surfaceOfStep(step, trigger));
    // Scroll the body only: `scrollIntoView` also scrolls the sheet's own clipped ancestors,
    // which slid the header and preview out of view (go-live jump to a flagged step).
    const body = bodyRef.current;
    const target = body?.querySelector<HTMLElement>(`[data-step="${step}"]`);
    if (!(body && target)) return;
    const top =
      target.getBoundingClientRect().top -
      body.getBoundingClientRect().top +
      body.scrollTop;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    body.scrollTo?.({ top: Math.max(0, top - 14), behavior: reduce ? 'auto' : 'smooth' });
  };

  return {
    current: spy.current,
    jump,
    surface,
    setSurface,
    hoverStep: (step: BuilderStep | 'trigger') =>
      hoverSurface(surfaceOfStep(step, trigger)),
    dryRun,
  };
}
