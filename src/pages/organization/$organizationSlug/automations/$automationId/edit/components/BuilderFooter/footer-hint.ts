import { BUILDER_KEYS as KEYS } from '../../edit.constants.ts';

/** Pure: the hint when nothing blocks — what Save does in this status. */
export function statusHintKey(status: 'draft' | 'live' | 'paused'): string {
  if (status === 'live') return KEYS.footer.hintLive;
  return status === 'paused' ? KEYS.footer.hintPaused : KEYS.footer.hintDraft;
}
