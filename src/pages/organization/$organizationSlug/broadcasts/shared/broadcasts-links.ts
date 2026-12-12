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
