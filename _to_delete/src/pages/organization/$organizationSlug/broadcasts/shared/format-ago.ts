import type { TFunction } from 'i18next';

import { BROADCASTS_KEYS } from '../broadcasts.constants.ts';

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/**
 * The prototype's short "ago" (broadcasts.md / broadcast-report.md › times, fwAgo): "Just now"
 * under a minute, then "8m ago", "21h ago", "3d ago" — floored, never a
 * calendar date. The number goes through the caller's `formatNumber` so the
 * Appearance number style applies.
 */
export function formatAgo(
  iso: string,
  t: TFunction,
  formatNumber: (value: number) => string,
  now: number = Date.now(),
): string {
  const at = Date.parse(iso);
  if (Number.isNaN(at)) return '';
  const diff = Math.max(0, now - at);
  if (diff < MINUTE_MS) return t(BROADCASTS_KEYS.ago.now);
  if (diff < HOUR_MS) {
    return t(BROADCASTS_KEYS.ago.minutes, {
      n: formatNumber(Math.floor(diff / MINUTE_MS)),
    });
  }
  if (diff < DAY_MS) {
    return t(BROADCASTS_KEYS.ago.hours, { n: formatNumber(Math.floor(diff / HOUR_MS)) });
  }
  return t(BROADCASTS_KEYS.ago.days, { n: formatNumber(Math.floor(diff / DAY_MS)) });
}
