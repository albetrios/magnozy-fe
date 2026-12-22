import { describe, expect, it } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

import {
  isMaybeDeliveredRefusal,
  isMaybeSent,
  MAYBE_DELIVERED_REFUSAL,
  MAYBE_SENT_REASONS,
} from './reply-failure.ts';

/** A refusal of `POST …/retry` with magnozy-be's error envelope. */
function refusal(status: number, reason: string): HttpError {
  return new HttpError('refused', status, '/retry', 'POST', {
    error: { reason, detail: 'refused' },
  });
}

describe('reply-failure', () => {
  it("pins magnozy-be's RETRY_CONFIRM_REASONS (a change there is a change here)", () => {
    expect(MAYBE_SENT_REASONS).toEqual(['no_answer', 'worker_lost']);
    expect(MAYBE_DELIVERED_REFUSAL).toBe('instagram_message_maybe_delivered');
  });

  it('reads no_answer and worker_lost as "Maybe sent", nothing else', () => {
    expect(isMaybeSent('no_answer')).toBe(true);
    expect(isMaybeSent('worker_lost')).toBe(true);
    expect(isMaybeSent('person')).toBe(false);
    expect(isMaybeSent('try_later')).toBe(false);
    expect(isMaybeSent(null)).toBe(false);
  });

  it('tells a maybe-delivered refusal from any other error', () => {
    expect(
      isMaybeDeliveredRefusal(refusal(409, 'instagram_message_maybe_delivered')),
    ).toBe(true);
    expect(isMaybeDeliveredRefusal(refusal(409, 'instagram_message_not_retryable'))).toBe(
      false,
    );
    expect(isMaybeDeliveredRefusal(new HttpError('down', 503, '/retry', 'POST'))).toBe(
      false,
    );
    expect(isMaybeDeliveredRefusal(new Error('offline'))).toBe(false);
  });
});
