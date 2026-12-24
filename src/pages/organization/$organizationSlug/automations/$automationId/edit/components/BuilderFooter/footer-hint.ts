import type { DisplayStatus } from '../../../../shared/automation-contracts.ts';
import { BUILDER_KEYS as KEYS } from '../../edit.constants.ts';

/**
 * Pure: the hint when nothing blocks — what Save does in the status shown. One held back by its
 * account's pause or its dates answers nobody, so it is not called live (AU-L2, AU-S1).
 */
export function statusHintKey(status: DisplayStatus): string {
  return {
    draft: KEYS.footer.hintDraft,
    live: KEYS.footer.hintLive,
    paused: KEYS.footer.hintPaused,
    stopped: KEYS.footer.hintStopped,
    accountPaused: KEYS.footer.hintNotAnswering,
    datesEnded: KEYS.footer.hintNotAnswering,
    notStarted: KEYS.footer.hintNotAnswering,
  }[status];
}

/**
 * Pure: the footer hint — none for Viewers; "Name your automation to save it" while the name
 * is empty; else the first go-live problem, else what Save does.
 */
export function footerHintKey(options: {
  canWrite: boolean;
  nameMissing: boolean;
  hasIssue: boolean;
  status: DisplayStatus;
}): string | null {
  if (!options.canWrite) return null;
  if (options.nameMissing) return KEYS.toast.needName;
  return options.hasIssue ? null : statusHintKey(options.status);
}
