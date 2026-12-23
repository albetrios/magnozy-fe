import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import {
  fetchListPage,
  LIST_PAGE_SIZE,
  type ListPage,
} from '@/shared/api/fetch-list-page.ts';
import { uploadFile } from '@/shared/api/uploads-api.ts';

import type { InboxFilter } from '../inbox.search.ts';
import {
  type Conversation,
  conversationChangesMetaSchema,
  type ConversationContact,
  conversationContactSchema,
  conversationSchema,
  type Message,
  messageSchema,
  type TagColorEntry,
  tagColorSchema,
} from './inbox-contracts.ts';

const CONVERSATIONS_API = `${API_BASE_PATH}/app/social/instagram/conversations`;

/**
 * magnozy-be's search floor: a `q` under 2 characters is not sent (it would answer 400).
 * Leading `@` signs and spaces do not count — magnozy-be drops them before it measures — so
 * `@`, `@q` and `@ q` ask for the whole list, as the Audience search does (#65).
 */
const SEARCH_MIN_CHARACTERS = 2;

/** One list page size: the shared 20 every list loads (fix-design-ditto row 9). */
const PAGE_SIZE = LIST_PAGE_SIZE;

/** Long enough for the largest file on a slow phone (25 MB at 1.1 Mbit/s). */
const ATTACHMENT_UPLOAD_TIMEOUT_MS = 180_000;

/** The list query for a filter (inbox.md: All / Unassigned / Mine / Unread). */
function filterQuery(filter: InboxFilter): string {
  switch (filter) {
    case 'unassigned':
      return 'assignee=none';
    case 'mine':
      return 'assignee=me';
    case 'unread':
      return 'is_unread=true';
    default:
      return '';
  }
}

/** One page of the team inbox, newest message first. */
export function listConversations(
  filter: InboxFilter,
  q: string,
  after: string | undefined,
): Promise<ListPage<Conversation>> {
  const extra = filterQuery(filter);
  const path = extra ? `${CONVERSATIONS_API}?${extra}` : CONVERSATIONS_API;
  const term = q.trim();
  // Sent as typed: magnozy-be drops a leading `@` and its spaces itself (#65).
  const searchable = term.replace(/^[@\s]+/, '').length >= SEARCH_MIN_CHARACTERS;
  return fetchListPage(path, conversationSchema, 'instagram-conversations', {
    limit: PAGE_SIZE,
    ...(searchable ? { q: term } : {}),
    ...(after ? { after } : {}),
  });
}

/** What changed since `since` (an ISO time or the last `next_since`). */
export async function listConversationChanges(since: string): Promise<{
  changedIds: string[];
  nextSince: string;
  isFullReloadNeeded: boolean;
}> {
  const res = await apiClient.get<unknown>(
    `${CONVERSATIONS_API}/changes?since=${encodeURIComponent(since)}`,
  );
  const meta = conversationChangesMetaSchema.parse(res.meta);
  const rows = Array.isArray(res.data) ? res.data : [];
  const changedIds = rows.flatMap((row) => {
    const parsed = conversationSchema.safeParse(row);
    return parsed.success ? [parsed.data.id] : [];
  });
  return {
    changedIds,
    nextSince: meta.next_since,
    isFullReloadNeeded: meta.is_full_reload_needed,
  };
}

/** One conversation. */
export async function getConversation(id: string): Promise<Conversation> {
  const res = await apiClient.get<unknown>(`${CONVERSATIONS_API}/${id}`);
  return conversationSchema.parse(res.data);
}

/** The caller takes it (`409 instagram_conversation_taken` when a teammate holds it). */
export async function takeConversation(id: string): Promise<Conversation> {
  const res = await apiClient.post<unknown>(`${CONVERSATIONS_API}/${id}/take`, {});
  return conversationSchema.parse(res.data);
}

/**
 * Assigns it to a member (`PATCH …/{instagram_conversation_id}`, route 159, `taken_by_member_id`) —
 * "Take over" on a chat a teammate holds, which `take` refuses. No `expected_updated_at`: every
 * message moves `updated_at`, so it would refuse a take-over for a message that just arrived.
 */
export async function assignConversation(
  id: string,
  memberId: string,
): Promise<Conversation> {
  const res = await apiClient.patch<unknown>(`${CONVERSATIONS_API}/${id}`, {
    taken_by_member_id: memberId,
  });
  return conversationSchema.parse(res.data);
}

/** Nobody holds it any more; the automations resume. */
export async function releaseConversation(id: string): Promise<Conversation> {
  const res = await apiClient.post<unknown>(`${CONVERSATIONS_API}/${id}/release`, {});
  return conversationSchema.parse(res.data);
}

