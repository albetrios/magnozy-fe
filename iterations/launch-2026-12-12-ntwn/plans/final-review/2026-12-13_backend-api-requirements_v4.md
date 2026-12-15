# Magnozy launch UI — backend API requirements (for later development) — v4

> v4 (2026-12-13): adds B49–B53 from fix round 4. v3 added B40–B48 from fix round 2. v2 added B20–B39 from the side-by-side review; B1–B19 unchanged. magnozy-be was not modified; every item is documentation only.

**For:** magnozy-be developer · **From:** magnozy-fe launch build (`launch-2026-12-12-ntwn`) · **Date:** 2026-12-13

**Nothing in magnozy-be was changed.** This document only describes what the frontend needs. Where
the backend does not serve something yet, the frontend runs a stand-in (marked `REPLACE_WITH_API`
in its code) or hides the control. When an item ships, the frontend swaps the stand-in for the real
call; the **Frontend integration point** line says exactly where.

Conventions used below (same as the existing API):

- Base path `/api/v1`. JSON bodies, `snake_case` fields. Auth is the bearer access token; the
  organization comes from the token/URL, never a header.
- List responses: `{ "data": [...], "next_cursor": "<opaque>|null" }`.
- Errors: the existing error envelope (`{ "error": { "code", "message", "details?" } }`); validation
  errors carry `details[].field` so the frontend maps them onto form fields.
- Mutations accept the existing `Idempotency-Key` header.
- Paths and line numbers in **Today** refer to magnozy-be `src/` at commit `72f4263`.

## Priority overview

| #     | Endpoint / change                               | Priority      | Frontend today                    |
| ----- | ----------------------------------------------- | ------------- | --------------------------------- |
| B1    | Meta redirect URI → `/callback/meta`            | **P0**        | Instagram connect cannot finish   |
| B2    | Invitation email link → `/invite/:id?token=`    | P1            | old link redirected by the app    |
| B3    | Onboarding goals enum                           | P1            | sends `goal: null`                |
| B4    | `POST /app/contact-tags`                        | P1            | tag kept in the browser tab only  |
| B5    | `POST /app/broadcasts/:id/duplicate`            | P1            | copied with the create route      |
| B6    | `GET /app/broadcasts/:id/recipients`            | P1            | rows made up from the totals      |
| B7    | `POST /billing/subscriptions/:id/retry-payment` | P1            | 600 ms no-op                      |
| B8    | Hand-over + quiet hours account settings        | P1            | switches not saved                |
| B9    | Counts on automation rows                       | P2            | shows "—"                         |
| B10   | `GET …/instagram/accounts/:id/media`            | P2            | post/story ID typed as text       |
| B11   | Mark conversation unread                        | P2            | control hidden                    |
| B12   | `channel_account_id` on conversation counts     | P2            | badge counts the whole workspace  |
| B13   | `DELETE /auth/me/trusted-devices`               | P2            | "Revoke all" loops single revokes |
| B14   | `organization.slug` in invitation preview       | P2            | extra lookup after accept         |
| B15   | Ads access re-consent                           | P3            | stand-in                          |
| B16   | `GET /auth/mfa/challenge`                       | P3            | client-side stash                 |
| B17   | Restore bulk-deleted contacts                   | P3            | no Undo                           |
| B18   | `new_follower` trigger                          | P3            | template hidden                   |
| B19   | Automation suggestions                          | P3 (optional) | derived in the browser            |
| Q1–Q4 | Yes/no confirmations                            | —             | see end                           |

---

## P0

### B1. Meta OAuth redirect URI

- **Functionality:** the Instagram connect OAuth round trip returns to the app at
  `https://<app-domain>/callback/meta`; the app forwards `code`, `state`, `error`,
  `error_reason`, `error_description` to the Connect sheet, which calls the existing
  `channel-connections` complete route.
- **Today:** `.env.example` has `META_REDIRECT_URI=…/auth/meta/callback`.
- **Change:** set `META_REDIRECT_URI=https://<app-domain>/callback/meta` per environment, register it
  in the Meta app, update `.env.example`. No API shape change.
- **Frontend integration point:** `src/pages/callback/CallbackPage.tsx` (`META_PROVIDER`),
  `src/shared/channel-connect/connect-return.ts`.

## P1

