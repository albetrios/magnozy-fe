import type { Conversation, Message } from './inbox-contracts.ts';

/** Test-only builders for the inbox's wire shapes (colocated tests import these). */
export function conversationFixture(overrides: Partial<Conversation> = {}): Conversation {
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
    window: { is_open: true, ends_at: '2026-12-13T10:00:00Z' },
    updated_at: '2026-12-12T10:00:00Z',
    ...overrides,
  };
}

export function messageFixture(overrides: Partial<Message> = {}): Message {
  return {
    id: 'igm_1',
    sender_type: 'contact',
    kind: 'text',
    text: 'Hello there',
    attachments: [],
    reaction: null,
    automation: null,
    broadcast: null,
    sent_by: null,
    send_status: null,
    failure_reason: null,
    is_edited: false,
    is_unsent: false,
    tap: null,
    seen_at: null,
    sent_at: '2026-12-12T10:00:00Z',
    ...overrides,
  };
}