/** Marks it read for the team. */
export async function markConversationRead(id: string): Promise<Conversation> {
  const res = await apiClient.post<unknown>(`${CONVERSATIONS_API}/${id}/read`, {});
  return conversationSchema.parse(res.data);
}

/**
 * Hearts one of her messages, or takes the heart back (`POST …/messages/{id}/reactions`; Meta's
 * reaction set is `love` only). Sent to Meta only — magnozy-be stores nothing, so the log keeps
 * the heart locally for the session.
 */
export async function reactToMessage(
  conversationId: string,
  messageId: string,
  loved: boolean,
): Promise<void> {
  await apiClient.post<unknown>(
    `${CONVERSATIONS_API}/${conversationId}/messages/${messageId}/reactions`,
    loved ? { emoji: 'love' } : { action: 'unreact' },
  );
}

/** One page of a conversation's messages, newest first (the log reverses them). */
export function listMessages(
  conversationId: string,
  after: string | undefined,
): Promise<ListPage<Message>> {
  return fetchListPage(
    `${CONVERSATIONS_API}/${conversationId}/messages`,
    messageSchema,
    'instagram-conversation-messages',
    { limit: 50, ...(after ? { after } : {}) },
  );
}

/** Sends a team reply; answers the reply as saved (sent, or failed with its reason). */
export async function sendReply(
  conversationId: string,
  text: string,
  idempotencyKey: string,
): Promise<Message> {
  const res = await apiClient.post<unknown>(
    `${CONVERSATIONS_API}/${conversationId}/messages`,
    { text },
    { idempotencyKey },
  );
  return messageSchema.parse(res.data);
}

/**
 * Sends a failed team reply again, on the same message. `confirmResend` — the member confirmed
 * sending one that may already have arrived (`{ confirm_resend: true }`); without it the body
 * stays empty, and magnozy-be refuses such a reply with `409 instagram_message_maybe_delivered`.
 */
export async function retryReply(
  conversationId: string,
  messageId: string,
  options: { confirmResend: boolean; idempotencyKey: string },
): Promise<Message> {
  const res = await apiClient.post<unknown>(
    `${CONVERSATIONS_API}/${conversationId}/messages/${messageId}/retry`,
    options.confirmResend ? { confirm_resend: true } : {},
    { idempotencyKey: options.idempotencyKey },
  );
  return messageSchema.parse(res.data);
}

/** The contact behind a conversation, as the thread's contact strip reads it. */
export async function getConversationContact(
  contactId: string,
): Promise<ConversationContact> {
  const res = await apiClient.get<unknown>(
    `${API_BASE_PATH}/app/contacts/${encodeURIComponent(contactId)}`,
  );
  return conversationContactSchema.parse(res.data);
}

/** The account's tags with their picked colours (the contact strip's chips, D121). */
export async function listTagColors(channelAccountId: string): Promise<TagColorEntry[]> {
  const res = await apiClient.get<unknown>(
    `${API_BASE_PATH}/app/contact-tags?channel_account_id=${encodeURIComponent(channelAccountId)}`,
  );
  return tagColorSchema.array().parse(res.data);
}

/**
 * Marks it unread for the team again (inbox.md › ⋯ "Mark as unread"): the unread count becomes
 * at least 1, nothing is sent to Instagram. Answers the conversation, as `/read` does.
 */
export async function markConversationUnread(id: string): Promise<Conversation> {
  const res = await apiClient.post<unknown>(`${CONVERSATIONS_API}/${id}/unread`, {});
  return conversationSchema.parse(res.data);
}

/**
 * Sends a picture, voice note or pdf as a team reply (inbox.md › Attach menu): the file goes up
 * as a `message-media` upload (presign → storage → confirm), then
 * `POST …/conversations/{id}/messages { upload_id }` sends it. `idempotencyKey` is the user's one
 * action, so a retried send never posts the file twice; a retry uploads the file again (an
 * unsent upload is cleaned up by magnozy-be).
 */
export async function sendAttachment(input: {
  conversationId: string;
  organizationId: string;
  file: File;
  idempotencyKey: string;
}): Promise<Message> {
  const upload = await uploadFile({
    file: input.file,
    purpose: 'message-media',
    organizationId: input.organizationId,
    // The chat's next replies wait for this one: an upload that hangs must end.
    signal: AbortSignal.timeout(ATTACHMENT_UPLOAD_TIMEOUT_MS),
  });
  const res = await apiClient.post<unknown>(
    `${CONVERSATIONS_API}/${input.conversationId}/messages`,
    { upload_id: upload.id },
    { idempotencyKey: input.idempotencyKey },
  );
  return messageSchema.parse(res.data);
}
