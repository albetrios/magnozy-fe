import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

import {
  isMaybeDeliveredRefusal,
  isMaybeSent,
  MAYBE_DELIVERED_REFUSAL,
  MAYBE_SENT_REASONS,
  replyFailureGroupOf,
  replyFailureLine,
  replyFailureOf,
} from './reply-failure.ts';

/** A refusal of `POST …/retry` with magnozy-be's error envelope. */
function refusal(status: number, reason: string): HttpError {
  return new HttpError('refused', status, '/retry', 'POST', {
    error: { reason, detail: 'refused' },
  });
}

describe('reply-failure', () => {
  it("pins magnozy-be's INSTAGRAM_TEAM_REPLY_MAYBE_DELIVERED_REASONS (instagram-conversation-message.constants.ts; a change there is a change here)", () => {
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

  describe('replyFailureOf — why a reply was not sent, and whether Retry can help (#7)', () => {
    it.each([
      ['no_answer', 'maybe', true],
      ['worker_lost', 'maybe', true],
      ['person', 'person', false],
      ['other_app', 'person', false],
      // Another app owns the chat; magnozy-be's next send tries again (D26).
      ['conversation_owned_elsewhere', 'elsewhere', true],
      // magnozy-be's retry checks the window itself: with it open again, Retry goes (D26).
      ['window_closed', 'window', true],
      // magnozy-be's temporary stops (INSTAGRAM_SEND_STOP_GROUPS), re-tested after hours (D26).
      ['blocked', 'limited', true],
      ['account_flagged', 'limited', true],
      ['app_not_approved', 'limited', true],
      ['wrong_permission', 'policy', false],
      ['bad_text', 'policy', false],
      ['attachment', 'policy', false],
      ['login_expired', 'account', true],
      ['account_not_shared', 'account', true],
      ['access_off', 'access', true],
      ['try_later', 'busy', true],
      ['too_fast', 'busy', true],
      ['never_connected', 'busy', true],
      ['app_limit', 'busy', true],
    ])('%s → %s (Retry %s while her window is open)', (reason, group, canRetry) => {
      expect(replyFailureOf({ reason, isWindowOpen: true })).toEqual({ group, canRetry });
      expect(replyFailureGroupOf(reason)).toBe(group);
    });

    it.each(['window_closed', 'try_later', 'no_answer', 'brand_new_reason'])(
      'offers no Retry for %s while her window is closed — magnozy-be would refuse it',
      (reason) => {
        expect(replyFailureOf({ reason, isWindowOpen: false }).canRetry).toBe(false);
      },
    );

    it('reads any other reason, one added later or a prototype key, as "other" with Retry', () => {
      expect(replyFailureOf({ reason: 'brand_new_reason', isWindowOpen: true })).toEqual({
        group: 'other',
        canRetry: true,
      });
      expect(replyFailureOf({ reason: 'constructor', isWindowOpen: true })).toEqual({
        group: 'other',
        canRetry: true,
      });
    });

    it('gives no line and keeps Retry when there is no reason', () => {
      expect(replyFailureOf({ reason: null, isWindowOpen: true })).toEqual({
        group: null,
        canRetry: true,
      });
      expect(replyFailureGroupOf(null)).toBeNull();
    });

    it('words the line through its key, naming her', () => {
      const t = ((key: string, options?: { name?: string }) =>
        `${key}|${options?.name ?? ''}`) as unknown as TFunction;
      expect(replyFailureLine({ group: 'person', name: '@sunny', t })).toBe(
        'message.failure.person|@sunny',
      );
      expect(replyFailureLine({ group: 'busy', name: '@sunny', t })).toBe(
        'message.failure.busy|@sunny',
      );
    });
  });
});
