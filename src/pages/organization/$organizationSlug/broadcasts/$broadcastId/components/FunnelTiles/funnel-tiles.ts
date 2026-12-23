import type { TFunction } from 'i18next';

import type { Tone } from '@/shared/api/app/app-schema.ts';

import { BROADCASTS_KEYS } from '../../../broadcasts.constants.ts';
import type { Broadcast } from '../../../shared/broadcasts-contracts.ts';

const KEYS = BROADCASTS_KEYS.report;

/** One tile: its tone, value and sub-line. */
export interface Tile {
  key: keyof typeof KEYS.tiles;
  tone: Tone;
  value: number;
  sub: string;
}

/** "{pct}% of sent", or "—" with nothing sent. */
function ofSent(
  t: TFunction,
  value: number,
  sent: number,
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string,
): string {
  if (sent === 0) return t(KEYS.subs.none);
  return t(KEYS.subs.ofSent, {
    percent: formatNumber(value / sent, { style: 'percent' }),
  });
}

/**
 * The line under Sent: who still waits while it sends, then how many of the sent
 * Instagram never confirmed, else that all were delivered.
 */
function sentSub(
  t: TFunction,
  { status, numbers }: Broadcast,
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string,
): string {
  const { matched, sent, unconfirmed, skipped, failed } = numbers;
  const waiting = matched - sent - skipped - failed;
  if (status !== 'done' && waiting > 0) {
    return t(KEYS.subs.waiting, {
      count: waiting,
      formattedCount: formatNumber(waiting),
    });
  }
  if (unconfirmed > 0) {
    return t(KEYS.subs.unconfirmed, {
      count: unconfirmed,
      formattedCount: formatNumber(unconfirmed),
    });
  }
  return t(KEYS.subs.sent);
}

/** The six tiles of a broadcast, from its numbers (broadcast-report.md › Tile subs). */
export function tilesOf(
  t: TFunction,
  broadcast: Broadcast,
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string,
): Tile[] {
  const { matched, sent, skipped, failed, replies, taps } = broadcast.numbers;
  return [
    { key: 'matched', tone: 'lavender', value: matched, sub: t(KEYS.subs.matched) },
    {
      key: 'sent',
      tone: 'mint',
      value: sent,
      sub: sentSub(t, broadcast, formatNumber),
    },
    {
      key: 'skipped',
      tone: 'butter',
      value: skipped,
      sub: skipped === 0 ? t(KEYS.subs.noneSkipped) : t(KEYS.subs.skipped),
    },
    {
      key: 'failed',
      tone: 'blush',
      value: failed,
      sub: failed === 0 ? t(KEYS.subs.noneFailed) : t(KEYS.subs.failed),
    },
    {
      key: 'replied',
      tone: 'sky',
      value: replies,
      sub: ofSent(t, replies, sent, formatNumber),
    },
    {
      key: 'tapped',
      tone: 'lavender',
      value: taps,
      sub: ofSent(t, taps, sent, formatNumber),
    },
  ];
}
