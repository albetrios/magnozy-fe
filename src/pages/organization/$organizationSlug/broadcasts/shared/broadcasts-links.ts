/** Hrefs inside the broadcasts family (typed routes are registered by the lead). */
function base(organizationSlug: string): string {
  return `/organization/${encodeURIComponent(organizationSlug)}/broadcasts`;
}

/** The list, with its search. */
export function broadcastsHref(organizationSlug: string, search = ''): string {
  return `${base(organizationSlug)}${search}`;
}

/** The editor for a new broadcast. */
export function createBroadcastHref(organizationSlug: string, search = ''): string {
  return `${base(organizationSlug)}/create${search}`;
}

/** The editor for a draft or scheduled broadcast. */
export function editBroadcastHref(
  organizationSlug: string,
  broadcastId: string,
  search = '',
): string {
  return `${base(organizationSlug)}/${encodeURIComponent(broadcastId)}/edit${search}`;
}

/** The report of a sending or sent broadcast. */
export function broadcastReportHref(
  organizationSlug: string,
  broadcastId: string,
  search = '',
): string {
  return `${base(organizationSlug)}/${encodeURIComponent(broadcastId)}${search}`;
}

/** A conversation in the team inbox. */
export function inboxConversationHref(
  organizationSlug: string,
  conversationId: string,
): string {
  return `/organization/${encodeURIComponent(organizationSlug)}/inbox/${encodeURIComponent(conversationId)}`;
}

/**
 * Where a replied recipient's "Open chat" goes: their thread once meepzo-be sends its
 * `conversation_id` (B21/B53); until then the Inbox searched for their handle, so the
 * click still lands on their conversation instead of a missing one.
 */
export function recipientChatHref(
  organizationSlug: string,
  recipient: {
    conversation_id: string | null;
    username: string | null;
    full_name: string | null;
  },
): string {
  if (recipient.conversation_id) {
    return inboxConversationHref(organizationSlug, recipient.conversation_id);
  }
  const query = recipient.username ?? recipient.full_name ?? '';
  const search = query ? `?${new URLSearchParams({ q: query }).toString()}` : '';
  return `/organization/${encodeURIComponent(organizationSlug)}/inbox${search}`;
}