### B2. Invitation email link

- **Functionality:** invitation email links to `/invite/:invitation_public_id?token=<token>`.
- **Today:** `domains/tenancy/sub-domains/membership/membership-invitation/events/membership-invitation.event-handlers.ts:32`
  builds `/accept-invite/…`.
- **Change:** path only; id and token unchanged. Old links keep working (the app redirects them).
- **Frontend integration point:** `src/pages/invite/`.

### B3. Onboarding goals

- **Request:** `PATCH /api/v1/users/me`

  ```json
  { "goal": "comments" }
  ```

  `goal` ∈ `comments | email | sell | support` (nullable).

- **Response:** the existing user payload, echoing `"goal": "comments"`.
- **Today:** `domains/user/user.constants.ts:30` allows `capture_leads | drive_sales | grow_community`.
- **Frontend integration point:** `src/shared/store/useOnboardingStore/useOnboardingStore.ts`
  (`ONBOARDING_GOALS`); onboarding currently sends `goal: null`.

### B4. Create a contact tag

- **Request:** `POST /api/v1/app/contact-tags`

  ```json
  { "name": "VIP", "color": "violet" }
  ```

  `name`: 1–40 chars, unique per workspace (case-insensitive). `color`: one of `CONTACT_TAG_COLORS`.

- **Response `201`:**

  ```json
  {
    "id": "ctag_01J…",
    "tag": "vip",
    "name": "VIP",
    "color": "violet",
    "contact_count": 0,
    "updated_at": "2026-12-13T10:00:00Z",
    "used_by": { "automation_count": 0, "segment_count": 0 }
  }
  ```

- **Errors:** `409` duplicate name (`details[0].field = "name"`), `422` bad colour.
- **Today:** list/merge/patch/delete exist (`contact/contact.routes.ts:138`,
  `contact-tag/contact-tag.routes.ts:31,51,71`); no create.
- **Frontend integration point:**
  `src/pages/organization/$organizationSlug/audience/shared/audience-api.ts` → `createContactTag`.

### B5. Duplicate a broadcast

- **Request:** `POST /api/v1/app/broadcasts/:broadcast_id/duplicate`

  ```json
  { "name": "Copy of Spring sale" }
  ```

  (`name` optional; default `"Copy of <name>"`, max length as for create.)

- **Response `201`:** the full broadcast object (same as `GET /app/broadcasts/:id`) with
  `"status": "draft"`, no schedule, zeroed `numbers`, same `channel_account_id`, `segment_id` /
  `conditions`, `messages`, `skip_in_automation`.
- **Frontend integration point:** `src/pages/organization/$organizationSlug/broadcasts/shared/broadcasts-api.ts`
  → `duplicateBroadcast`.

### B6. Per-recipient broadcast report

- **Request:** `GET /api/v1/app/broadcasts/:broadcast_id/recipients?status=&cursor=&limit=50`
  - `status` (optional): `waiting | sent | skipped | failed | replied | tapped`
  - order: newest `sent_at` first, `waiting` last.
- **Response `200`:**

  ```json
  {
    "data": [
      {
        "id": "brr_01J…",
        "contact_id": "ct_01J…",
        "username": "nora.makes",
        "full_name": "Nora Lee",
        "profile_picture_url": "https://…",
        "status": "sent",
        "reason": null,
        "replied": true,
        "tapped": false,
        "sent_at": "2026-12-13T09:12:00Z",
        "conversation_id": "conv_01J…"
      }
    ],
    "next_cursor": "eyJ…"
  }
  ```

  `status` ∈ `waiting | sent | skipped | failed`; `reason` (when skipped/failed) ∈
  `recent_broadcast | owner_chat | window_closed | opted_out | contact_excluded |
broadcast_cancelled | plan_feature_off | contact_deleted | in_automation`.

- **Today:** only day totals (`instagram-analytics.routes.ts:62`).
- **Frontend integration point:** `broadcasts-api.ts` → `listBroadcastRecipients`;
  schema `broadcasts/shared/broadcast-recipients.ts` (`recipientSchema`).

### B7. Retry a failed payment

