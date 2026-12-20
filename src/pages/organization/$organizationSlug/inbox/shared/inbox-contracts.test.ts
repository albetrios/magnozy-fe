import { describe, expect, it } from 'vitest';

import { INBOX_KEYS } from '../inbox.constants.ts';
import { conversationFixture } from './inbox.fixtures.ts';
import {
  conversationSchema,
  REPLY_MAX_BYTES,
  replyFormSchema,
} from './inbox-contracts.ts';

/** The first issue's message of a failed parse, or `null` when the text passes. */
function problemOf(text: string): string | null {
  const parsed = replyFormSchema.safeParse({ text });
  return parsed.success ? null : (parsed.error.issues[0]?.message ?? '');
}

describe('REPLY_MAX_BYTES', () => {
  it("mirrors magnozy-be's AUTOMATION_MESSAGE_TEXT_MAX_BYTES (1,000 UTF-8 bytes)", () => {
    expect(REPLY_MAX_BYTES).toBe(1000);
  });
});

describe('replyFormSchema', () => {
  it('passes a reply of 1,000 bytes and refuses one of 1,001 as too long', () => {
    expect(problemOf('a'.repeat(1000))).toBeNull();
    expect(problemOf('a'.repeat(1001))).toBe(INBOX_KEYS.composer.tooLong);
  });

  it('passes 333 Gujarati letters (999 bytes) and refuses 338 (1,014 bytes)', () => {
    expect(problemOf('ક'.repeat(333))).toBeNull();
    expect(problemOf('ક'.repeat(338))).toBe(INBOX_KEYS.composer.tooLong);
  });

  it('counts the trimmed text — what is sent', () => {
    expect(problemOf(`  ${'a'.repeat(1000)}  `)).toBeNull();
  });

  it('reads an empty, blank or invisible-only reply as empty (D9)', () => {
    expect(problemOf('')).toBe(INBOX_KEYS.toast.empty);
    expect(problemOf('   ')).toBe(INBOX_KEYS.toast.empty);
    expect(problemOf('\u200B\u200B')).toBe(INBOX_KEYS.toast.empty);
    expect(problemOf('\uFEFF\u2060')).toBe(INBOX_KEYS.toast.empty);
  });

  it('reads a long invisible-only reply as empty, not too long', () => {
    expect(problemOf('\u200B'.repeat(400))).toBe(INBOX_KEYS.toast.empty);
  });

  it('passes a short emoji reply', () => {
    expect(problemOf('👩‍💻 on it')).toBeNull();
  });
});

describe("the conversation's window.kind (contract C5, Round 2 #21)", () => {
  const kindOf = (window: Record<string, unknown>) =>
    conversationSchema.parse({ ...conversationFixture(), window }).window.kind;

  it('reads both kinds the server names', () => {
    expect(kindOf({ is_open: true, ends_at: '2026-12-20T10:00:00Z', kind: 'ad' })).toBe(
      'ad',
    );
    expect(
      kindOf({ is_open: true, ends_at: '2026-12-20T10:00:00Z', kind: 'standard' }),
    ).toBe('standard');
  });

  it('leaves an absent or unknown kind unset, never failing the conversation', () => {
    expect(kindOf({ is_open: false, ends_at: null })).toBeUndefined();
    expect(kindOf({ is_open: true, ends_at: null, kind: 'story' })).toBeUndefined();
  });
});
