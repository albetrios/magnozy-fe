import type { TFunction } from 'i18next';

import { BROADCASTS_KEYS } from '../../broadcasts.constants.ts';
import { audienceOf, waitDaysOf } from '../../shared/broadcast-status.ts';
import type { Broadcast, Segment } from '../../shared/broadcasts-contracts.ts';

/** The formatters a card's lines use (from `useLocaleFormat`). */
export interface CardFormat {
  /** `12 Dec 2026, 10:00`. */
  dateTime: (iso: string) => string;
  /** `20 Nov`. */
  dayMonth: (iso: string) => string;
  /** `2d ago`. */
  ago: (iso: string) => string;
}

/**
 * Whether the card says "To N people": only once the send has built its audience (D14).
 * magnozy-be counts `matched` when the send starts (`started_at`), so a draft, a scheduled
 * broadcast and one cancelled before it started would all read "To 0 people" — and
 * `matched` grows while a sending or waiting send builds it, so a 0 there is not yet a count.
 */
export function showsAudienceCount(broadcast: Broadcast): boolean {
  switch (broadcast.status) {
    case 'draft':
    case 'scheduled':
      return false;
    case 'cancelled':
      return broadcast.started_at !== null;
    case 'sending':
    case 'waiting_for_chats':
      return broadcast.numbers.matched > 0;
    default:
      return true;
  }
}

/** "Whole audience", "Tagged a, b", "Segment {name}" … (broadcasts.md › Meta line). */
export function audienceLine(
  t: TFunction,
  broadcast: Broadcast,
  segments: readonly Segment[],
): string {
  const audience = audienceOf(broadcast);
  switch (audience.kind) {
    case 'whole':
      return t(BROADCASTS_KEYS.card.wholeAudience);
    case 'tags':
      return t(BROADCASTS_KEYS.card.tagged, { tags: audience.tags.join(', ') });
    case 'segment': {
      const segment = segments.find((row) => row.id === audience.segmentId);
      return segment
        ? t(BROADCASTS_KEYS.card.segment, { name: segment.name })
        : t(BROADCASTS_KEYS.card.someAudience);
    }
    case 'custom':
      return t(BROADCASTS_KEYS.card.someAudience);
    default:
      return t(BROADCASTS_KEYS.card.noAudience);
  }
}

/** "Not sent yet", "Goes out …", "Waits up to N days …", "Started …", "Sent …", "Cancelled …". */
export function whenLine(t: TFunction, broadcast: Broadcast, format: CardFormat): string {
  switch (broadcast.status) {
    case 'scheduled':
      return broadcast.scheduled_at
        ? t(BROADCASTS_KEYS.card.goesOut, {
            date: format.dateTime(broadcast.scheduled_at),
          })
        : t(BROADCASTS_KEYS.card.notSent);
    case 'waiting_for_chats':
      return t(BROADCASTS_KEYS.card.waits, { count: waitDaysOf(broadcast) });
    case 'sending':
      return t(BROADCASTS_KEYS.card.started, {
        ago: format.ago(broadcast.started_at ?? broadcast.updated_at),
      });
    case 'done':
      return t(BROADCASTS_KEYS.card.sent, {
        ago: format.ago(
          broadcast.finished_at ?? broadcast.started_at ?? broadcast.updated_at,
        ),
      });
    case 'cancelled':
      return t(BROADCASTS_KEYS.card.cancelled, {
        date: format.dayMonth(broadcast.cancelled_at ?? broadcast.updated_at),
      });
    default:
      return t(BROADCASTS_KEYS.card.notSent);
  }
}
