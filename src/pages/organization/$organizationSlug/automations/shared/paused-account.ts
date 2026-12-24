import type { TFunction } from 'i18next';

import { AUTOMATIONS_KEYS as KEYS } from '../automations.constants.ts';

/** The account is paused in Settings (AU-S1): which one, and whether this member may resume it. */
export interface PausedAccount {
  accountId: string;
  canResume: boolean;
}

/**
 * Pure: the paused account in words — "@nora is paused." and that nothing answers meanwhile. The
 * page's top line and both go-live confirms say it, so none promises answers the pause holds back.
 */
export function pausedAccountWords(
  t: TFunction,
  { handle, canResume }: { handle: string | null; canResume: boolean },
): { mark: string; line: string } {
  return {
    mark: t(KEYS.hero.paused, { handle }),
    line: t(canResume ? KEYS.hero.linePaused : KEYS.hero.linePausedViewer),
  };
}

/** Pure: {@link pausedAccountWords} as one line for a go-live confirm; `null` while the account works. */
export function pausedAccountNote(
  t: TFunction,
  { handle, paused }: { handle: string | null; paused: PausedAccount | null },
): string | null {
  if (!paused) return null;
  const { mark, line } = pausedAccountWords(t, { handle, canResume: paused.canResume });
  return `${mark} ${line}`;
}
