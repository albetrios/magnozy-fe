# Brief — Lane 7 of the Round 2 bug run (website side): honest step lists, links and arrows; one-letter rule like the server; undo that undoes; broadcasts and ad chats that count and tell like the server; a "Confirm it's you" that people can pass; API key rows that say what they can do

Source: the "Magnozy QA · Round 2 · New Bugs on Latest Code (19 Dec 2026)" page (https://claude.ai/artifact/BjpmwxrdZz5uVqGpwaqVir), a test run against the latest code. This brief covers the website side of Lane 7: #1, #3, #4, #5, #6, #17, #18, #20, #21 (website only), the website part of #22, #27 and #29 (both sides), and #26 (website only). It also checks #28 (server only) against the server's answer. The server side is magnozy-be's sibling iteration `fix-lane-seven-edge-cases-2026-12-19-lsvq`, which owns the contract (C1–C4 below). Bugs #15, #16, #19 and #28's change are server-only and not in this brief.

## What changes

1. **Broadcast text counted like the server (#1).** The broadcast editor counts each message the way magnozy-be does (UTF-8 bytes against 1,000 for a text without link buttons, characters against 640 with link buttons) and says "too long" under that message before Save. A save the server still refuses shows the server's own line under the message it names (`body.messages.N.text`), never an empty "fix the problems listed".
2. **A skipped Instagram step says Skipped (#3).** On the first-steps screens the left-hand step list shows "Connect Instagram — Skipped" without the green tick when the person went on without connecting an account.
3. **Connect help in every language (#4).** The three numbered reasons in the "nothing shared" box show in all 11 languages, in the same `[bold part, rest]` shape as English, translated. The i18n parity check fails when a list item's shape differs from English.
4. **Closing Settings stays on the page (#5).** The × and Escape close Settings by going Back only when the entry before is this same page without `#settings`; otherwise (a link, a bookmark, a pasted address) they remove the `#settings` part and stay on the page.
5. **Arrows mirror in right-to-left (#6).** The automation row's keyword → reply arrow, the inbox chat's Back chevron and the status page's "Back to …" arrow point the other way in RTL.
6. **"Try it" matches like the server (#17).** The builder's Try it check allows one wrong letter only for keyword words of 5 or more letters, word by word and in order, as magnozy-be's `similar` matching does.
7. **Undo after delete puts it back as it was (#18).** Undo on the "Automation deleted" toast restores the automation and, when it was live before the delete, makes it live again; if going live is refused, the toast says it came back paused.
8. **One-post automations say so (#20).** A comment automation that listens to one post reads "Comments on your post" (or "…your reel") in the list, not "Comments on any post".
9. **The reply-window line tells the real window (#21).** The line over the reply box shows the real close day (today, tomorrow or the date), says "7 days from their message from your ad" for an ad chat, and takes "ago" from when the window started.
10. **Expired API keys (#22, contract C3).** A key whose end date has passed reads "Expired", has no Rotate and keeps Revoke. Rotating an expired key is refused by the server (409 `api_key_expired`) and the website shows its line.
11. **Confirm it's you without a password (#26).** The "Confirm it's you" card never asks for a password (magnozy-be has none). A person without 2FA gets the emailed code for every action; a person with 2FA gets the authenticator code.
12. **New 2FA: no endless box (#27, contract C1).** When magnozy-be answers 403 with reason `email_code_step_up_required` (a 2FA app added less than 72 hours ago), the card opens on the emailed code, and after it the action runs once. The card never re-opens the same factor that was just checked.
13. **API key rows the person cannot manage (#29, contract C2).** A key with `can_manage: false` shows no Rotate and no Revoke, and a short note: "Made by someone with a higher role — ask them to change it." A missing `can_manage` counts as true.
14. **Team 2FA rule (#28, contract C4).** Checked against magnozy-be's answer: the website follows it, and adds a change only where a person without 2FA would otherwise reach a dead end.

## Why

Each of these was seen on the latest code: a Gujarati broadcast that cannot be saved with no reason given, a skipped step marked Done, empty help in 10 languages, Settings that jumps to another page on close, arrows that point the wrong way in Arabic, a Try it that promises a match the server never makes, an Undo that leaves the automation silently paused, a list row that names the wrong target, an ad chat that says it closes tomorrow with 7 days left, a dead API key born from Rotate, a confirm card asking for a password nobody has, a 2FA confirm loop that never ends, and Rotate/Revoke buttons that can only fail.

## Affected screens, entities and routes

- Screens: the broadcast editor; onboarding (connect, workspace, goal, first automation) with its setup companion; the connect flow's "choose accounts" step; the Settings modal (close; Security, Sessions, Account, General, API keys); the automation list and the builder's Try it; the inbox conversation (reply-window line, Back); the status pages ("Back to …").
- Entities: Broadcast message (text limit), Automation (status, target post), Conversation window, API key (`expires_at`, `can_manage`), the step-up factors.
- Routes: no new route. Read: `POST /app/broadcasts`, `PATCH /app/broadcasts/{broadcast_id}` (400 `body.messages.N.text`); `POST /app/automations/{automation_id}/restore` then `…/go-live`; `GET /tenancy/organization/api-keys` (+ `can_manage`, C2); `POST /tenancy/organization/api-keys/{api_key_id}/rotate` (409 `api_key_expired`, C3); `POST /auth/step-up` and `POST /auth/me/mfa/verify`; every strong step-up 403 (`strong_step_up_required` / `email_code_step_up_required`, C1). The contract is magnozy-be's sibling plan.

## Rules

- Reuse before create: `utf8ByteLength` (`src/lib/utf8-byte-length.ts`) and the builder's two-unit rule for #1; `readValidationEntries` for the server's field lines; `useLocaleFormat` / `formatAgo` for dates; the existing `StepUpDialog` + `useStepUpGuard` email-code flow for #26/#27; the existing `goLiveAutomation` for #18; the existing i18n parity validator for #4. Improve them in place, never a second one.
- Every new line through react-i18next keys in all 11 locales (English first); data-testids per fe-e2e-testids; semantic tokens only; logical (RTL-safe) classes.
- The server decides: the website mirrors magnozy-be's limits and matching rules with one constant each, pinned by a test, and builds against the contract (C1–C4) with mocked server answers.
- Never fix a server bug here.

## Acceptance criteria

- [ ] 420 Gujarati letters (more than 1,000 bytes) in a broadcast message show "too long" under it and Save draft is held back; 333 letters (999 bytes) save; a server 400 on `body.messages.N.text` shows its line under message N (#1).
- [ ] After "Skip for now" on Connect Instagram, the step list shows "Connect Instagram — Skipped" without a tick; after connecting, "Done" with a tick (#3).
- [ ] The "nothing shared" box shows 3 numbered reasons in en, ar, de, es, fr, hi, it, ja, ko, pt and zh; `pnpm validate:i18n-parity` fails when a list item's shape differs from English (#4).
- [ ] Settings opened by a pasted link or from another page closes onto the same page without `#settings`; opened with an in-app button over this page, it closes by going Back (#5).
- [ ] In RTL the three arrows point the other way (#6).
- [ ] Try it: `deel`/`deal`, `lnk`/`link`, `manu`/`menu`, `cod`/`code` show "No match"; `guida`/`guide`, `prise`/`price` match (#17).
- [ ] Undo after deleting a live automation leaves it live; when go-live is refused the toast says it came back paused (#18).
- [ ] A one-post comment automation's row says "Comments on your post" ("…your reel" for a reel) (#20).
- [ ] An ad chat with 7 days left shows the close date and "7 days from their message from your ad"; a normal chat's "ago" matches its last message (#21).
- [ ] An expired key reads "Expired" with Revoke and no Rotate; a 409 `api_key_expired` shows its line (#22).
- [ ] "Confirm it's you" never shows a Password field; without 2FA it sends the email code for sign out a device, delete workspace and every other gated action (#26).
- [ ] A 403 `email_code_step_up_required` opens the card on the email code; after it the action runs once; the card never loops on the same factor (#27).
- [ ] A key with `can_manage: false` shows no Rotate/Revoke and the "higher role" note (#29).
- [ ] #28: the website's handling of magnozy-be's answer is recorded; a dead end, if any, is fixed (#28).

## Out of scope

- Every server-side change (magnozy-be's sibling iteration): #15, #16, #19, #28's rule, and the server parts of #22, #27, #29; Round 1 #46.
- Offering a passkey in "Confirm it's you" (the email code already unblocks everyone without settled 2FA).
- Translating the rest of the connect namespace in the 10 non-English locales.
