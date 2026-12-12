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
  const spy = useScrollSpy(bodyRef);
  const [surface, hoverSurface, setSurface] = useHoverSync<PreviewSurface>(
    surfaceOfStep('trigger', trigger),
  );
  const dryRun = useDryRun(trigger);

  const jump = (step: BuilderStep | 'trigger') => {
    spy.lockTo(step === 'trigger' ? null : step);
    setSurface(surfaceOfStep(step, trigger));
    bodyRef.current
      ?.querySelector(`[data-step="${step}"]`)
      ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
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