- **Request:** `POST /api/v1/billing/subscriptions/:subscription_id/retry-payment` (no body).
- **Response `200`:**

  ```json
  { "status": "paid", "invoice_id": "in_…", "next_action_url": null }
  ```

  `status` ∈ `paid | failed | requires_action`; `next_action_url` set for `requires_action` (3-D
  Secure). On `failed`, include `"failure_message"`.

- **Functionality:** charge the open past-due invoice with the default payment method.
- **Frontend integration point:**
  `src/shared/components/SettingsModal/account/billing/retry-payment-api.ts` → `retryPastDuePayment`.

### B8. Hand-over to Inbox and quiet hours (per Instagram account)

- **Request:** `PATCH /api/v1/app/social/instagram/accounts/:channel_account_id/settings`

  ```json
  { "is_hand_over_enabled": true, "is_quiet_hours_enabled": false }
  ```

- **Response:** the existing settings object including both fields.
- **Functionality:** hand-over: when a person replies in an automated chat, stop the automation and
  mark the conversation for the Inbox (default **true**). Quiet hours: no opening messages 22:00–08:00
  in the workspace time zone (default **false**).
- **Today:** body `instagram-account-settings.dto.ts:50–66` has neither.
- **Frontend integration point:**
  `src/shared/components/SettingsModal/organization/connected-accounts/ConnectedAccountDetail.tsx`
  (`RepliesSection`).

## P2

### B9. Counts on automation rows

