/** Hrefs inside the audience family (typed routes are registered by the lead). */
export function audienceHref(organizationSlug: string, search = ''): string {
  return `/organization/${encodeURIComponent(organizationSlug)}/audience${search}`;
}

/** The contact drawer over the table, keeping the table's search. */
export function contactHref(
  organizationSlug: string,
  contactId: string,
  search = '',
): string {
  return `/organization/${encodeURIComponent(organizationSlug)}/audience/${encodeURIComponent(contactId)}${search}`;
}

/** The contact's conversation in the team inbox. */
export function inboxConversationHref(
  organizationSlug: string,
  conversationId: string,
): string {
  return `/organization/${encodeURIComponent(organizationSlug)}/inbox/${encodeURIComponent(conversationId)}`;
}

/** An automation's page — the contact's source automation links here. */
export function automationHref(organizationSlug: string, automationId: string): string {
  return `/organization/${encodeURIComponent(organizationSlug)}/automations/${encodeURIComponent(automationId)}`;
}
