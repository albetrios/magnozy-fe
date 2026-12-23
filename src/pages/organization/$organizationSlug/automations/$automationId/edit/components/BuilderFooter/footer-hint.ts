import { BUILDER_KEYS as KEYS } from '../../edit.constants.ts';

/**
 * Pure: the hint when nothing blocks — what Save does in this status. A live automation that
 * answers nobody (stopped, or held back by its account or dates) is not called live.
 */
export function statusHintKey(
  status: 'draft' | 'live' | 'paused',
  isHeldBack = false,
): string {
  if (status === 'live')
    return isHeldBack ? KEYS.footer.hintNotAnswering : KEYS.footer.hintLive;
  return status === 'paused' ? KEYS.footer.hintPaused : KEYS.footer.hintDraft;
}

/**
 * Pure: the footer hint — none for Viewers; "Name your automation to save it" while the name
 * is empty; else the first go-live problem, else what Save does.
 */
export function footerHintKey(options: {
  canWrite: boolean;
  nameMissing: boolean;
  hasIssue: boolean;
  status: 'draft' | 'live' | 'paused';
  isHeldBack?: boolean;
}): string | null {
  if (!options.canWrite) return null;
  if (options.nameMissing) return KEYS.toast.needName;
  return options.hasIssue
    ? null
    : statusHintKey(options.status, options.isHeldBack === true);
}
