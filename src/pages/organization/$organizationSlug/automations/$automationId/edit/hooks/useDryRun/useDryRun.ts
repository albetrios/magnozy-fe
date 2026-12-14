import { useEffect, useState } from 'react';

import type { TriggerType } from '../../../../shared/automation-contracts.ts';
import { dryRunStages, type DryStage, stageDuration } from '../../edit.preview.ts';

/** The preview's dry-run state and controls, as `useDryRun` returns them. */
export interface DryRun {
  /** The frame on screen, or `null` when not playing. */
  stage: DryStage | null;
  playing: boolean;
  play: () => void;
  stop: () => void;
}

/**
 * The preview's dry run (C-product §2.3 #14–15): plays the trigger's frames one after another
 * — 2100ms each, the notification 2300ms, the closing frame 1900ms — then stops by itself.
 */
export function useDryRun(trigger: TriggerType): DryRun {
  const [index, setIndex] = useState<number | null>(null);
  const stages = dryRunStages(trigger);
  const stage = index === null ? null : (stages[index] ?? null);

  useEffect(() => {
    if (stage === null) return;
    const timer = window.setTimeout(() => {
      setIndex((at) => (at === null || at + 1 >= stages.length ? null : at + 1));
    }, stageDuration(stage));
    return () => window.clearTimeout(timer);
  }, [stage, stages.length]);

  // A trigger change mid-run ends the run (its frames no longer apply).
  const [runFor, setRunFor] = useState(trigger);
  if (runFor !== trigger) {
    setRunFor(trigger);
    setIndex(null);
  }

  return {
    stage,
    playing: stage !== null,
    play: () => setIndex(0),
    stop: () => setIndex(null),
  };
}
