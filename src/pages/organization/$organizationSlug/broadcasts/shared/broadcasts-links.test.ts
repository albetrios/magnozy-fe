import { describe, expect, it } from 'vitest';

import { recipientChatHref } from './broadcasts-links.ts';

describe('recipientChatHref', () => {
  it('opens the thread once the conversation id is known', () => {
    expect(
      recipientChatHref('acme', {
        conversation_id: 'conv_1',
        username: 'sunny',
        full_name: null,
      }),
    ).toBe('/organization/acme/inbox/conv_1');
  });

  it('falls back to the Inbox searched for the handle', () => {
    expect(
      recipientChatHref('acme', {
        conversation_id: null,
        username: 'sunny.side',
        full_name: null,
      }),
    ).toBe('/organization/acme/inbox?q=sunny.side');
  });

  it('uses the name when there is no handle, and the plain Inbox when there is neither', () => {
    expect(
      recipientChatHref('acme', {
        conversation_id: null,
        username: null,
        full_name: 'Ada L',
      }),
    ).toBe('/organization/acme/inbox?q=Ada+L');
    expect(
      recipientChatHref('acme', {
        conversation_id: null,
        username: null,
        full_name: null,
      }),
    ).toBe('/organization/acme/inbox');
  });
});
