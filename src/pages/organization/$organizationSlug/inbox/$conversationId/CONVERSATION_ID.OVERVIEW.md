# `pages/organization/$organizationSlug/inbox/$conversationId` — Conversation

Route: `/organization/$organizationSlug/inbox/$conversationId`. The inbox's child
pane: one conversation, rendered inside the inbox layout's right pane (a
full-screen layer below 768px, with a back button to the list).

Guarded like every org leaf (`contact:read`). Writing — take, release, reply,
retry — needs `contact:update`; a Viewer reads the log and sees a note in place
of the composer.

## Files

| File                          | Responsibility                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `conversation-id.route.tsx`   | Route marker — exports `Component` rendering `ConversationPage`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `conversation-id.manifest.ts` | Manifest — `kind: 'leaf'`, `contact:read`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `ConversationPage.tsx`        | Loads the conversation, marks it read on opening and again for each new message (keyed on the chat and its last message, each mark its own write — never joined to one still in flight; lane 9, #61), lays out the three parts; the composer is keyed by the chat, so another chat opens with an empty reply box (lane 9, #59).                                                                                                                                                                                                      |
| `components/ThreadHeader/`    | Back, avatar, handle, who holds it, View in Audience, Take / Unassign.                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `components/MessageLog/`      | `role="log"`, oldest first, older pages on demand, scrolls to newest; groups runs from one sender and draws a centred time line after a gap of an hour. Owns the resend confirm (lane 12, #2): Retry on a "Maybe sent" reply, or a plain retry refused `409 instagram_message_maybe_delivered`, asks "@handle may already have this message — Send it again?"; "Send again" posts `confirm_resend: true`, Cancel sends nothing. A retry Instagram refuses again says "Still not sent: <why>" (lane 12, #7).                          |
| `components/MessageBubble/`   | One message, drawn like the automation builder's phone preview (Instagram bubbles, at most a phone's width): our title once per run, context line, quoted reply, picture or post card, text, sent buttons and quick replies, status + Retry: "Maybe sent" for a reply that failed with a maybe-delivered reason (lane 12 #2); otherwise "Not sent · <why>" from its `failure_reason`, Retry only where sending it again can help — not for the person, a closed window or Instagram's rules (`shared/reply-failure.ts`, lane 12 #7). |
| `components/MessageMedia/`    | One photo, video, story or shared post inline; hovering shows a larger preview beside the chat (reels play muted, the whole caption under it); an expired Meta link shows a plain tile.                                                                                                                                                                                                                                                                                                                                              |
| `components/Composer/`        | Reply window line (`components/Composer/reply-window.ts`: the 24-hour or the 7-day ad window the server's `ends_at` closes, named by its `window.kind`, Round 2 #21), textarea (max 140px, D37, wraps long words), Send; Enter sends. The bubble shows at once ("Sending…") and the field clears; a refused send takes the bubble away and puts the text back.                                                                                                                                                                       |

Data comes from the inbox family's shared folder (its api module and the useInbox hook).
The composer counts a reply in UTF-8 bytes like magnozy-be (1,000, `fix-lane-three-and-five-edge-cases-2026-12-17-oqfe` D8): the room left shows
from 100, and Send is held back over the limit or on a blank reply (`fix-lane-three-and-five-edge-cases-2026-12-17-oqfe` D9). The visible count is
not live; a hidden polite twin says it once typing pauses for a second.
A refused send's text goes back to its own chat's box, also when another chat was
opened before the answer: `components/Composer/refused-replies.ts` keeps it per
conversation until that chat's composer opens again (lane 9, #59; drafts are not kept).

## Test ids

`inbox-thread`, `inbox-back`, `inbox-view-audience`, `inbox-take`, `inbox-release`,
`inbox-more`, `inbox-log`, `inbox-load-older`, `inbox-composer`, `inbox-composer-room-left`,
`inbox-composer-room-left-live`, `inbox-send`, `inbox-retry`, `inbox-message-failure`, `inbox-resend-confirm`
(`-cancel`, `-accept`).
