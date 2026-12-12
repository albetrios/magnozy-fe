import type { Contact, ContactDetail, ContactTag } from './audience-contracts.ts';

/** Test-only builders for the audience's wire shapes (colocated tests import these). */
export function contactFixture(overrides: Partial<Contact> = {}): Contact {
  return {
    id: 'ct_1',
    channel_account_id: 'cha_1',
    username: 'sunny',
    full_name: 'Sunny Day',
    profile_picture_url: null,
    followers_count: 1200,
    is_following_account: true,
    is_followed_by_account: false,
    email: 'sunny@example.com',
    phone: null,
    tags: ['vip'],
    is_opted_out: false,
    is_automations_paused: false,
    came_in_via: 'comment',
    first_automation_id: 'aut_1',
    first_seen_at: '2026-12-01T10:00:00Z',
    last_message_received_at: '2026-12-12T09:00:00Z',
    is_chat_open: true,
    counts: { link_clicks: 2 },
    current_automation: null,
    properties: {},
    updated_at: '2026-12-12T09:00:00Z',
    ...overrides,
  };
}

export function contactDetailFixture(
  overrides: Partial<ContactDetail> = {},
): ContactDetail {
  return {
    ...contactFixture(),
    note: null,
    first_automation: { id: 'aut_1', name: 'Price reply' },
    open_run_count: 0,
    counts: { messages_sent: 3, comments: 1, automations_triggered: 2, link_clicks: 2 },
    instagram_conversation: {
      id: 'igc_1',
      state: 'open',
      taken_by: null,
      unread_count: 0,
      last_message_at: '2026-12-12T09:00:00Z',
    },
    ...overrides,
  };
}

export function tagFixture(overrides: Partial<ContactTag> = {}): ContactTag {
  return {
    id: 'ctg_1',
    tag: 'vip',
    name: 'vip',
    color: 'green',
    contact_count: 4,
    updated_at: '2026-12-12T09:00:00Z',
    ...overrides,
  };
}
