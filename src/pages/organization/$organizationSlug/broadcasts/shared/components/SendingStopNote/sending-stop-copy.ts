import type { TFunction } from 'i18next';

import { RECONNECT_STOP_REASONS } from '@/shared/api/channel-accounts-contracts.ts';

import { BROADCASTS_KEYS } from '../../../broadcasts.constants.ts';
import type { SendingStop } from '../../broadcasts-contracts.ts';

const KEYS = BROADCASTS_KEYS.hold;

/** Whether only a reconnect of the account ends the stop. */
export function needsReconnect(stop: SendingStop): boolean {
  return RECONNECT_STOP_REASONS.includes(stop.reason);
}

/** Why the sending stopped, and when it goes on or what ends it (bug 26, D15). */
export function sendingStopLine(
  t: TFunction,
  stop: SendingStop,
  handle: string | null,
  formatEnd: (iso: string) => { text: string; isToday: boolean },
): string {
  if (needsReconnect(stop)) return t(KEYS.reconnect, { handle });
  if (stop.reason === 'access_off') return t(KEYS.accessOff, { handle });
  if (stop.stop_until === null) return t(KEYS.other, { handle });
  const { text, isToday } = formatEnd(stop.stop_until);
  const [today, otherDay] =
    stop.reason === 'too_fast'
      ? [KEYS.tooFast, KEYS.tooFastDay]
      : [KEYS.until, KEYS.untilDay];
  return t(isToday ? today : otherDay, { handle, time: text });
}

/**
 * When the sending goes on, in the viewer's zone and format: the time alone today, with its day
 * on any other day.
 */
export function stopEndText(
  iso: string,
  now: Date,
  formatDate: (at: string | Date, options: Intl.DateTimeFormatOptions) => string,
): { text: string; isToday: boolean } {
  const dayOf = (at: string | Date) =>
    formatDate(at, { year: 'numeric', month: 'numeric', day: 'numeric' });
  const time: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
  const isToday = dayOf(iso) === dayOf(now);
  const options = isToday ? time : { day: 'numeric', month: 'short', ...time };
  return { text: formatDate(iso, options as Intl.DateTimeFormatOptions), isToday };
}
