# `pages/organization/$organizationSlug/inbox` — Inbox

Route: `/organization/$organizationSlug/inbox` (+ `$conversationId/`). The team
inbox for Instagram DMs: read what the automations said, take a chat, reply
inside Instagram's 24-hour window (launch iteration row L31, the drop's inbox spec).

A **layout** island: the tools bar and the conversation list stay mounted; the
open conversation is the child route `$conversationId/` in the right pane. Below
768px it is one pane — the list, then the conversation as a full-screen layer
(`z-thread`: over the shell, under whatever opens from it — `docs/reference/design.md` ›
Layer order).

URL state (`inbox.search.ts`): `filter` (`all` · `unassigned` · `mine` · `unread`)
and `q` (sent to magnozy-be from 2 characters, leading `@` signs and spaces not
counted — `@q` lists everything, as the Audience search does; #65). Both follow the pane, so back
returns to the same list. The list polls `GET …/conversations/changes` every 15s
and refreshes what moved; the counts (filter chips, the shell's Inbox badge) are
read again every 15 s and when the tab comes back into focus
(`INBOX_CHANGES_POLL_MS` in `src/shared/api/conversation-counts-api.ts`; lane 9,
bug #62). On the inbox page the changes poll reads them when they moved, and the
list reads them when it first shows and whenever it brings a new or changed
conversation (`useConversations`, D8) — so a DM from just before the inbox opened
is counted — and the counts' own poll pauses there (`usePauseCountsPoll`).
Every opening of the Inbox, and a workspace switch inside it, reads the lists (every
filter and search; one not on screen when it is next shown), the chats and their messages
again, the old rows staying until the answer is in: what the last visit cached is "fresh"
for five minutes, and nothing polled while the Inbox was closed (#62,
`useInboxChangesPolling`). The poll's `since` is always magnozy-be's own cursor, kept in the
query cache between visits — the first one asks with a time too old to answer, which
returns a full reload and a cursor 30 s behind the server's clock — never the browser's
clock. The poll also asks when the tab comes back into focus, beside the counts, and a
quiet poll reads again a list whose last refresh failed. "Mark as unread" (the thread's ⋯ menu) calls
`POST …/conversations/{id}/unread`; the list's swipe tiles do not offer it.
"Take over" on a chat a teammate holds assigns it to me (`PATCH …/conversations/{id}`
with my membership id, route 159 — `take` would answer 409); a free chat, or one the
Instagram app holds, is taken (`POST …/take`). No confirm step (lane 9, #60).
Which one depends on who I am, so the thread header and the list's swipe offer
neither Take nor Take over until my membership id has loaded, and while it loads
the take sends nothing rather than guess `take` (lane 9, #60).
A Viewer's swipe Take explains in an info toast why they cannot take — one
however often tapped (`INBOX_TOAST_IDS`; lane 9, #53).
A reply or a file (picture, voice note, pdf) is confirmed with "Sent" only when
Instagram took it; a refused one is saved `failed` and shows "Not sent" in
the log, with Retry for a member who may reply (`contact:update`, Round 3 bug 13), and the lists and counts move either way (lane 9, #63).
Opening a conversation — a row, a deep link or a link from another page — makes its own
Instagram account (`channel_account_id`) the workspace's current one through the identity
menu's switch (`useChannelAccountStore` `selectAccount`), before the first frame paints,
once per opened conversation and never to a revoked account; an account the list does not
name yet waits until a read lists it; a pick made afterwards while the chat stays open is
kept. With more than one usable account the thread header says "via @handle" (lane 12, #8).

## Files

| File                            | Responsibility                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `inbox.route.tsx`               | Route marker — exports `Component` rendering `InboxLayout`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `inbox.manifest.ts`             | Manifest — `kind: 'layout'`, `contact:read`, nav section `inbox`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `inbox.constants.ts`            | Namespace, key paths, test ids, composer height, room-left thresholds and announce delay; `INBOX_TOAST_IDS` (`viewerTake`, `stillNotSent`, `stillNotConfirmed` — a repeat replaces, never stacks) and `LOG_AT_BOTTOM_SLACK_PX`, how near the bottom still counts as at the bottom (lane 12 #10).                                                                                                                                                                                                                                        |
| `inbox.search.ts`               | `filter` / `q` search schema, `validateInboxSearch`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `InboxLayout.tsx`               | Tools bar + two-pane card (chat column `minmax(0,1fr)`); the poll.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `components/InboxToolbar/`      | Filter menu with counts, clear filter, search.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `components/ConversationList/`  | Rows, load more, empty per filter, phone swipe (Take / Mark read).                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `components/ConversationRow/`   | One row: avatar, handle, unread dot, time, preview, assignee.                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `shared/inbox-contracts.ts`     | Zod wire shapes (conversation, counts, message, reply form).                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `shared/reply-text.ts`          | The reply's blank check, as magnozy-be's; the byte count is `src/lib/utf8-byte-length.ts`.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `shared/reply-failure.ts`       | A failed reply's `failure_reason`, read once for the inbox: "Maybe sent" for a maybe-delivered reason (`MAYBE_SENT_REASONS`, mirroring magnozy-be's), else its not-sent group and line, and whether Retry can help (lane 12 #2, #7, D14, D26).                                                                                                                                                                                                                                                                                          |
| `shared/inbox-api.ts`           | Fetchers over `apiClient` (family-private).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `shared/inbox-query-keys.ts`    | Org-scoped query keys.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `shared/reply-line.ts`          | Each chat's line of replies: texts, files and retries go one after the other (Round 3 bug 12).                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `shared/hooks/useInbox/`        | Queries and writes (take / take over, release, read, send, retry), polling. A retry that failed again is said out loud (`notifyStillNotSent`): "Still not sent: <why>" for a refusal, "Still not confirmed" for one Instagram again did not confirm — never "not sent", which would invite a third send (lane 12 #2, #7, D32). A sent file reads the messages again, as the send's answer carries no link to it (fix-inbox-truth-and-handover #3); `useFreshMediaLinks` reads them again for a picture that would not load, three tries |
| `shared/hooks/useInboxSearch/`  | Reads and replaces the URL search.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `shared/conversation-format.ts` | Assignment, preview prefix and handle helpers; a newest message taken back (`last_message.is_unsent`) reads "Message removed", before any other wording; a reaction as the newest message reads "Reacted ❤️ to a message" (the emoji magnozy-be sends as its preview, contract C2), or "Reacted to a message" without one (lane 12, #4).                                                                                                                                                                                                |
| `shared/inbox-links.ts`         | Hrefs for the list, a conversation and the contact over Audience.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

## Test ids

`inbox-page`, `inbox-toolbar`, `inbox-filter`, `inbox-filter-<filter>`, `inbox-filter-clear`,
`inbox-search`, `inbox-search-clear`, `inbox-list`, `inbox-convo-<id>`, `inbox-load-more`,
`inbox-empty-clear`, `inbox-pick-conversation`.
