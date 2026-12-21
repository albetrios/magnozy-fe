# Brief — Automations shows the business's own problems, and the account page shows a sending stop (bugs 11, 12)

## What changes

1. **Bug 11 (CON-6, Medium) — Automations page, problems strip and business reconnect card.** The page reads the open problems of the account open **and** the open problems of that account's Meta business (its channel connection). Business problems (`token_expiring`, `token_expired`, `permission_missing`, and the other connection-level kinds the strip already knows) then show in the problems strip, and a signed-out business shows the pink "needs reconnecting" card, as the page was designed to. Problems of another business or another account do not show.
2. **Bug 12 (CON-8, Medium) — Settings › Connected accounts › one account's page, Status section.** When the account has a sending stop (the server's lane stop `active_stop`, a suspend, or a plan stop) and it is not paused by the owner and not in error, the Status row says **Needs attention** (title and tag, in the warning look) instead of "Connected · Healthy", and its sub line says why and what to do: for `access_off`, that Instagram's "Allow access to messages" is off and must be turned on; for a login or permission stop (`login_expired`, `wrong_permission`, `account_not_shared`), that the account needs reconnecting; for any other stop, that sending is stopped for now. This matches the list row, which already says "Needs attention" for the same account.

## Why

QA round 2 (19 Dec 2026), bugs 11 and 12.

- Bug 11: the page always asks `GET /app/health/problems` with `channel_account_id`; business problems are stored with no account id, so the server never returns them for that filter. The owner gets no warning before the Meta login ends or after a permission is removed, although the page has a strip and a card made for exactly this. Who: Owner / Admin (customers get no replies once it ends).
- Bug 12: the account page's status only looks at `error` and `paused`, so an account whose sending is stopped (for example message access off) reads "Connected · Healthy" while the list says "Needs attention". The owner opens the account to see what is wrong, is told all is fine, and never learns the fix. Who: Owner / Admin.

## Affected screens, entities and routes

- Screens: automations (list page: problems strip, business reconnect card; the builder's Problems card keeps reading the same account problems), settings-connected-accounts (account page: Status section)
- Entities: health-problem, channel-account, channel-connection
- Routes: GET /app/health/problems (read only; called without the account filter and filtered on the website), GET /app/social/channel-accounts/{channel_account_id} (read only; its existing `active_stop`, `is_suspended`, `plan_stop_reason` fields are now read)

## Rules

- Bug 11: a problem belongs on the page when its `channel_account_id` is the account open, or when it has no `channel_account_id` and its `channel_connection_id` is the account's connection. Nothing else changes in how rows are worded, ordered, fixed or hidden.
- Bug 11: the builder's Problems card shows only this automation's problems, as today.
- Bug 12: order of the status look stays: error (Needs reconnecting) first, then owner pause (Paused), then the new sending stop (Needs attention), else Connected · Healthy.
- Bug 12: the sending stop is the same rule the server uses for the list's `has_sending_stop`: `is_suspended`, a `plan_stop_reason`, or an `active_stop` (the owner pause is already its own state).
- No server, route, status, permission, table or migration change. Every user-facing word goes through translation keys, present in every locale file.

## Acceptance criteria

- [ ] Bug 11: with an open business problem (`token_expiring`, no account id) on the account's connection, the Automations page shows its row in the problems strip.
- [ ] Bug 11: with an open `token_expired` problem on the account's connection, the page shows the business "needs reconnecting" card.
- [ ] Bug 11: a business problem on another connection, and a problem of another account, do not show on the page.
- [ ] Bug 11: the builder's Problems card still shows only the automation's own problems.
- [ ] Bug 12: an account with `active_stop` reason `access_off` (not paused, not in error) shows "Needs attention" on its page, with the message-access reason and the fix "turn on Allow access to messages".
- [ ] Bug 12: a login or permission stop says the account needs reconnecting; any other stop, a suspend or a plan stop says sending is stopped for now.
- [ ] Bug 12: an account with no stop still shows "Connected · Healthy"; a paused one "Paused"; one in error "Needs reconnecting".
- [ ] Both pages look right at 375 px and 1440 px; all selected tests, types, lint and the website quality checks pass.

## Out of scope

- Any server change (the server already returns what both fixes need).
- The Editor's Reconnect button on a problem (bug 14), Settings' Reconnect flow (bug 8), disconnect behaviour (bugs 9, 10, 13) and any other bug.
- New problem kinds, new routes, or changing the list row's chip rule.
