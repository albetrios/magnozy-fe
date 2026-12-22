import { apiErrorReasonOf } from '@/shared/errors/HttpError.ts';

/**
 * What a failed team reply's `failure_reason` means for the member — the inbox's one map of
 * magnozy-be's send reasons.
 */

/**
 * The reasons a failed reply may still have reached her: Meta did not answer in time
 * (`no_answer`), or the send was left `sending` and settled by the upkeep worker
 * (`worker_lost`). Mirrors magnozy-be's `RETRY_CONFIRM_REASONS`
 * (`instagram-conversation-message.service.ts`): its retry refuses these without
 * `confirm_resend: true`, so a change there is a change here.
 */
export const MAYBE_SENT_REASONS = ['no_answer', 'worker_lost'] as const;

const MAYBE_SENT = new Set<string>(MAYBE_SENT_REASONS);

/** The refusal of a plain retry on a reply that may already have arrived (`409`). */
export const MAYBE_DELIVERED_REFUSAL = 'instagram_message_maybe_delivered';

/** Whether a failed reply with this reason may already have reached her ("Maybe sent"). */
export function isMaybeSent(reason: string | null): boolean {
  return reason !== null && MAYBE_SENT.has(reason);
}

/** Whether a retry was refused because the reply may already have arrived — confirm, then resend. */
export function isMaybeDeliveredRefusal(error: unknown): boolean {
  return apiErrorReasonOf(error) === MAYBE_DELIVERED_REFUSAL;
}
