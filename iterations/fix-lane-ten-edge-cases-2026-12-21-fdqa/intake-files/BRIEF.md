# Brief — Lane 10 of the Round 2 bug run (website side): broadcasts that keep their audience, wait days and pictures, say honestly who gets them and when, warn about a paused account and a second tab, and stay current on the page; leaving or opening a paused workspace lands on the right screen

Source: the "Magnozy QA · Round 2 · New Bugs on Latest Code (19 Dec 2026)" page (https://claude.ai/artifact/BjpmwxrdZz5uVqGpwaqVir), a test run against the latest code. This brief covers Lane 10: bugs #66–#77. All twelve are website-side (FE). The server already has what each fix needs (it keeps a deleted segment's rules on a copy, accepts `expected_updated_at` on a broadcast PATCH, sends `is_paused` / `paused_at` on a channel account and `status` on each organization, and offers `/auth/switch-to-personal`), so magnozy-be gets no iteration and no PR in this lane.

## What changes

1. **A copy keeps its saved audience (#66).** Duplicating (or editing) a broadcast whose audience is a set of saved rules that is not one segment and not one tags-any rule opens with that audience kept as it is (shown as the saved rules, with their people count), and Save sends those rules back untouched. A broadcast with no audience asks for one. Neither ever turns into "Whole audience" by itself.
2. **Send now / Schedule tell the truth about the 24-hour window (#67).** The summary and the confirm box say that people outside Instagram's 24-hour window will not get a Send now or Scheduled broadcast, and point to "When their chat opens" to reach them. They never say those people get it later.
3. **A paused account is named before and after sending (#68).** When the selected Instagram account is paused, the broadcasts page and the send confirm say "This account is paused. Broadcasts wait until you resume it."
4. **A second tab cannot silently undo the first (#69).** Saving a draft sends the `updated_at` it was opened with (`expected_updated_at`); when the server answers that someone else changed it, the editor says so (like the automation editor) instead of overwriting.
5. **The broadcasts page stays current (#70).** The hero numbers are read again whenever the list is, and the page keeps polling while any row is scheduled to start soon or is waiting for chats, so a broadcast that went out shows Sent and the hero stops saying "on the way".
6. **Edit keeps the wait days (#71).** Editing a "When their chat opens" broadcast shows the days it was saved with (7 stays 7), not the default 3.
7. **The report's time text fits the status (#72).** Only a queued (waiting) recipient says "In the queue"; a skipped or failed one never does.
8. **A scheduled card shows no false count (#73).** A broadcast that has not started (scheduled, or cancelled before it started) shows no "To 0 people"; the count appears once the send has built its audience.
9. **Cancel says what really happens (#74).** Cancelling a "When their chat opens" broadcast uses the "People who already got it keep it. Nobody else gets it." text, as for a sending one.
10. **A reopened picture draft is one card (#75).** A draft saved as picture + text opens again as one "Picture + Text" card with its picture and text, not a "Text" card plus a card with a blank wait.
11. **Leaving a workspace opens the next one (#76).** After "Leave <team>" (and after "Delete workspace", which ends the same way) the app drops the left team from the session, shows "You left <team>" and opens the person's next team, or the workspace list when there is none — never "Page not found".
12. **A paused workspace shows the paused page to everyone (#77).** Opening a paused (suspended) team — from a saved link or from the workspace list, as Owner or as a member — shows "This workspace is paused" with its way out (Switch workspace; Open billing for the Owner), never "You don't have access" or "Page not found". The workspace list marks a paused team "Paused".

## Why

Each of these was seen on the latest code: a copied VIP broadcast that would go to everyone, a promise that quiet people get the broadcast later (they never do), a broadcast stuck at 0 sent on a paused account with no reason, a second tab that quietly put back an old price, a page that says "on the way" after the broadcast went out, an edit that cut a 7-day wait to 3, "In the queue" next to people who will never get it, "To 0 people" on a scheduled broadcast, "It won't go out" after people already got it, a reopened picture draft that reads as two odd cards, a Leave that ends on 404, and a paused team that says "No access" or "Page not found".

## Affected screens, entities and routes

- Screens: the broadcasts page (hero, list cards, cancel confirm), the broadcast editor (audience, timing, message cards, summary, send confirm), the broadcast report (recipient list); Settings › General (Leave, Delete workspace); the workspace list; the paused-workspace page and the organization route guards.
- Entities: Broadcast (audience conditions, segment, timing days, messages, status, numbers, `updated_at`), Broadcast recipient (outcome, `sent_at`), Channel account (`is_paused`), Organization (`status`), the session's active organization.
- Routes: no new route. Read: `GET/POST/PATCH /app/broadcasts…` (PATCH with `expected_updated_at`, its 409), `GET /app/broadcasts/{broadcast_id}/recipients`, `GET /app/channel-accounts`, `GET /tenancy/organizations` (`status`), `POST /tenancy/organization/leave`, `DELETE /tenancy/organization`, `POST /auth/switch-to-personal`, `POST /auth/switch-to-organization`, `GET /auth/me/context`.

## Rules

- Reuse before create: `waitDaysOf` and the audience helpers in `broadcasts/shared/broadcast-status.ts`; the automation editor's stale-save handling for #69; the existing switch / session-context helpers in `src/shared/tenancy/` and the existing route guards and paused page for #76–#77; existing poll constants for #70. Improve them in place, never a second one.
- Every new line through react-i18next keys in all locales (English first); data-testids per fe-e2e-testids; semantic tokens only; logical (RTL-safe) classes.
- The server decides: the website follows magnozy-be's answers as they are, with mocked server answers in the tests. Never fix a server bug here.

## Acceptance criteria

- [ ] Duplicating a broadcast whose deleted segment left two rules opens with those rules kept and the right count; Save draft sends the same rules; a broadcast with no audience asks for one (#66).
- [ ] With one person outside the 24-hour window, Send now's summary and confirm say that person will not get it and name "When their chat opens" (#67).
- [ ] On a paused account the broadcasts page and the send confirm show the paused note; on a live account they do not (#68).
- [ ] Two tabs on one draft: the second Save sends `expected_updated_at`, and a 409 shows "Someone else changed this broadcast" with nothing overwritten (#69).
- [ ] With the page left open, a broadcast that finishes shows Sent and the hero drops it, and a scheduled one that starts is picked up, without a reload (#70).
- [ ] Editing a 7-day waiting broadcast shows 7 days (#71).
- [ ] A skipped or failed recipient row shows no "In the queue"; a waiting one does (#72).
- [ ] A scheduled card shows no "To 0 people" (#73).
- [ ] Cancelling a waiting-for-chats broadcast shows "People who already got it keep it. Nobody else gets it." (#74).
- [ ] A saved picture + text draft reopens as one "Picture + Text" card with no blank wait box (#75).
- [ ] Leave from Settings › General shows "You left <team>" and opens the next team or the workspace list, never 404; Delete workspace too (#76).
- [ ] A paused team opened by link or from the list shows the paused page to the Owner and to a member; the list tags it "Paused" (#77).

## Out of scope

- Every server change. None is needed for #66–#77 (see the top of this brief).
- Sending a Send now / Scheduled broadcast later to people outside the window (a product change on the server, not this bug).
- Any bug of another lane.
