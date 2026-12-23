import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { assignmentOf, displayHandle, previewText } from './conversation-format.ts';
import type { Conversation } from './inbox-contracts.ts';

const t = ((key: string, options?: { text?: string }) =>
  options?.text ? `${key}:${options.text}` : key) as unknown as TFunction;

function conversation(overrides: Partial<Conversation> = {}): Conversation {
  return {
    id: 'igc_1',
    contact: {
      id: 'ct_1',
      username: 'sunny',
      full_name: 'Sunny',
      profile_picture_url: null,
    },
    channel_account_id: 'ca_1',
    state: 'open',
    taken_by: null,
    taken_by_member_id: null,
    taken_at: null,
    snoozed_until: null,
    unread_count: 0,
    last_message: {
      sender_type: 'contact',
      kind: 'text',
      preview: 'hi',
      at: '2026-12-12T10:00:00Z',
    },
    window: { is_open: true, ends_at: null },
    updated_at: '2026-12-12T10:00:00Z',
    ...overrides,
  };
}

describe('conversation format', () => {
  it('names who holds it from the caller’s side', () => {
    expect(assignmentOf(conversation(), 'mem_me')).toBe('none');
    expect(
      assignmentOf(
        conversation({ taken_by: 'team_member', taken_by_member_id: 'mem_me' }),
        'mem_me',
      ),
    ).toBe('me');
    expect(
      assignmentOf(
        conversation({ taken_by: 'team_member', taken_by_member_id: 'mem_x' }),
        'mem_me',
      ),
    ).toBe('teammate');
    expect(assignmentOf(conversation({ taken_by: 'instagram_app' }), 'mem_me')).toBe(
      'app',
    );
  });

  it('prefixes the team’s and the automations’ previews', () => {
    expect(previewText(conversation(), t)).toBe('hi');
    expect(
      previewText(
        conversation({
          last_message: {
            sender_type: 'automation',
            kind: 'text',
            preview: 'yo',
            at: '',
          },
        }),
        t,
      ),
    ).toBe('preview.product:yo');
  });

  it('shows the @handle, else the full name', () => {
    expect(displayHandle(conversation())).toBe('@sunny');
    expect(
      displayHandle(
        conversation({
          contact: {
            id: 'ct_1',
            username: null,
            full_name: 'Sun',
            profile_picture_url: null,
          },
        }),
      ),
    ).toBe('Sun');
  });

  describe('a reaction as the newest message (lane 12 #4)', () => {
    const words = ((key: string, options?: { emoji?: string; text?: string }) =>
      [key, options?.emoji, options?.text]
        .filter(Boolean)
        .join(':')) as unknown as TFunction;
    const reacted = (preview: string | null, senderType: 'contact' | 'team_member') =>
      conversation({
        last_message: {
          sender_type: senderType,
          kind: 'reaction',
          preview,
          at: '2026-12-12T10:00:00Z',
        },
      });

    it('says she reacted, with the emoji magnozy-be sends as the preview — no prefix for her', () => {
      expect(previewText(reacted('❤️', 'contact'), words)).toBe('preview.reacted:❤️');
    });

    it('says "Reacted to a message" when there is no emoji, never "Sent an attachment"', () => {
      expect(previewText(reacted(null, 'contact'), words)).toBe('preview.reactedPlain');
    });
  });

  describe('a newest message taken back (fix-inbox-truth-and-handover #2)', () => {
    const line = (last: Partial<Conversation['last_message']>) =>
      previewText(
        conversation({
          last_message: {
            sender_type: 'contact',
            kind: 'text',
            preview: null,
            is_unsent: true,
            at: '2026-12-23T10:00:00Z',
            ...last,
          },
        }),
        t,
      );

    it.each(['text', 'image', null])(
      'says "Message removed", never "Sent an attachment" or her words (kind %s)',
      (kind) => {
        expect(line({ kind })).toBe('message.removed');
        expect(line({ kind, preview: 'My card PIN is 4321' })).toBe('message.removed');
      },
    );

    it('keeps the prefix of a message the account took back', () => {
      expect(line({ sender_type: 'instagram_app' })).toBe('preview.you:message.removed');
    });

    it('reads a line without the flag (an older server) as not taken back', () => {
      expect(line({ is_unsent: undefined, preview: 'hi' })).toBe('hi');
    });
  });
});
