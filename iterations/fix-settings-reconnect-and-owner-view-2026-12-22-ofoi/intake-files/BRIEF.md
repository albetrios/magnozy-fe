# Brief — settings reconnect and owner view

Bugs 8, 13 and 79 of QA round 2 (19 Dec 2026). Each was reproduced on `main` on 2026-12-22 at 375 px and 1440 px.

## What changes

1. **Bug 8.** Reconnect started in Settings › Connected accounts finishes: after Instagram's yes, the business is connected again and the sheet says so.
2. **Bug 13.** An account's own page refuses to disconnect the only account of the workspace, exactly as the list does.
3. **Bug 79.** Right after an ownership transfer, Settings › General shows the former owner what they now are: an Admin.

## Why

1. Settings leaves for Instagram's login without noting where the answer belongs, so the answer is taken for one from another browser, the login is never finished and the account stays broken.
2. The rule "Keep one account connected" lives only in the list, so the account's page skips it and removes the last account.
3. The transfer drops the cached session instead of reading it again, so the open page keeps showing Transfer and Delete workspace until a reload.

## Affected screens, entities and routes

- Settings › Connected accounts (business row, account row menu, Allow ads) and the account's page: Reconnect, Disconnect.
- `/callback/meta` and `/organization/{slug}/connect` (grant and done stages): read only, except the refresh after a reconnect.
- Settings › General: Transfer ownership, Delete workspace, Leave workspace; Settings › Members (owner tag).
- magnozy-be routes used, none changed: connection reconnect, provider callback, channel account delete, transfer-ownership, `me/context`.

## Rules

- No server change, no new route, no new copy: every sentence already exists.
- Closing the sheet after a reconnect goes back to the Settings page it started from.
- A transfer that succeeded is never reported as failed because the refresh after it failed.
- If the number of accounts cannot be read, the account page does not offer the disconnect confirm.

## Acceptance criteria

1. Reconnect on the business row, then Instagram's yes: the sheet says the account is working again, the saved status is connected, and no sign-in card appears.
2. The same from the account's own page.
3. Closing the sheet returns to the page Reconnect was pressed on, and "Needs reconnect" is gone without a reload.
4. Connect Instagram (a new account) and the "Instagram said yes" card for a login finished in another browser behave as before.
5. One account: Disconnect on its page shows "Keep one account connected. Connect another first."; no confirm opens and nothing is removed.
6. Two accounts: Disconnect on an account's page still asks and removes that account.
7. The account list cannot be read: an error notice, no confirm.
8. After a transfer, with no reload: no transfer list, no Delete workspace, a Leave section, and "Only the owner (name) can transfer ownership."
9. The members list names the new owner as Owner without a reload.
10. All of it holds at 375 px and 1440 px.

## Out of scope

- A server-side rule for the last account.
- What the new owner sees in a tab already open on another device.
- Any other bug of the list.
