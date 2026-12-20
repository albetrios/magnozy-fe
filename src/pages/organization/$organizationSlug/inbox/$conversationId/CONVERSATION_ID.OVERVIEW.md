# `pages/organization/$organizationSlug/inbox/$conversationId` — Conversation

Route: `/organization/$organizationSlug/inbox/$conversationId`. The inbox's child
pane: one conversation, rendered inside the inbox layout's right pane (a
full-screen layer below 768px, with a back button to the list).

Guarded like every org leaf (`contact:read`). Writing — take, release, reply,
retry — needs `contact:update`; a Viewer reads the log and sees a note in place
of the composer.

## Files

| File                          | Responsibility                                                                                                                                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `conversation-id.route.tsx`   | Route marker — exports `Component` rendering `ConversationPage`.                                                                                                                                                                      |
| `conversation-id.manifest.ts` | Manifest — `kind: 'leaf'`, `contact:read`.                                                                                                                                                                                            |
| `ConversationPage.tsx`        | Loads the conversation, marks it read once, lays out the three parts.                                                                                                                                                                 |
| `components/ThreadHeader/`    | Back, avatar, handle, who holds it, View in Audience, Take / Unassign.                                                                                                                                                                |
| `components/MessageLog/`      | `role="log"`, oldest first, older pages on demand, scrolls to newest.                                                                                                                                                                 |
| `components/MessageBubble/`   | One message: caption, context card, file, text, status + Retry.                                                                                                                                                                       |
| `components/Composer/`        | Reply window line (`components/Composer/reply-window.ts`: the 24-hour or the 7-day ad window the server's `ends_at` closes, named by its `window.kind`, Round 2 #21), textarea (max 140px, D37, wraps long words), Send; Enter sends. |

Data comes from the inbox family's shared folder (its api module and the useInbox hook).
The composer counts a reply in UTF-8 bytes like magnozy-be (1,000, `fix-lane-three-and-five-edge-cases-2026-12-17-oqfe` D8): the room left shows
from 100, and Send is held back over the limit or on a blank reply (`fix-lane-three-and-five-edge-cases-2026-12-17-oqfe` D9). The visible count is
not live; a hidden polite twin says it once typing pauses for a second.

## Test ids

`inbox-thread`, `inbox-back`, `inbox-view-audience`, `inbox-take`, `inbox-release`,
`inbox-more`, `inbox-log`, `inbox-load-older`, `inbox-composer`, `inbox-composer-room-left`,
`inbox-composer-room-left-live`, `inbox-send`, `inbox-retry`.
