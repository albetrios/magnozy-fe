# Brief — Lanes 3 and 5 of the edge-case bug run (website side): a wrong 2FA code keeps you signed in, honest pause text, and a reply box that wraps and counts like the server

Source: the "Magnozy Edge-Case Bugs" page, an edge-case test run against the test copy on 16 Dec 2026 (55 bugs). This brief covers the website side of Lanes 3 and 5: #5 and #48 (Lane 3, both sides) and #54 + #55 (Lane 5, website only). The server side is magnozy-be's sibling iteration `fix-lane-three-and-five-edge-cases-2026-12-17-oqfe`, which also owns the contract. Bugs #3, #4 and #18 were dropped by the owner as not bugs.

## What changes

1. **Wrong 2FA code (#5).** Typing a wrong code while turning on 2FA shows "That code didn't match" under the code box and keeps the person signed in. Removing 2FA that is already gone, and a wrong email-change code, show their own message the same way; the website never retries a wrong code and never signs out for it. The server now answers 400 (wrong code) or 404 (method gone) for these, never 401.
2. **Pause and keep text (#48).** The toast after "pause, keep" (and any pause-dialog text that promises the same) says what really happens: messages already on the way wait while the automation is paused and go once it is turned on again.
3. **Long text in the reply box (#54).** A long link or a long word with no spaces wraps inside the inbox reply box. The box never grows wider than its column, and the chat list keeps its width at every screen size.
4. **Reply length counted like the server (#55).** The reply box counts the reply the way the server does (UTF-8 bytes, limit 1,000) and shows how much room is left when it gets close, in plain words. Send is held back with a clear "too long" message before the server would refuse it; a Gujarati, Hindi or emoji reply that fits the server is never blocked.

## Why

A typo in a 2FA code signs the person out; the pause toast promises follow-ups that never go; a pasted shop link hides the chat list; and a long Gujarati or Hindi reply is refused by the server with a word ("bytes") most people don't know.

## Affected screens, entities and routes

- Screens: Settings → Security (2FA set-up and removal), the email-change dialog, the automation pause dialog and its toast, the team inbox (chat list, conversation, reply box).
- Entities: none new. The reply text limit is magnozy-be's 1,000 UTF-8 bytes.
- Routes: none added or removed. magnozy-be answers 400 / 404 instead of 401 on the MFA confirm, MFA method delete and email-change confirm routes (its sibling iteration, R5).

## Rules

- Reuse before create: the existing form error mapping and HTTP error handling for #5, the existing toast keys for #48, the existing composer and form schema for #54 and #55 — improve them in place, never a second one.
- Copy through react-i18next keys (English first, then the other locales); test ids per fe-e2e-testids.
- Semantic tokens only; logical CSS properties (RTL safe); no fixed widths.
- The counter's limit is one constant mirroring the server's, pinned by a test.

## Acceptance criteria

- [ ] A wrong code while turning on 2FA shows "That code didn't match" and the person stays signed in; nothing retries (#5).
- [ ] Removing 2FA that is already gone, and a wrong email-change code, show their message and keep the person signed in (#5).
- [ ] After "pause, keep" the toast says waiting messages wait until the automation is on again (#48).
- [ ] A 175-letter link and a 338-letter word in the reply box wrap; the chat list keeps its width at 1280 px and on a phone (#54).
- [ ] 338 × 'ક' (1,014 bytes) is held back before sending with a clear "too long" message; 333 × 'ક' (999 bytes) sends; the room left shows near the limit (#55).

## Out of scope

- Every server-side change (magnozy-be's sibling iteration).
- Every other bug of the run: Lanes 1, 2, 4 and 6.
- Bugs #3, #4 and #18, dropped by the owner.
