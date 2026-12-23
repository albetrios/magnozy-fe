# Brief — Lane 12 of the Round 3 bug run (website side): a retry that can confirm, every refused text kept, a customer's heart, every photo of a message, why a reply was not sent, the right Instagram account, and the newest message in view

Source: the "Magnozy QA · Round 3 · New Bugs on Latest Code (22 Dec 2026)" page (https://claude.ai/artifact/LMdKDznpbMUZNWhQjJL7fq), a test run against the latest code. Lane 12 takes bugs 1–10 of that page (CHAT-1 … CHAT-10, the Inbox chat window). This brief covers the website side: #2 (CHAT-2), #3 (CHAT-3), the website part of #4 (CHAT-4), #5 (CHAT-5), #7 (CHAT-7), #8 (CHAT-8) and #10 (CHAT-10). The server side is magnozy-be's sibling iteration of the same name, which builds #1, #6, #9 and the server part of #4. Every bug was checked against `main` (`5cf099f`) before planning: all seven website bugs are still present.

## What changes

1. **A "maybe sent" reply can be sent again on purpose (#2).** A team reply that failed with a maybe-delivered reason (`failure_reason` `no_answer` and the other maybe-delivered reasons the server's retry asks to confirm, `worker_lost`) shows "Maybe sent" instead of "Not sent". Its Retry asks "<name> may already have this message. Send it again?" with "Send again" and "Cancel"; "Send again" posts the retry with `confirm_resend: true`. A server answer `409 instagram_message_maybe_delivered` opens the same question instead of a dead-end toast.
2. **Every refused text is kept (#3).** When the server refuses two or more replies of one chat, every refused text comes back to the member: the composer's refused-reply store keeps a list per chat, not one text, and the composer puts them all back (joined in the order typed) when its box is empty, never dropping one.
3. **A customer's heart shows, and the list says so (#4, website part).** The message bubble draws the heart from the message's `reaction` (the server now fills it on the hearted message — magnozy-be C2). A conversation whose newest message is a `reaction` reads "Reacted ❤️ to a message" (the emoji from `last_message.preview`; "Reacted to a message" when it has none), never "Sent an attachment".
4. **Every file of a message shows (#5).** A message with several files draws all of them as a small grid of tiles (photos and videos), each opening the larger view, instead of only the first.
5. **"Not sent" says why (#7).** A failed team reply shows its reason under the bubble in words, from `failure_reason` ("Not sent · <name> can't receive messages from you" for a person-unavailable reason, and a short line for each other reason group, with a generic line for any other reason); Retry is hidden when the reason says a retry cannot help. A retry answered with `send_status: failed` raises "Still not sent: <reason>".
6. **Opening a chat of another Instagram account switches to it (#8).** Opening a conversation whose `channel_account_id` is not the active Instagram account makes that account the active one (as the launch inbox spec says), and the thread header shows the account ("via @handle") when the team has more than one account.
7. **The newest message is in view when a chat opens (#10).** The message log keeps the newest message in view when the log's size changes after the first scroll (the contact strip appearing above it), instead of scrolling once only.

## Why

Each was seen on the latest code: Retry on a maybe-sent reply can never succeed; the second of two refused texts is lost; a heart never shows and the list says "Sent an attachment"; only the first photo of a message shows; "Not sent" never says why; a chat of the second account opens under the first account's name; the newest message opens cut off under the reply box.

## Affected screens, entities and routes

- Screens: the Inbox chat window (message bubble, message log, composer, thread header) and the conversation list row.
- Entities: Instagram conversation message (reaction, attachments, send status, failure reason), Instagram conversation (`channel_account_id`, `last_message`).
- Routes read or written (no change to their shape): `GET …/conversations`, `GET …/conversations/:instagram_conversation_id/messages`, `POST …/messages/:instagram_conversation_message_id/retry` (body `confirm_resend`). The server answers this iteration relies on are magnozy-be's C1–C4 in the sibling iteration's `plans/routes-final.md`.

## Rules

- Reuse before create: the existing retry API helper and hook, the refused-replies store, `ReactionBadge`, `MessageMedia` and its larger view, the channel-account store's switch, `conversation-format.ts`, the inbox's i18n keys and constants. Improve them in place, never a second one.
- All copy through react-i18next keys (English first, then every locale); semantic tokens; `data-testid` on new controls; RTL-safe logical classes.
- Never fix a server bug here.

## Acceptance criteria

- [ ] A `no_answer` failed reply shows "Maybe sent"; Retry asks to confirm; "Send again" posts `confirm_resend: true`; "Cancel" sends nothing (#2).
- [ ] Two replies refused in a row both come back to the composer; neither text is lost (#3).
- [ ] A message whose `reaction` is `{ emoji: "❤️" }` shows the heart; a conversation whose last message is a reaction reads "Reacted ❤️ to a message" (#4).
- [ ] A message with 3 files shows 3 tiles (#5).
- [ ] A failed reply with a reason shows the reason under "Not sent"; a retry that fails again says "Still not sent: …" (#7).
- [ ] Opening a conversation of a non-active account makes that account active; the header names the account when the team has several (#8).
- [ ] After the contact strip appears, the newest message is still fully in view (#10).

## Out of scope

- The server parts of Lane 12: #1, #6, #9 and the server part of #4 — magnozy-be's iteration.
- Bugs 11–14 of the Inbox chat window (#11 keep-place on new messages, #12 send order, #13 Viewer Retry, #14 phone caption) and every other bug of the run — other lanes.
