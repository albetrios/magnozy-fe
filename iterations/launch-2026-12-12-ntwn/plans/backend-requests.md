# Backend requests — launch-2026-12-12-ntwn

Contract requests from this iteration to magnozy-be: KICKOFF §4.3 and decisions D11, D12, D13,
D32, D33 and D34. **A document only** (D74): nothing here is posted, filed or committed to
magnozy-be. The contract is the backend's; until magnozy-be serves an item, the frontend runs the
interim behaviour named in its row and never infers a contract.

Evidence was read on 2026-12-12 from the magnozy-be clone at commit `72f4263` (read-only).
Paths are relative to magnozy-be `src/`; route lines point at the route's path string. `SR:` is
`intake-files/schema-routes.md`, `H:` is `intake-files/index.html`; other design files are named
under `intake-files/`. Sources: `plans/reading/A-foundation.md` §6, `B-auth-system.md` §6,
`C-product.md` §6, `D-settings.md` §5.

Interim kinds:

- **fixture** — the call is a local fixture marked `// REPLACE_WITH_API: <endpoint>` (D32).
- **hidden** — the control is not rendered until the backend serves it.
- **null** — the field is sent as `null`, no invented enum value.
- **adapter** — the frontend maps the backend's shape onto the design; no request blocks it.

## 1. Summary

| #   | Request                                            | Kind            | Decision | Interim              |
| --- | -------------------------------------------------- | --------------- | -------- | -------------------- |
| R1  | Create a contact tag                               | new endpoint    | D32      | fixture              |
| R2  | Duplicate a broadcast                              | new endpoint    | D32      | fixture              |
| R3  | Per-recipient broadcast report                     | new endpoint    | D32      | fixture              |
| R4  | Retry a failed payment                             | new endpoint    | D32      | fixture              |
| R5  | Turn ads access on or off for a business           | new endpoint    | D32      | fixture              |
| R6  | Automation suggestions per account                 | new endpoint    | D32      | fixture              |
| R7  | Read the pending two-factor challenge              | new endpoint    | D32      | fixture              |
| R8  | DMs sent this month                                | served — verify | D32      | fixture (see note)   |
| R9  | Account hand-over to the Inbox and quiet hours     | new fields      | D32      | fixture              |
| R10 | Revoke every trusted device                        | new endpoint    | D32      | fixture              |
| R11 | Mark a conversation unread                         | new field       | D32      | hidden               |
| R12 | Restore bulk-deleted contacts                      | new endpoint    | D32      | hidden               |
| R13 | Undo a contact delete                              | behaviour       | D33, D34 | deferred DELETE      |
| R14 | Invitation email links to the new invite URL       | behaviour       | D10, D33 | redirect old path    |
| R15 | `organization.slug` in the invitation preview      | new field       | D33      | lookup by id         |
| R16 | The four onboarding goals                          | enum change     | D13, D33 | null                 |
| R17 | A new-follower trigger type                        | enum change     | D11, D33 | hidden               |
| R18 | Notification kinds for the eight UI switches       | shape change    | D33      | adapter              |
| R19 | Studio INR price                                   | seed data       | D12, D33 | render the API price |
| R20 | Meta redirect URI points at `/callback/meta`       | config          | D117     | none — connect fails |
| R21 | Follower and message counts on automation rows     | new fields      | D111     | show —               |
| R22 | Media library for the post and story pickers       | new endpoint    | D113     | ID text inputs       |
| R23 | `channel_account_id` filter on conversation counts | new param       | D145     | workspace-wide badge |
| R24 | Onboarding goals comments / email / sell / support | new enum values | D139     | goal sent as null    |

## 2. Requests

### R1 — Create a contact tag

- **Frontend needs:** `POST /api/v1/app/contact-tags` with `name` and a colour, answering the new
  tag (audience tag manager, "Create tag" in the tag picker). Also: the design's tag has a
  `colorIndex` into 5 pastel colours and an `icon`; the backend has 10 named colours and no icon.
- **Evidence:** SR:1274, SR:1327 (`createTag`). magnozy-be serves list
  (`domains/app/sub-domains/contact/contact.routes.ts:138`), merge, patch and delete
  (`contact-tag/contact-tag.routes.ts:31`, `:51`, `:71`); no create.
  Colours: `contact-tag/contact-tag.constants.ts:5` (`CONTACT_TAG_COLORS`).
