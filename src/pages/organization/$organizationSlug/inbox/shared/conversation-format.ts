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
 * The words of a reaction as the newest message (lane 12 #4): magnozy-be sends its emoji as the
 * preview (contract C2) — "Reacted ❤️ to a message" — or none for a reaction taken in before it
 * did — "Reacted to a message". Worded before the preview fallback, so the bare emoji never
 * stands alone and a reaction never reads "Sent an attachment".
 */
function reactionLine(preview: string | null, t: TFunction): string {
  return preview
    ? t(INBOX_KEYS.preview.reacted, { emoji: preview })
    : t(INBOX_KEYS.preview.reactedPlain);
}

/** The body of a row's preview line: taken back, a reaction in words, the text, else the kind's name. */
function previewBody(last: Conversation['last_message'], t: TFunction): string {
  if (last.is_unsent) return t(INBOX_KEYS.message.removed);
  if (last.kind === 'reaction') return reactionLine(last.preview, t);
  return last.preview ?? kindLabel(last.kind, t);
}

/**
 * A row's preview line (inbox.md › preview prefix rules): the team's own
 * replies read "You: …", the automations' and broadcasts' "magnozy: …", the
 * contact's stand alone; a message with no text names its kind, a reaction
 * says she reacted, one taken back says "Message removed" as the chat does.
 */
export function previewText(conversation: Conversation, t: TFunction): string {
  const { last_message: last } = conversation;
  const body = previewBody(last, t);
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
