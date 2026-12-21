# Brief — Lane 9 of the Round 2 bug run (website side): Audience counts, properties, engagement rules, export, filters, tags and search that match the server; an Inbox whose drafts, Take over, unread marks, counts and refused photos tell the truth

Source: the "Magnozy QA · Round 2 · New Bugs on Latest Code (19 Dec 2026)" page (https://claude.ai/artifact/BjpmwxrdZz5uVqGpwaqVir), a test run against the latest code. This brief covers the website side of Lane 9: #50, #51, #53, #54, #55, #59, #60, #61, #62 and #63 (website only), and the website part of #52, #56 and #57 (both sides). The server side is magnozy-be's sibling iteration `fix-lane-nine-edge-cases-2026-12-21-xshh`, which owns the contract (C1–C5; this brief uses C1, C2 and C4). Bugs #58, #64 and #65 are server only and not in this brief: the website already handles what the server will answer.

## What changes

1. **A segment's count in the menu is the count of the list it opens (#50).** The Segments menu counts each saved segment the way it already counts All and Custom filter: the contacts list's own count for the segment's rules. Picking the segment then shows the same number above the list. The menu no longer asks the audience-count route, which leaves out opted-out, paused and deleted people and so showed a different number.
2. **Custom properties in any language (#51).** "Create custom property" takes a name and options in any script (Gujarati, Arabic, Japanese, …). A name with no Latin letters is saved with the key `property`, then `property_2`, `property_3` and so on when that key is taken; an option with no Latin letters gets the value `option_1`, `option_2`, …; two labels that make the same key or value get `_2`, `_3`. Every key and value keeps magnozy-be's rule (a lower-case letter, then up to 39 letters, digits or `_`). The labels the person sees stay exactly as typed. "Add at least two options" counts the options that will really be saved.
3. **Engagement rules keep their When and Automation (#52, contract C1).** "Triggered an automation" sends the automation rule with its days (`state: ran`, `days`, and the chosen automation if one is picked). "Gave email or phone" sends the new `gave_details` state with its days and automation, so it means "gave an email or phone through an automation in that time", not "has an email or phone". Both chips now change the list. A segment saved before this change reads back as "in the last 365 days" (all stored runs), and the old "has email or has phone" group still reads back as "Gave email or phone".
4. **Export says why it is not there (#53).** For an Editor or a Viewer (no `contact:export`), the toolbar's Export and the ⋯ menu's Export show "Only owners and admins can export contacts." instead of doing nothing, and the bulk bar and the phone selection bar no longer offer Export (they ended in a 403). Owners and Admins export as today. The server's rule stays: only Owner and Admin export contacts.
5. **Another account starts with no filters (#54).** Switching the Instagram account clears the rules, closes the filter popover, drops an unsaved segment edit, closes the tag and delete dialogs and restarts the "last N days" clock, so the new account's list opens unfiltered.
6. **Tag counts and names catch up after the server's job (#55).** After renaming, merging or deleting a tag, or tagging many contacts at once, the website reads the tags, the list and the counts again a few times over the next half minute (1.5, 3, 6, 12 and 24 seconds), so "0 people" and the old name clear without a reload. A bulk delete starts these reads when its undo window ends. Changing only a tag's colour reads once, as today.
7. **One space in a tag name (#56, contract C4).** A typed tag turns every run of spaces into one space before it is checked, shown or sent (`sale  2026` → `sale 2026`), the same way magnozy-be now stores it, so the chip, the suggestions and the "already there" check agree with the server.
8. **Search for `@handle` (#57, contract C2).** Typing `@handle` in the Audience search finds that person (the server drops a leading `@`). The search starts once 3 characters follow the `@`, the same 3 as without it, so `@ab` asks nothing.
9. **A draft never follows you to another chat (#59).** The reply box belongs to its chat: text typed in one chat, a file waiting to send and a failed send's text are not carried into the next chat, whose box opens empty.
10. **Take over works (#60).** "Take over" on a chat a teammate holds assigns the chat to me (`PATCH /app/social/instagram/conversations/{instagram_conversation_id}` with my `taken_by_member_id`), from the thread header and from the list row's menu. On a chat nobody holds it still takes it (`…/take`). No confirm step, as the design shows.
11. **The chat you have open is read (#61).** When a new message arrives in the chat that is open, the website marks it read again, so the list and the badge do not show it as unread while you look at it.
12. **Inbox counts stay live (#62).** The Inbox badge in the navigation and the counts on the inbox filter chips are read again every 15 seconds (the inbox's existing poll) and when the tab comes back into focus, not only when the inbox list itself changes.
13. **No "Sent" for a photo Instagram refused (#63).** A picture, voice note or pdf that Instagram refused (the server saves it as `failed`) shows "Not sent" with Retry in the log and no "Sent" toast, the same rule a text reply follows; the list and its counts move with it.

## Why

Each of these was seen on the latest code: a segment menu that promises 12 people and opens a list of 15; a Gujarati property that cannot be created twice and Gujarati options that vanish; engagement rules whose When and Automation choices change nothing; an Export button that does nothing for an Editor, or fails with an error; filters from one Instagram account that stay on the next one; tag rows that say "0 people" or keep the old name after a rename or merge; `sale 2026` and `sale  2026` saved as two tags; `@handle` searches that find nobody; a draft typed for one person that appears in another person's chat; "Take over" that always fails; an open chat marked unread; inbox counts up to five minutes old; and a "Sent" toast for a photo Instagram never delivered.

## Affected screens, entities and routes

- Screens: Audience (the list, the filter popover and its rule chips, the Segments menu, the Create custom property dialog, the tags: Manage tags, bulk tag and the tag chips, the toolbar, the bulk bar and the phone selection bar); Inbox (the conversation: thread header and composer; the conversation list; the filter chips; the Inbox badge in the navigation).
- Entities: Contact, Segment (the audience condition tree), Contact property, Contact tag, Contact export, Instagram conversation, Message.
- Routes: no new route. Read: `GET /app/contacts` (`q`, `conditions` — the `automation` condition's `days` and `gave_details`, C1; a leading `@` in `q` dropped, C2); `GET`/`POST`/`PATCH`/`DELETE /app/segments`; `POST /app/contact-properties`; `GET /app/contact-tags`, `PATCH`/`DELETE /app/contact-tags/{contact_tag_id}`, `POST /app/contact-tags/merge` (tag names with one space, C4); `POST /app/contacts/bulk-actions`, `POST /app/contacts/bulk-deletions`; `POST /app/contact-exports`; `PATCH /app/social/instagram/conversations/{instagram_conversation_id}` (assign), `POST …/{instagram_conversation_id}/take`, `POST …/{instagram_conversation_id}/read`, `POST …/{instagram_conversation_id}/messages`; `GET /app/social/instagram/conversations/counts`. The contract is magnozy-be's sibling plan.

## Rules

- Reuse before create: `useRuleCounts` and the list count for #50 (the island's own audience-count copy is removed, not kept beside it); the pure-module shape of `audience-tags.ts` for #51's key rules; `useCan`, the existing "tap explains why" info toast (`SegmentMenu`'s Viewer save) and the `canDelete` hide pattern for #53; the "adjust state while rendering" pattern the toolbars already use for #54; `useMyMembershipId` and `assignmentOf` for #60; the inbox's `INBOX_CHANGES_POLL_MS` for #62 (moved to the shared layer, not copied); the text reply's "only a reply that went is confirmed" rule for #63. Improve them in place, never a second one.
- Every new line through react-i18next keys in all 11 locales (English first); data-testids per fe-e2e-testids; semantic tokens only; logical (RTL-safe) classes.
- The server decides: the website follows the contract in magnozy-be's plan (C1 `days` + `gave_details`, C2 the leading `@`, C4 one space) and builds against it with mocked server answers. The export permission stays the server's (`contact:export` = Owner and Admin).
- Never fix a server bug here.

## Acceptance criteria

- [ ] A saved segment's number in the Segments menu equals the count shown above the list after picking it, also when the account has opted-out or paused people (#50).
- [ ] A property named `સ્તર` saves with key `property`, a second Gujarati one with `property_2`; options `Gold, ચાંદી, સોનું` save three options with distinct values; the dialog's two-options check counts the options that will be saved (#51).
- [ ] "Triggered an automation · in the last 7 days" sends `{field:'automation', state:'ran', days:7}`; "Gave email or phone" with an automation sends `{field:'automation', state:'gave_details', days, automation_id}`; a saved rule without `days` reads back as 365 days (#52).
- [ ] An Editor or Viewer who taps Export (toolbar or ⋯) sees "Only owners and admins can export contacts."; the bulk bar and the phone bar show no Export; an Owner or Admin exports as before (#53).
- [ ] After switching the Instagram account, no rule chip is left and the list request carries no `conditions` (#54).
- [ ] After a tag rename, merge, delete or bulk tag, the tags and the list are read again on the schedule (1.5–24 s) without a reload; a colour-only change reads once (#55).
- [ ] `sale  2026` typed as a tag becomes `sale 2026` in the chip, the suggestions and the request (#56).
- [ ] `@handle` sends `q=@handle`; `@ab` sends no `q`; `abc` and `@abc` both search (#57).
- [ ] Text typed in chat A is not in chat B's reply box after opening chat B (#59).
- [ ] "Take over" on a chat a teammate holds sends the assign request with my membership id and no 409 follows; on a free chat it sends `take` (#60).
- [ ] A new message in the open chat triggers one more mark-read; the same message never triggers two (#61).
- [ ] The Inbox badge and filter counts are read again every 15 seconds and on window focus (#62).
- [ ] A sent attachment answered `send_status: failed` shows no "Sent" toast; one answered `sent` does; the list and counts are read again either way (#63).

## Out of scope

- Every server-side change (magnozy-be's sibling iteration): #58, #64 and #65, and the server halves of #52 (C1), #56 (C4) and #57 (C2).
- Bugs of other lanes.
- Keeping a per-chat draft when you come back to a chat (#59 only stops a draft from moving to another chat; drafts were never stored).
- Merging tags that already differ only in spaces (owners use Merge, as before; no data migration).
- Changing who may export contacts (the server's Owner/Admin rule stays).