- **Response change:** each row of `GET /api/v1/app/automations` gains

  ```json
  { "followers_count": 12, "messages_count": 340 }
  ```

  (followers gained via the automation's follow gate; DMs it sent).

- **Frontend integration point:** automations list row (shows "—" today).

### B10. Media library for builder pickers

- **Request:** `GET /api/v1/app/social/instagram/accounts/:channel_account_id/media?type=post|reel|story&cursor=&limit=24`
- **Response `200`:**

  ```json
  {
    "data": [
      {
        "id": "17890…",
        "type": "post",
        "thumbnail_url": "https://…",
        "caption": "New drop is live",
        "permalink": "https://instagram.com/p/…",
        "posted_at": "2026-12-10T18:00:00Z"
      }
    ],
    "next_cursor": null
  }
  ```

- **Frontend integration point:** automation builder trigger step (post/story picker).

### B11. Mark a conversation unread

- **Request:** `POST /api/v1/app/social/instagram/conversations/:conversation_id/unread` (no body),
  or `PATCH …/:conversation_id` with `{ "is_unread": true }`.
- **Response:** the conversation with `"is_unread": true`; the counts route reflects it.
- **Frontend integration point:** Inbox row swipe and thread menu (hidden today).

### B12. Account filter on conversation counts

- **Request:** `GET /api/v1/app/social/instagram/conversations/counts?channel_account_id=<id>`
  (optional param; omitted = whole workspace, as today).
- **Frontend integration point:** shell Inbox nav badge.

### B13. Revoke all trusted devices

- **Request:** `DELETE /api/v1/auth/me/trusted-devices` → `204`.
- **Frontend integration point:** Settings › Security › Trusted devices "Revoke all".

### B14. Workspace slug in the invitation preview

- **Response change:** `POST /api/v1/tenancy/membership-invitations/:id/preview` →
  `"organization": { "name", "logo_color", "slug" }`.
- **Frontend integration point:** `src/pages/invite/` ("Go to workspace").

## P3

### B15. Ads access per business

- **Request (proposal):** `POST /api/v1/social/channel-connections/:provider/start` accepts
  `{ "with_page": true, "with_ads": true }` (re-consent adding `ads_read`), and
  `DELETE /api/v1/social/channel-connections/:channel_connection_id/ads` drops it.
- **Frontend integration point:** Settings › Connected accounts › "Allow ads".

### B16. Read the pending two-factor challenge

- **Request:** `GET /api/v1/auth/mfa/challenge` (challenge cookie) →

  ```json
  { "methods": ["totp", "recovery_code"], "expires_at": "2026-12-13T10:05:00Z" }
  ```

  `404` when there is none (the app then returns to `/login`).

- **Frontend integration point:** `src/shared/auth/mfa-handoff.ts`.

### B17. Restore bulk-deleted contacts

- **Request:** `POST /api/v1/app/contacts/bulk-deletions/:bulk_deletion_id/restore` within a short
  window (e.g. 10 s) after `POST /contacts/bulk-deletions`, which would return its id.
- **Frontend integration point:** Audience "Deleted N contacts" toast Undo (hidden today).

### B18. New-follower trigger

- **Change:** add `new_follower` to `AUTOMATION_TRIGGER_TYPE_GROUPS`
  (`automation/automation.constants.ts:19–38`), fed by Meta's follow event if available.
- **Frontend integration point:** new-automation sheet template "They follow you" (hidden today).

### B19. Automation suggestions (optional)

- **Request:** `GET /api/v1/app/automations/suggestions?channel_account_id=` →
  `{ "data": [{ "trigger_type": "story_reply", "reason": "unused" }] }`. Optional: the browser
  derives this today.

## New in v2 — found in the side-by-side pass (B20–B39)

Every item below already has a frontend fixture or an optional field marked `REPLACE_WITH_API`, so the screen works on mock data today. None is implemented in magnozy-be; magnozy-be was not changed.

| #   | Priority | Item                                                                                   | Screen                    |
| --- | -------- | -------------------------------------------------------------------------------------- | ------------------------- |
| B20 | P1       | Saved audience segments (CRUD) + `segment_id` filter + counts                          | Audience                  |
| B21 | P1       | Per-recipient report route                                                             | Broadcast report          |
| B22 | P1       | Broadcast counts per status                                                            | Broadcasts                |
| B23 | P1       | Send an inbox attachment (multipart)                                                   | Inbox thread              |
| B24 | P1       | Automation row summary fields                                                          | Automations list          |
| B25 | P1       | Billing: change-plan takes `billing_cycle`; change preview; remove card / make default | Settings › Billing        |
| B26 | P2       | Broadcast picture upload                                                               | Broadcast editor          |
| B27 | P2       | AI writing (builder fields, broadcast message)                                         | Builder, broadcast editor |
| B28 | P2       | Meta connect: account type, name, followers, business name, granted permissions        | Connect Instagram         |
| B29 | P2       | Contact list: unread flag and first automation                                         | Audience                  |
| B30 | P2       | Inbox `all` total on the counts route                                                  | Inbox                     |
| B31 | P2       | Connected accounts: business name, followers, automation count                         | Settings, identity menu   |
| B32 | P2       | Members: `last_active_at`                                                              | Settings › Members        |
| B33 | P2       | Invoices: plan name and billing cycle                                                  | Settings › Billing        |
| B34 | P2       | Getting-started checklist                                                              | Automations home          |
| B35 | P3       | Extra triggers per automation ("Also start from")                                      | Builder                   |
| B36 | P3       | `{name}` token substitution when sending                                               | Builder, broadcasts       |
| B37 | P3       | Contact tags with `contact_count`                                                      | Builder › Tags            |
| B38 | P3       | Passkey as a step-up factor                                                            | Settings (any step-up)    |
| B39 | P3       | Inbox thread events and reactions; engagement and custom-property contact filters      | Inbox, Audience           |

### B20. Saved audience segments

- **Routes:** `GET /api/v1/app/segments?channel_account_id=` · `POST /api/v1/app/segments` · `PATCH /api/v1/app/segments/{id}` · `DELETE /api/v1/app/segments/{id}`; contacts list accepts `segment_id`.
- **Request:** `POST {"channel_account_id":"cha_…","name":"VIP","rules":[{"field":"tag","op":"has","value":"vip"}]}` · `PATCH {"name":"VIP buyers"}`
- **Response:** `{"data":{"id":"seg_…","name":"VIP","rules":[…],"contact_count":42}}`; list → `{"data":[Segment]}`; contacts page with `meta.pagination.estimated_total`.
- **Frontend:** `audience/shared/audience-segments.ts`, `useAudienceSegments` (fixture seeded with Gave email, VIP tag, Not in a flow). Counts are one contacts call per segment today.

### B21. Per-recipient broadcast report

- **Route:** `GET /api/v1/app/broadcasts/{id}/recipients?filter=all|sent|replied|tapped|skipped|failed&cursor=`
- **Response:** `{"data":[{"id":"…","username":"nora","full_name":"Nora","outcome":"replied","reason":null,"sent_at":"2026-12-12T10:00:00Z","conversation_id":"cnv_…"}],"next_cursor":null}`
- **Frontend:** `broadcasts-api.ts listBroadcastRecipients` fixture; "Open chat" shows when `conversation_id` is set.

### B22. Broadcast counts per status

- **Route:** `GET /api/v1/app/broadcasts/counts?channel_account_id=`
- **Response:** `{"all":12,"draft":3,"scheduled":2,"sending":0,"sent":6,"cancelled":1}`
- **Frontend:** the status menu (count shown on the active status only until served, D124).

### B23. Send an inbox attachment

- **Route:** `POST /api/v1/app/social/instagram/conversations/{id}/messages` as `multipart/form-data`: `file`, `kind=media|file`.
- **Response:** `{"data":Message}` with `kind: image|video|file`, `attachments:[{"type":"image","url":"…"}]`, `send_status`.
- **Rule:** inside the 24-hour reply window only. **Frontend:** `inbox-api.ts sendAttachment` fixture.

### B24. Automation row summary

- **Route:** `GET /api/v1/app/automations` (unchanged query).
- **Response, per row:** `{"keywords":["price","menu"],"first_message":"Here's our price list…","first_button_title":"See pricing","message_count":3,"followers_gained":12}`
- **Frontend:** `automations/shared/automation-summary.fixture.ts`. (Extends B9.)

### B25. Billing changes

1. `POST /api/v1/billing/subscriptions/{id}/change-plan` accepts `{"plan_id":"pln_…","billing_cycle":"monthly|yearly"}` — the frontend already sends `billing_cycle` ("Switch billing").
2. `GET /api/v1/billing/subscriptions/{id}/change-preview?plan_id=&billing_cycle=` → `{"credit_cents":1200,"due_today_cents":3800}` (fixture `previewPlanChange` decides display only; it moves no money).
3. `DELETE /api/v1/billing/payment-methods/{id}` → 204; `POST /api/v1/billing/payment-methods/{id}/default` → 204. Until they exist the UI shows the error and keeps the confirm open — never a pretend success.
4. Stripe test keys in the test environment, to reach paid, card and cancel states.

### B26. Broadcast picture upload

- **Route:** `POST /api/v1/app/broadcasts/media` (multipart `file`) → `{"data":{"media_id":"med_…","url":"https://…"}}`. The image message is sent before the text. Frontend shows a local preview only today.

### B27. AI writing

- `POST /api/v1/app/ai/suggestions` — request `{"target":"keywords|replies|hello|follow|message|tags","trigger_type":"comment","context":{"name":"…","keywords":["price"],"hello_text":"…"}}` → `{"suggestions":["price","link","info"]}`. Frontend: `edit.api.ts suggestWithAi` (700 ms fixture).
- `POST /api/v1/app/ai/broadcast-message` — request `{"text":"…","channel_account_id":"cha_…"}` → `{"data":{"text":"…"}}`. Frontend: `writeMessageWithAi` fixture.

### B28. Meta connect details

- Callback and pick responses: each account adds `{"account_type":"business|creator|personal","name":"Nora Atelier","followers_count":12000}`; the connection adds `{"business_name":"Nora Atelier","granted_permissions":["instagram_basic","instagram_manage_comments","instagram_manage_messages","instagram_manage_insights"]}`. Optional in `connect-api.ts`; hidden until sent.

### B29. Contact list fields

- `GET /api/v1/app/contacts` rows add `is_unread` (or `unread_count`) and `first_automation: {"id":"aut_…","name":"Price reply"}`.

### B30. Inbox total

- `GET /api/v1/app/social/instagram/conversations/counts` adds `all` (total conversations), for "All 9" in the filter. (Extends B12.)

### B31. Connected-account details

- `GET /api/v1/organizations/{org}/channel-accounts` rows add `business_name`, `followers_count`, `automation_count` — settings rows and the identity menu's "Connected · N automations".

### B32. Members' last seen

- `GET /api/v1/organizations/{org}/members` rows add `last_active_at` (ISO).

### B33. Invoice description

- `GET /api/v1/billing/invoices` rows add `plan_name` and `billing_cycle`, so a row reads "Pro plan, monthly" instead of "Invoice {number}".

### B34. Getting-started checklist

- `GET /api/v1/app/onboarding/checklist` → `{"connect":true,"live":true,"inbox_replied":false,"invited":false}`. Only `inbox_replied` is unknown to the frontend today (hard-coded false).

### B35. Extra triggers

- `PATCH /api/v1/app/automations/{id}` accepts `{"extra_triggers":["story_reply","dm_keyword"]}` and echoes it. magnozy-be runs one trigger per automation today, so the chips are not saved.

### B36. `{name}` token

- Messages may contain `{name}` ("Add their name"). The sender must replace it with the contact's first name, else the handle.

### B37. Contact tags with counts

- `GET /api/v1/app/contact-tags?channel_account_id=` → `{"data":[{"name":"vip","contact_count":12}]}` — confirm `contact_count` is returned.

### B38. Passkey step-up

- `POST /api/v1/auth/step-up` accepts `{"factor":"webauthn","assertion":{…}}` → 204 and a fresh step-up window. Not mocked on purpose: a security factor must not be faked.

### B39. Inbox events and contact filters

- Thread events in the conversation feed (commented on a reel, replied publicly, tapped a button, tagged) and the ♡ reaction; contact filters on engagement and custom properties.

## New in v3 — found in fix round 2 (B40–B47)

### B40. Connect callback names

- **Route:** `POST /api/v1/app/social/channel-connections/meta/callback` (request `{"code":"…","state":"…"}`, unchanged).
- **Response additions:** success → `channel_connection.business_name` and `accounts[]` with `state: "connected_here"` for reconnected usernames; error `provider_no_accounts_shared` → `error.business_name`; error `instagram_account_connected_elsewhere` → `error.workspace_name`.
- **Frontend:** the result and error screens name the business / workspace; without these they read "Reconnected" or a generic line. (Extends B28.)

### B41. Contact conditions

- **Route:** `GET /api/v1/app/contacts?conditions=<tree>`
- **Needs:** an `automation` condition with no `automation_id` (= any automation), a `form_submitted` condition, a contact `username` filter (today only `q`), and a posts list for the Post picker: `GET /api/v1/app/social/instagram/media?channel_account_id=` → `{"data":[{"id":"…","caption":"…","thumbnail_url":"…","media_type":"REEL","posted_at":"…"}]}`.
- **Frontend:** `audience/shared/audience-filters.ts`, FilterPopover Engagement and Custom properties groups. (Extends B39.)

### B42. Tag catalog includes tags written on contacts

- **Route:** `GET /api/v1/app/contact-tags?channel_account_id=` → `{"data":[{"id":"tag_…","name":"vip","color":"blush","contact_count":12}]}`
- **Behaviour:** today the catalog lists only tags created through it, while contacts carry tags (vip, launch) set by automations. The frontend derives tags from the first 100 contacts (REPLACE_WITH_API in `audience-api.ts`) and keeps colours locally. (Extends B4, B37.)

### B43. Broadcast "Opened" stat

- **Route:** `GET /api/v1/app/broadcasts/{id}` → `stats.opened` (count). The prototype shows Opened; the build shows Replied until served.

### B44. Inbox search by message text

- **Route:** `GET /api/v1/app/social/instagram/conversations?q=` should match message text as well as the username. The frontend placeholder already says "Search name or message", as designed (D183); until this ships, typing message text finds nothing beyond username matches.

### B45. Automation name on messages

- **Route:** `GET /api/v1/app/social/instagram/conversations/{id}/messages` → each automated message carries `automation: {"id":"aut_…","name":"Price reply"}` so the caption names the flow.

### B46. Reactions are stored

- **Route:** `POST …/conversations/{id}/messages/{mid}/reactions` (`{"emoji":"love"}` / `{"action":"unreact"}`) is wired and real; the message payload should return the stored reaction so the ♡ state survives a reload (session-local today).

### B47. Last sync time and account list fields

- `GET /api/v1/app/social/channel-accounts/{id}` adds `last_synced_at` (ISO) — "Synced 2m ago" (uses `connected_at` until then, REPLACE_WITH_API).
- `GET /api/v1/app/social/channel-connections` → `channel_accounts[]` add `username`, `followers_count`, `automations_count`, and the connection adds `business_name` — the row reads "@handle · Name · 1,204 followers · 5 automations". (Extends B31.)
- Optional: `GET /api/v1/app/automations` rows carry `keywords_count`, so the list can check go-live readiness without a second request.

### B48. Refuse go-live for a keyword trigger with no keywords

- **Route:** `POST /api/v1/app/automations/{id}/go-live`
- **Today:** a comment or DM-keyword automation saved with no keywords is served as `keyword_match: "any"` and goes live as "answers anything" (`effectiveAutomationKeywordMatch`).
- **Design wants:** unless the user chose "answer anything", refuse with the readiness error the frontend already handles: `409 {"error":{"reason":"automation_not_ready","errors":[{"field":"keywords","message":"Add at least one trigger word."}]}}` (the shape `automation-errors.ts readinessProblems` already reads), and keep the stored `keyword_match` (`contains`) in the list so the screen can warn before asking. The "can't go live yet" dialog opens on that answer (decision D176).

## New in v4 — found in fix round 4 (B49–B53)

### B49. Total count on the automations list

- **Route:** `GET /api/v1/app/automations?channel_account_id={id}&per_page=…`
- **Today:** the response has no `estimated_total` (or total) in its page metadata, so "N automations" per connected account can't be shown from one request.
- **Frontend now:** reads one 100-row page and counts the rows when it is the last page; above 100 it shows "100+".
- **Design wants:** `meta.estimated_total` (integer) on the list, or `automations_count` on each item of `GET /api/v1/app/social/channel-accounts` (also asked in B47). Either one replaces the workaround.

### B50. Followers on the connect result

- **Route:** the Instagram connect callback result read by the onboarding "Done" step and `GET /api/v1/app/social/channel-accounts`.
- **Today:** no follower count is returned.
- **Design wants:** `followers_count` (integer) per connected account, shown as "12k followers" on the Done row and the account list.

### B51. Meta business name on health problems, ad accounts and connections

- **Routes:** `GET /api/v1/app/health/problems`, `GET /api/v1/app/social/channel-connections/:channel_connection_id/ad-accounts`, `GET /api/v1/app/social/channel-connections`.
- **Today:** the Meta business name is missing, so rows show a generic "Meta business".
- **Design wants:** `business_name` (string) on each; on ad accounts also `automations_count` (integer, "Not used yet" when 0).

### B52. Resend window for email codes (confirm only)

- **Route:** `POST /api/v1/auth/step-up` (email-code step-up) and the sign-in email code (`auth.routes.ts:91`).
- **Today:** a second code within 60 s returns `429 {"error":{"reason":"code_resend_too_soon"}}`, so opening "Change email" right after an email-code sign-in fails once.
- **Frontend now:** shows "We'll send a fresh code in N s" and sends it after the wait. The sign-in route already documents `retry_after_seconds` on this 429; please confirm the step-up path returns it too, so the countdown is exact.

### B53. Conversation id on broadcast report recipients (reminder of B21)

- **Route:** the broadcast report recipients list (see B21).
- **Design wants:** `conversation_id` (string|null) per recipient so the report's "Open chat" button can link to the inbox thread. Hidden until present.

## Confirmations (answers only)

- **Q1 Notification kinds.** Eight switches (stopped, error, contact, team, billing, weekly, inbox,
  broadcast). `automation_problem` covers stopped + error, so they move together. Split, or keep?
- **Q2 DMs sent this month.** `GET /billing/entitlements` `limits.direct_messages.used` — billing
  period or calendar month?
- **Q3 Contact delete Undo.** The app delays `DELETE /contacts/:id` 7 s so Undo can cancel it. OK?
- **Q4 Studio INR price.** Design ₹6,499/mo (₹5,199 yearly) vs seed ₹6,799 / ₹64,788
  (`plan.reference.seed.ts:145`). Which is right?

## Already adapted by the frontend (no work needed)

| Area             | Design                 | magnozy-be                                    |
| ---------------- | ---------------------- | --------------------------------------------- |
| Profile name     | one `name`, title ≤ 60 | `first_name` / `last_name`, `job_title` ≤ 150 |
| Theme            | `theme` enum           | `is_dark_mode_enabled`                        |
| Broadcast status | "Sent"                 | `done`, `waiting_for_chats`                   |
| Health problems  | 3 kinds                | 7 kinds                                       |

## Test environment note

The CI test env's `RATE_LIMIT_MAX` (100/min) makes the frontend E2E suite fail above one worker; a
higher value in the test environment only would help.
