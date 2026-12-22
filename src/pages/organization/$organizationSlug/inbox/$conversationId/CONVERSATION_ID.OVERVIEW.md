# `pages/organization/$organizationSlug/inbox/$conversationId` — Conversation

Route: `/organization/$organizationSlug/inbox/$conversationId`. The inbox's child
pane: one conversation, rendered inside the inbox layout's right pane (a
full-screen layer below 768px, with a back button to the list).

Guarded like every org leaf (`contact:read`). Writing — take, release, reply,
retry — needs `contact:update`; a Viewer reads the log ("Not sent" without Retry,
Round 3 bug 13) and sees a note in place of the composer.

## Files

| File                          | Responsibility                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `conversation-id.route.tsx`   | Route marker — exports `Component` rendering `ConversationPage`.                                                                                                                                                                                                                                                                                                        |
| `conversation-id.manifest.ts` | Manifest — `kind: 'leaf'`, `contact:read`.                                                                                                                                                                                                                                                                                                                              |
| `ConversationPage.tsx`        | Loads the conversation, marks it read on opening and again for each new message (keyed on the chat and its last message, each mark its own write — never joined to one still in flight; lane 9, #61), lays out the three parts; the composer is keyed by the chat, so another chat opens with an empty reply box (lane 9, #59).                                         |
| `components/ThreadHeader/`    | Back, avatar, handle, who holds it, View in Audience, Take / Unassign.                                                                                                                                                                                                                                                                                                  |
| `components/MessageLog/`      | `role="log"`, oldest first, older pages on demand (they open above, the place stays); opens at the newest message and follows while there, else stays put and a button counts the new ones (`components/MessageLog/useLogPlace.ts`, Round 3 bug 11); groups runs from one sender and draws a centred time line after a gap of an hour.                                  |
| `components/MessageBubble/`   | One message, drawn like the automation builder's phone preview (Instagram bubbles, at most a phone's width): our title once per run, context line, quoted reply, picture or post card, text, sent buttons and quick replies, status + Retry.                                                                                                                            |
| `components/MessageMedia/`    | One photo, video, story or shared post inline; hovering shows a larger preview beside the chat (reels play muted, the whole caption under it), and on a touch screen a tap on it or on its caption opens the same preview in a sheet, which the phone's Back closes (Round 3 bug 14); an expired Meta link shows a plain tile, and its caption opens the caption alone. |
| `components/Composer/`        | Reply window line (`components/Composer/reply-window.ts`: the 24-hour or the 7-day ad window the server's `ends_at` closes, named by its `window.kind`, Round 2 #21), textarea (max 140px, D37, wraps long words), Send; Enter sends. The bubble shows at once ("Sending…") and the field clears; a refused send takes the bubble away and puts the text back.          |

Data comes from the inbox family's shared folder (its api module and the useInbox hook).
The composer counts a reply in UTF-8 bytes like magnozy-be (1,000, `fix-lane-three-and-five-edge-cases-2026-12-17-oqfe` D8): the room left shows
from 100, and Send is held back over the limit or on a blank reply (`fix-lane-three-and-five-edge-cases-2026-12-17-oqfe` D9). The visible count is
not live; a hidden polite twin says it once typing pauses for a second.
A refused send's text goes back to its own chat's box, also when another chat was
opened before the answer: `components/Composer/refused-replies.ts` keeps it per
conversation until that chat's composer opens again (lane 9, #59; drafts are not kept, except
when a changed role reads the chat again under the member).
Several refused texts all come back, in the order they were sent and ahead of anything
typed since.
One chat's texts, files and retries go one after the other (Round 3 bug 12,
`../shared/reply-line.ts`): the next waits for the answer to the one before, also after the
member opens another chat. Closing the tab asks first while one is unsent (never after a sign-out),
and a workspace switch waits up to 10 seconds for them; one still in line after that is refused and its
text kept (`src/shared/tenancy/guard-unsent-work.ts`). A file's upload gives up after 3 minutes, so it cannot
hold the line. Their bubbles
show at once in that order and stay through a poll; each answer takes its place at its own time.

## Test ids

`inbox-thread`, `inbox-back`, `inbox-view-audience`, `inbox-take`, `inbox-release`,
`inbox-more`, `inbox-log`, `inbox-load-older`, `inbox-new-messages`, `inbox-shared-post-caption`, `inbox-media-preview`, `inbox-composer`, `inbox-composer-room-left`,
`inbox-composer-room-left-live`, `inbox-send`, `inbox-retry`.
