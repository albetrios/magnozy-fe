import type { DisplayStatus } from '../../../../shared/automation-contracts.ts';
import { BUILDER_KEYS as KEYS } from '../../edit.constants.ts';

/** Pure: the hint when nothing blocks — what Save does in this status. */
export function statusHintKey(status: DisplayStatus): string {
  return {
    draft: KEYS.footer.hintDraft,
    live: KEYS.footer.hintLive,
    paused: KEYS.footer.hintPaused,
    stopped: KEYS.footer.hintStopped,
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