- **Interim:** fixture — `REPLACE_WITH_API: POST /app/contact-tags`; the 5 design colours map
  onto 5 of the named colours; no icon is stored.

### R2 — Duplicate a broadcast

- **Frontend needs:** `POST /api/v1/app/broadcasts/:broadcast_id/duplicate`, answering a new
  draft that opens in the editor.
- **Evidence:** SR:1360 (`duplicateBroadcast`). `domains/app/sub-domains/broadcast/broadcast.routes.ts`
  serves list, create, get, patch, delete, send and cancel (`:47`–`:155`); no duplicate.
- **Interim:** fixture — `REPLACE_WITH_API: POST /app/broadcasts/:id/duplicate`.

### R3 — Per-recipient broadcast report

- **Frontend needs:** a paged list of one broadcast's recipients (contact, recipient status, sent
  time), filtered by status, newest first, queued last, cursor paging (page size 50).
- **Evidence:** SR:1387 (`listRecipients`). Only aggregate day counts exist:
  `domains/app/sub-domains/instagram-analytics/instagram-analytics.routes.ts:62`
  (`GET /analytics/broadcasts/:broadcast_id`).
- **Interim:** fixture — `REPLACE_WITH_API: GET /app/broadcasts/:id/recipients`; the totals
  above the list come from the served analytics.

### R4 — Retry a failed payment

- **Frontend needs:** a call that retries the open invoice after a payment failure and answers
  the new payment state (billing "Retry payment").
- **Evidence:** SR:1556 (`retryPayment`). `domains/billing/sub-domains/subscription/subscription.routes.ts`
  has no retry; the closest is `GET /subscriptions/:subscription_id/payment-setup` (`:161`).
- **Interim:** fixture — `REPLACE_WITH_API: POST /billing/subscriptions/:id/retry-payment`.

### R5 — Turn ads access on or off for a business

- **Frontend needs:** a way to ask for, or give up, the `ads_read` permission for one connected
  business (connected accounts "Allow ads").
- **Evidence:** SR:1601 (`setAdsAccess`). `domains/app/sub-domains/channel-connection/channel-connection.routes.ts:43`
  (`POST /social/channel-connections/:provider/start`) takes only `{ with_page }`; `:203`
  (`GET …/:channel_connection_id/ads`) documents `ads_read` as optional and answers empty without
  it, but nothing requests or drops it.
- **Interim:** fixture — `REPLACE_WITH_API: setAdsAccess` (re-consent route to be named by
  magnozy-be).

### R6 — Automation suggestions per account

- **Frontend needs:** the ways to start an automation an account does not use yet, for the
  suggestions row on the automations list.
- **Evidence:** SR:1229 (`listSuggestions`, "derived"). No route:
  `domains/app/sub-domains/health-problem/health-problem.routes.ts:26`, `:42` serve problems only.
- **Interim:** fixture, derived client-side from the account's automations —
  `REPLACE_WITH_API: listSuggestions`. A server route is optional; deriving it on the frontend
  may be enough.

### R7 — Read the pending two-factor challenge

- **Frontend needs:** on a reload of `/login/two-factor`, a read of the pending challenge (methods
  offered, expiry), else a redirect to `/login`.
- **Evidence:** SR:1080 (`getChallenge`, "n/a (cookie)"). The challenge only travels in the
  sign-in answer; `domains/auth/auth.routes.ts:209` (`POST /mfa/login`) consumes it, and no read
  exists.
- **Interim:** fixture — the sign-in hand-off stash held client-side,
  `REPLACE_WITH_API: getChallenge`. Low priority: the stash covers the flow except a hard reload.

### R8 — DMs sent this month (served — verify)

- **Frontend needs:** the count of DMs sent this month for the billing hero.
- **Evidence:** SR:93, SR:1544. The settings reader marked it missing, but
  `GET /api/v1/billing/entitlements` (`domains/billing/sub-domains/entitlement/entitlement.routes.ts:34`)
  answers `limits.direct_messages.used` and `resets_on`
  (`entitlement/entitlement.types.ts:107`–`:111`). One difference: with
  `BILLING_PERIOD_COUNTERS_ENABLED` the period is the billing period, not the calendar month
  SR:93 describes.
- **Interim:** D32 keeps a fixture. Proposed (report of L53): read the served count instead and
  drop the fixture; the only request left is to confirm the period the hero's caption should
  name.

