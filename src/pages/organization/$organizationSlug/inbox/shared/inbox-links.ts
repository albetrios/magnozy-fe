import { type InboxSearch, inboxSearchString } from '../inbox.search.ts';

/** The inbox list, keeping its filter and search. */
export function inboxHref(organizationSlug: string, search: InboxSearch): string {
  return `/organization/${organizationSlug}/inbox${inboxSearchString(search)}`;
}

/** One conversation's pane, keeping the list's filter and search. */
export function conversationHref(
  organizationSlug: string,
  conversationId: string,
  search: InboxSearch,
): string {
  return `/organization/${organizationSlug}/inbox/${conversationId}${inboxSearchString(search)}`;
}

/** The contact's drawer over Audience ("View in Audience"). */
export function audienceContactHref(organizationSlug: string, contactId: string): string {
  return `/organization/${organizationSlug}/audience/${contactId}`;
}
