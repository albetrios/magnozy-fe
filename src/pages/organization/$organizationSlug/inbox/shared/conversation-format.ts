import type { TFunction } from 'i18next';

import { INBOX_KEYS } from '../inbox.constants.ts';
import type { Conversation } from './inbox-contracts.ts';

/** Who holds a conversation, from the caller's side. */
export type Assignment = 'me' | 'teammate' | 'app' | 'none';

/** Who holds it: the caller, a teammate, the Instagram app, or nobody. */
export function assignmentOf(
  conversation: Pick<Conversation, 'taken_by' | 'taken_by_member_id'>,
  myMembershipId: string | null | undefined,
): Assignment {
  if (conversation.taken_by === 'instagram_app') return 'app';
  if (!conversation.taken_by_member_id) return 'none';
  return conversation.taken_by_member_id === myMembershipId ? 'me' : 'teammate';
}

/** A message without text, named by its kind. */
function kindLabel(kind: string | null, t: TFunction): string {
  if (kind === 'audio') return t(INBOX_KEYS.preview.voice);
  if (kind) return t(INBOX_KEYS.preview.attachment);
  return t(INBOX_KEYS.preview.nothing);
}

/**
 * A row's preview line (inbox.md › preview prefix rules): the team's own
 * replies read "You: …", the automations' and broadcasts' "magnozy: …", the
 * contact's stand alone; a message with no text names its kind.
 */
export function previewText(conversation: Conversation, t: TFunction): string {
  const { last_message: last } = conversation;
  const body = last.preview ?? kindLabel(last.kind, t);
  switch (last.sender_type) {
    case 'team_member':
    case 'instagram_app':
      return t(INBOX_KEYS.preview.you, { text: body });
    case 'automation':
    case 'broadcast':
      return t(INBOX_KEYS.preview.product, { text: body });
    default:
      return body;
  }
}

/** The name a row and the header show: `@username`, else the full name. */
export function displayHandle(conversation: Pick<Conversation, 'contact'>): string {
  const { username, full_name: fullName } = conversation.contact;
  return username ? `@${username}` : (fullName ?? '');
}