### R9 — Account hand-over to the Inbox and quiet hours

- **Frontend needs:** two per-account switches on the connected-account detail: "Hand over to
  the Inbox" (default on) and "Quiet hours" (default off; no opening messages 22:00–08:00
  workspace time).
- **Evidence:** `intake-files/settings-connected-accounts.md:62`–`:63`.
  `PATCH /social/instagram/accounts/:channel_account_id/settings`
  (`domains/app/sub-domains/instagram-account/instagram-account-settings/instagram-account-settings.routes.ts:28`)
  accepts neither: its body is `instagram-account-settings.dto.ts:50`–`:66`.
- **Interim:** fixture — `REPLACE_WITH_API: PATCH /app/social/instagram/accounts/:id/settings`
  (both fields); "Mark chats as read" uses the served `is_mark_seen_after_reply_enabled`.

### R10 — Revoke every trusted device

- **Frontend needs:** one call that revokes all of the user's trusted devices ("Revoke all").
- **Evidence:** `intake-files/settings-security.md:23`, `:77`; SR:1443 has only the single
  revoke. `domains/auth/auth.routes.ts:759` (list) and `:774`
  (`DELETE /me/trusted-devices/:trusted_device_id`); no revoke-all.
  (`DELETE /me/sessions`, `:556`, also ends trusted devices as a side effect.)
- **Interim:** fixture — `REPLACE_WITH_API: DELETE /auth/me/trusted-devices`.

### R11 — Mark a conversation unread

- **Frontend needs:** a way to set a conversation back to unread (Inbox row swipe "Mark unread",
  thread menu "Mark as unread").
- **Evidence:** `intake-files/inbox.md:36`, `:93`; SR:347 (`unread` is server-set), SR:1308 (only
  `markRead`). `domains/app/sub-domains/instagram-conversation/instagram-conversation.routes.ts:155`
  (`POST …/read`) marks read; the PATCH body (`instagram-conversation.dto.ts:73`–`:78`) has no
  unread field. `is_unread` exists only as a list filter (`:33`).
- **Interim:** hidden (D32) — no menu item, no swipe tile.

### R12 — Restore bulk-deleted contacts

- **Frontend needs:** an Undo after "Deleted {N} contacts" that restores them.
- **Evidence:** `intake-files/audience.md:59`, `:173`; SR:1326 (toast with Undo).
  `domains/app/sub-domains/contact/contact.routes.ts:116` (`POST /contacts/bulk-deletions`)
  erases personal data and offers no restore.
- **Interim:** hidden (D32) — the toast has no Undo.

### R13 — Undo a contact delete

- **Frontend needs:** the 7000 ms Undo after "Deleted {handle}" on the contact page.
- **Evidence:** `intake-files/contact-detail.md:150`. `domains/app/sub-domains/contact/contact.routes.ts:237`
  (`DELETE /contacts/:contact_id`): its description says the record "cannot be restored".
- **Interim:** D34 — the frontend holds the DELETE until the 7000 ms window ends; Undo cancels it
  before anything is sent. Request: confirm this is acceptable, or serve a restore window.

### R14 — Invitation email links to the new invite URL

- **Frontend needs:** the invitation email to link to `/invite/:invitation_id?token=…` (D10).
- **Evidence:** `domains/tenancy/sub-domains/membership/membership-invitation/events/membership-invitation.event-handlers.ts:32`
  builds `${frontendUrl}/accept-invite/${invitation_public_id}?token=${token}`.
- **Interim:** the frontend redirects `/accept-invite/$invitationId` to the new path (D10), so
  existing emails keep working.

### R15 — `organization.slug` in the invitation preview

- **Frontend needs:** the workspace slug in the preview, for "Go to workspace" after accept.
- **Evidence:** `POST /tenancy/membership-invitations/:membership_invitation_id/preview`
  (`domains/tenancy/sub-domains/membership/membership.routes.ts:280`) answers
  `organization: { name, logo_color }` only
  (`membership-invitation/membership-invitation.types.ts:124`).
- **Interim:** lookup — after accept (which answers `organization_id`, `membership.routes.ts:303`),
  resolve the slug from `GET /users/me/organizations` (`domains/user/user.routes.ts:181`) by id.

### R16 — The four onboarding goals

- **Frontend needs:** `goal` to accept the four goals the design shows — comments, email, sell,
  support.
