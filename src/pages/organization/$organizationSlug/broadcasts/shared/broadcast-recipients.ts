import { z } from 'zod';

import { RECIPIENT_FILTERS, type RecipientFilter } from '../broadcasts.search.ts';

/**
 * A recipient's state in the report: magnozy-be shows its stored `unknown` (Meta
 * did not confirm) as `sent`; `unknown` here only catches a value it adds later.
 */
const RECIPIENT_STATUSES = ['waiting', 'sent', 'skipped', 'failed', 'unknown'] as const;

/** Why a recipient was skipped or failed (`BROADCAST_RECIPIENT_REASONS`). */
export const RECIPIENT_REASONS = [
  'recent_broadcast',
  'owner_chat',
  'window_closed',
  'opted_out',
  'contact_excluded',
  'broadcast_cancelled',
  'plan_feature_off',
  'contact_deleted',
  'in_automation',
  'already_received',
] as const;

/**
 * One recipient of a broadcast (`GET /app/broadcasts/{broadcast_id}/recipients`):
 * the `brr_…` row with its contact and what happened after the send. An erased
 * contact keeps the row with `contact_id`, the profile fields and
 * `conversation_id` `null`; `conversation_id` (`igcv_…`) opens the chat.
 */
export const recipientSchema = z.object({
  id: z.string(),
  contact_id: z.string().nullable(),
  username: z.string().nullable(),
  full_name: z.string().nullable(),
  profile_picture_url: z.string().nullable(),
  status: z.enum(RECIPIENT_STATUSES).catch('unknown'),
  reason: z.string().nullable(),
  replied: z.boolean(),
  tapped: z.boolean(),
  sent_at: z.string().nullable(),
  conversation_id: z.string().nullable(),
});

/** One recipient. */
export type Recipient = z.infer<typeof recipientSchema>;

/** What a recipient's chip says, in the design's priority order. */
export type RecipientOutcome =
  'waiting' | 'skipped' | 'failed' | 'tapped' | 'replied' | 'delivered';

/** queued → skipped → failed → tapped → replied → delivered (› Outcome chips). */
export function outcomeOf(recipient: Recipient): RecipientOutcome {
  if (recipient.status === 'waiting') return 'waiting';
  if (recipient.status === 'skipped') return 'skipped';
  if (recipient.status === 'failed' || recipient.status === 'unknown') return 'failed';
  if (recipient.tapped) return 'tapped';
  if (recipient.replied) return 'replied';
  return 'delivered';
}

/** Whether a recipient belongs under a filter. */
export function matchesFilter(recipient: Recipient, filter: RecipientFilter): boolean {
  switch (filter) {
    case 'sent':
      return recipient.status === 'sent';
    case 'replied':
      return recipient.replied;
    case 'tapped':
      return recipient.tapped;
    case 'skipped':
      return recipient.status === 'skipped';
    case 'failed':
      return recipient.status === 'failed' || recipient.status === 'unknown';
    default:
      return true;
  }
}

/** How many recipients each filter holds. */
export function filterCounts(
  recipients: readonly Recipient[],
): Readonly<Record<RecipientFilter, number>> {
  const counts = { all: 0, sent: 0, replied: 0, tapped: 0, skipped: 0, failed: 0 };
  for (const recipient of recipients) {
    for (const filter of RECIPIENT_FILTERS) {
      if (matchesFilter(recipient, filter)) counts[filter] += 1;
    }
  }
  return counts;
}

/** The reason's copy key, or `unknown` for one the copy does not name. */
export function reasonKeyOf(
  reason: string | null,
): (typeof RECIPIENT_REASONS)[number] | 'unknown' {
  return RECIPIENT_REASONS.find((known) => known === reason) ?? 'unknown';
}
