# Brief — The account list follows a disconnect, Editors get no dead-end Reconnect, and @mention is marked not ready (bugs 9, 14, 49)

## What changes

1. **Bug 9 (CON-2, Medium) — Settings › Connected accounts › Disconnect (one account, from the list row or the account page; or a whole Meta business).** After a disconnect succeeds, the app's own account list (the one the top bar, the account menu, New automation, the connect sheet's "N accounts connected" and every page scoped to the current account read) is refreshed at once, as it already is after a pause. The disconnected account leaves the top bar and the account menu without a reload, and when it was the current account the app moves to the next usable account (or to the "no account" state when none is left).
2. **Bug 14 (CON-7, Low) — Automations page (problems strip and business "needs reconnecting" card) and the builder's Problems card.** A Reconnect fix button shows only to a member who can manage connected accounts (Owner, Admin). A member who can edit automations but not manage accounts (Editor) sees, in its place, the plain note "Ask an Admin to reconnect." The other fix buttons (Open, Choose another post, Retry failed) are unchanged and still follow the right to edit automations.
3. **Bug 49 (STORY-6, Low) — New automation › the start picker (Post › @mention), the builder of an existing @mention automation, and Go live (builder and list).** The @mention way to start, which magnozy-be does not offer yet (its Meta test has not passed), shows in the picker as **not available yet** ("Coming soon" pill, a short reason, not pickable, also when found by search or opened by its `?start=` link). An @mention automation that already exists opens in the builder with a notice that it is waiting on Meta and cannot go live yet, and its footer does not say "Ready to go live"; Go live points at that notice instead of calling the server. When magnozy-be still refuses a go-live with `feature_not_offered` on the way to start (any automation, from the builder or the list), the screen says it in its own words with the start's screen name ("@mention is waiting on Meta's approval and can't go live yet.") instead of the server's code-name text.

## Why

QA round 2 (19 Dec 2026), bugs 9, 14 and 49.

- Bug 9: Disconnect refreshes only the Settings lists; the shell's account list is cached for 5 minutes and never invalidated after a disconnect, so the owner keeps working on an account that is gone ("Connected" in the menu, "For @account" in New automation). Who: Owner / Admin.
- Bug 14: the strip shows every fix button to anyone with `automation:update`; Reconnect goes to the connect page, which needs `channel-account:manage`. An Editor lands on "403 · You don't have access". The design says the business Reconnect is Owner/Admin only and Settings already tells Editors "Ask an Admin to connect accounts." Who: Editor.
- Bug 49: magnozy-be blocks @mention on purpose (`feature_not_offered`, P36) but the website offers it like any other start, lets the owner fill it all in, says "Ready to go live", and only fails at Go live with '"mention" is waiting on Meta…' (the code name). Who: Owner / team member building automations.

## Affected screens, entities and routes

- Screens: settings-connected-accounts (disconnect from the list and the account page, disconnect a business), the app shell's account switcher and menu, automations (list page problems strip and business reconnect card; the builder's Problems card), new-automation (start picker), automation-builder (way to start, footer, Go live)
- Entities: channel-account, channel-connection, health-problem, automation
- Routes: DELETE of a channel account and of a channel connection (unchanged; only what the website refreshes after them), GET /app/social/channel-accounts (re-read after a disconnect), POST /app/automations/{automation_id}/go-live (unchanged; its `feature_not_offered` problem on `trigger_type` is worded by the website)

## Rules

- Bug 9: the refresh uses the existing shell account-list query key; no new request, no server change. Pause keeps working as it does. Nothing is disconnected that was not before.
- Bug 14: the right used is the existing `channel-account:manage` permission (Owner, Admin); `automation:update` keeps deciding every other fix button. No server permission changes.
- Bug 49: the website's list of ways to start that are waiting on Meta mirrors magnozy-be's `APP_UNTESTED_META_TRIGGER_TYPES` (today only `mention`); its comment names that server list so both move together when Meta approves. The server's refusal stays the final word: nothing in the website lets an untested start go live. Every other way to start behaves exactly as before.
- Every user-facing word goes through translation keys, present in every locale file. Phone (375 px) and computer (1440 px) both look right; RTL mirrors as the rest of the screen.
- No server, route, status, permission, table or migration change.

## Acceptance criteria

- [ ] Bug 9: after disconnecting account B from the list row menu, the top bar no longer shows @B and the account menu does not list @B as connected, without a reload; when B was the current account the app shows the other account.
- [ ] Bug 9: the same holds after disconnecting from the account's own page, and after disconnecting a whole business.
- [ ] Bug 9: pausing an account still refreshes the account list as before.
- [ ] Bug 14: an Editor on the Automations page with an account problem whose fix is Reconnect sees "Ask an Admin to reconnect." and no Reconnect button; the business "needs reconnecting" card does the same.
- [ ] Bug 14: an Owner or Admin still sees Reconnect, and it still opens the connect page.
- [ ] Bug 14: an Editor still sees Open / Choose another post / Retry failed on automation problems; the builder's Problems card follows the same Reconnect rule.
- [ ] Bug 49: the @mention row in the start picker shows "Coming soon" with a reason and cannot be picked (click, keyboard, search result or `?start=mention` link); every other row picks as before.
- [ ] Bug 49: an existing @mention automation's builder shows the waiting-on-Meta notice, the footer does not say "Ready to go live", and Go live points at the notice without calling the server.
- [ ] Bug 49: a server `feature_not_offered` refusal on the way to start shows "@mention is waiting on Meta's approval and can't go live yet." (the start's screen name), not the code name.
- [ ] All three: the changed screens look right at 375 px and 1440 px; the selected tests, types, lint and the website quality checks pass.

## Out of scope

- Any server change (the server's rules, permissions and refusals are right; no new field listing untested starts).
- The connect sheet's "Reconnected · 0 accounts" (bug 7), Settings' Reconnect flow (bug 8), automations staying live after a disconnect (bug 10), disconnecting the last account from its page (bug 13), and every other bug.
- Other untested features (card pictures, mark as seen), plan locks in the builder (bug 39), and the server's error wording for API callers.