- **Evidence:** H:6440–6444, `intake-files/onboarding.md:70`; SR:725–731 copied a dead 3-goal
  set. `domains/user/user.constants.ts:30` (`USER_GOALS = capture_leads, drive_sales,
grow_community`), used by `PATCH /users/me` (`domains/user/user.routes.ts:212`,
  `user.dto.ts:64`).
- **Interim:** null (D13) — the four goals are built; `goal: null` is sent until magnozy-be adds
  the values.

### R17 — A new-follower trigger type

- **Frontend needs:** a `new_follower` way to start an automation ("They follow you. Welcome each
  new follower").
- **Evidence:** `intake-files/new-automation.md:79`, SR:845.
  `domains/app/sub-domains/automation/automation.constants.ts:19`–`:38`
  (`AUTOMATION_TRIGGER_TYPE_GROUPS`, 16 types) has none.
- **Interim:** hidden (D11, open) — the template is not offered. Confirm before Close.

### R18 — Notification kinds for the eight UI switches

- **Frontend needs:** one preference per UI switch: stopped, error, contact, team, billing,
  weekly, inbox, broadcast (SR:521–533).
- **Evidence:** `GET` / `PUT /users/me/notification-preferences`
  (`domains/user/user.routes.ts:346`, `:359`) take `{ kinds: [{ kind, channel, is_enabled }] }`;
  the kinds are in `shared/constants/notification.constants.ts:144`–`:238`.
  `automation_problem` covers both "stopped" and "error"; `instagram_conversation_window_closing`
  has no UI switch; every kind offers `EMAIL` only.
- **Interim:** adapter — the eight switches map onto the backend kinds on the `EMAIL` channel;
  "stopped" and "error" both write `automation_problem`, so they move together. Request: split
  `automation_problem` into the two kinds, or confirm the paired switch.

### R19 — Studio INR price

- **Frontend needs:** nothing in code — the UI renders the price the API returns.
- **Evidence:** `intake-files/PRD.md:65`, SR:432 (Studio ₹6,499 / ₹5,199);
  `domains/billing/sub-domains/plan/seed/plan.reference.seed.ts:145` seeds ₹6,799 / ₹64,788.
- **Interim:** render the API price (D12, open). The owner settles the seed in magnozy-be.

### R20 — Meta redirect URI points at `/callback/meta`

- **Frontend needs:** the Instagram connect OAuth round trip returns to the SPA at `/callback/meta`,
  which forwards `code`/`state` to the Connect sheet (L30).
- **Evidence:** magnozy-be `.env.example` still has `META_REDIRECT_URI=…/auth/meta/callback`.
- **Interim:** none — a deployment must set `META_REDIRECT_URI=https://<app>/callback/meta`.

### R21 — Follower and message counts on automation rows

- **Frontend needs:** `followers_count` and `messages_count` on `GET /app/automations` rows.
- **Evidence:** the row serializer has neither; the list shows "—" (D111).

### R22 — Media library for the post and story pickers

- **Frontend needs:** a list of the account's recent posts and stories for the builder's pickers.
- **Evidence:** no media endpoint; the builder takes a post / story ID (D113).

### R23 — Account filter on conversation counts

The shell's Inbox badge should count the current Instagram account. `GET /app/social/instagram/conversations/counts` takes no account parameter, so the badge counts the whole workspace. Ask: accept `channel_account_id`.

### R24 — The four onboarding goals

The design's goal step offers comments, email, sell and support. magnozy-be's profile goal enum has none of them, so onboarding sends `goal: null`. Ask: add the four values.

## 3. Field mismatches the frontend adapts to (no request)

From KICKOFF §4.3; listed so they are not filed by mistake.

| Area                 | Design                        | magnozy-be                                                              |
| -------------------- | ----------------------------- | ----------------------------------------------------------------------- |
| Profile name         | one `name`, `title` ≤60       | `first_name` / `last_name`, `job_title` ≤150 (`user.dto.ts:58`)         |
| Theme                | enum `theme`                  | boolean `is_dark_mode_enabled` (`PATCH /users/me/settings`)             |
| Broadcast status     | "Sent"                        | `done`, plus `waiting_for_chats` (D35)                                  |
| Health problem kinds | 3 kinds, "post deleted" stops | 7 kinds, `post_unavailable` degrades (`health-problem.constants.ts:72`) |
