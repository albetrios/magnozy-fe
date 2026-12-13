import i18n from './i18n.ts';
import { I18N_NAMESPACES } from './namespaces.ts';

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** Key paths of the short "ago" copy, in `common` (any surface can show one). */
const AGO_KEYS = {
  now: 'ago.now',
  minutes: 'ago.minutes',
  hours: 'ago.hours',
  days: 'ago.days',
} as const;

/**
 * The prototype's short "ago" (fwAgo — inbox, audience, broadcasts): "Just now" under a
 * minute, then "8m ago", "21h ago", "3d ago" — floored, never a calendar date. The number
 * goes through the caller's `formatNumber` (from `useLocaleFormat`) so the Appearance number
 * style applies. An unparseable timestamp gives an empty string.
 */
export function formatAgo(
  iso: string,
  formatNumber: (value: number) => string,
  now: number = Date.now(),
): string {
  const at = Date.parse(iso);
  if (Number.isNaN(at)) return '';
  const diff = Math.max(0, now - at);
  const ns = I18N_NAMESPACES.common;
  if (diff < MINUTE_MS) return i18n.t(AGO_KEYS.now, { ns });
  if (diff < HOUR_MS)
    return i18n.t(AGO_KEYS.minutes, {
      ns,
      n: formatNumber(Math.floor(diff / MINUTE_MS)),
    });
  if (diff < DAY_MS)
    return i18n.t(AGO_KEYS.hours, { ns, n: formatNumber(Math.floor(diff / HOUR_MS)) });
  return i18n.t(AGO_KEYS.days, { ns, n: formatNumber(Math.floor(diff / DAY_MS)) });
}
