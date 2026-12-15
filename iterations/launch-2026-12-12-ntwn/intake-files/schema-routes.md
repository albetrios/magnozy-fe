# Route map

Type vocabulary: `string (uuid)`, `string (email)`, `string (ISO 8601 UTC datetime)`, `number (int, ≥0)`, `enum: <name>`, `array<X> (max N)`, `X | null`. The vocabulary has no term for free text, URLs, booleans, slugs or dates without time, so these extensions are used and flagged under *Gaps*: `string (text)`, `string (https url)`, `string (slug)`, `string (date YYYY-MM-DD)`, `string (time HH:mm)`, `boolean`.

ORG = `/organization/:organizationSlug`

| Route (full path) | Screen | Kind | Parent layout | Access | Params | Notes |
| ----------------- | ------ | ---- | ------------- | ------ | ------ | ----- |
| `/login` | sign-in | page | auth shell | public (signed-out only; signed-in users are redirected to the default route) | n/a: no params | Steps `email` → `code` are client state, not URLs |
| `/login/two-factor` | two-factor | page | auth shell | public, but needs a pending sign-in challenge (otherwise redirects to `/login`) | n/a: the challenge is held in a server session cookie | Reached after the code step when `User.twoFactorEnabled` is true |
| `/auth/callback-error` | sign-in-error | page | auth shell | public | query `?reason=<enum: auth_error_reason>` (optional) | Landing page when the Google OAuth callback fails |
| `/invite/:inviteToken` | workspace-invitation | page | full-bleed | public (the page shows its signed-out state when no session) | `:inviteToken → Invitation.token` | Renders invitation_state |
| `/workspaces` | workspaces | page | full-bleed | signed-in, any role | n/a: no params | Workspace picker |
| `/onboarding` | onboarding | page | auth shell | signed-in | query `?step=<0–4>` (optional, assumed) | Steps are client state; `Workspace` is created during step 2 |
| `/loading` | app-loading | page | full-bleed | public | n/a: no params | Shown while the session and workspace bootstrap; it auto-redirects (2600 ms in the prototype) |
| `/404` and any unmatched path | page-not-found | page | full-bleed | public | n/a: no params | Rendered for unmatched routes without changing the URL |
| `/error` | something-went-wrong | page | full-bleed | public | n/a: no params | Error-boundary target |
| `ORG/forbidden` | no-access | page | app shell | signed-in member | `:organizationSlug → Workspace.slug` | Rendered when a route guard fails |
| `ORG/paused` | workspace-paused | page | full-bleed | signed-in member | `:organizationSlug → Workspace.slug` | Every ORG route redirects here while `Workspace.status = suspended` |
| `ORG` | n/a: redirect | redirect → `ORG/automations` | app shell | member | `:organizationSlug → Workspace.slug` | |
| `ORG/automations` | automations | page | app shell | member, any role (Viewer is read-only) | `:organizationSlug → Workspace.slug`; query `?account=<InstagramAccount.id>&status=<automation_filter>&health=<health_filter>&sort=<automation_sort>&q=<text>` | Default route after sign-in |
| `ORG/automations/create` | new-automation | dialog-over:`ORG/automations` | app shell | Owner, Admin, Editor | query `?place=<enum: trigger_place>` (optional) | A direct hit renders the list behind the sheet |
| `ORG/automations/:automationId/edit` | automation-builder | dialog-over:`ORG/automations` (full-screen takeover) | app shell | Owner, Admin, Editor (Viewer → `ORG/forbidden`) | `:automationId → Automation.id`; query `?step=<0–N>` (optional) | After create the URL is replaced with the new id |
| `ORG/automations/:automationId` | n/a: redirect | redirect → `ORG/automations/:automationId/edit` | app shell | member | `:automationId → Automation.id` | The prototype has no separate show page |
| `ORG/connect` | connect-instagram | page | app shell | Owner, Admin | query `?business=<MetaBusiness.id>&reconnect=<InstagramAccount.id>` (optional) | The Meta OAuth round-trip returns here |
| `ORG/inbox` | inbox | page | app shell | member, any role (Viewer cannot send) | query `?filter=<enum: inbox_filter>&q=<text>` | |
| `ORG/inbox/:conversationId` | inbox | page (same screen, conversation open) | app shell | member | `:conversationId → Conversation.id` | On mobile the thread replaces the list; on desktop it fills the right pane |
| `ORG/audience` | audience | page | app shell | member, any role | query `?q=<text>&segment=<Segment.id>` | |
| `ORG/audience/:contactId` | contact-detail | dialog-over:`ORG/audience` | app shell | member, any role (edit: Owner, Admin, Editor) | `:contactId → Contact.id` | Side drawer |
| `ORG/broadcasts` | broadcasts | page | app shell | member, any role | query `?status=<enum: broadcast_filter>` | |
| `ORG/broadcasts/create` | broadcast-editor | dialog-over:`ORG/broadcasts` (full-screen takeover) | app shell | Owner, Admin, Editor | n/a: no params | Reuses the builder frame ("Name this broadcast") |
| `ORG/broadcasts/:broadcastId/edit` | broadcast-editor | dialog-over:`ORG/broadcasts` | app shell | Owner, Admin, Editor; only for `status ∈ {draft, scheduled}` | `:broadcastId → Broadcast.id` | Sent, sending and cancelled broadcasts redirect to the report |
| `ORG/broadcasts/:broadcastId` | broadcast-report | dialog-over:`ORG/broadcasts` | app shell | member, any role | `:broadcastId → Broadcast.id` | |
| `ORG/settings` | n/a: redirect | redirect → `ORG/settings/profile` | app shell | member | | |
| `ORG/settings/profile` | settings-profile | dialog-over:`<previous route>` (settings sheet) | app shell | member | n/a: no params | When opened directly, the list (`ORG/automations`) is behind it |
| `ORG/settings/account` | settings-account | dialog-over:`<previous route>` | app shell | member | n/a: no params | |
| `ORG/settings/security` | settings-security | dialog-over:`<previous route>` | app shell | member | n/a: no params | |
| `ORG/settings/sessions` | settings-sessions | dialog-over:`<previous route>` | app shell | member | n/a: no params | |
| `ORG/settings/notifications` | settings-notifications | dialog-over:`<previous route>` | app shell | member | n/a: no params | |
| `ORG/settings/appearance` | settings-appearance | dialog-over:`<previous route>` | app shell | member | n/a: no params | |
| `ORG/settings/general` | settings-general | dialog-over:`<previous route>` | app shell | member (edit: Owner, Admin; delete: Owner) | n/a: no params | |
| `ORG/settings/members` | settings-members | dialog-over:`<previous route>` | app shell | member (invite/remove: Owner, Admin) | query `?role=<enum: member_filter>&q=<text>` | |
| `ORG/settings/roles` | settings-roles | dialog-over:`<previous route>` | app shell | member | query `?role=<enum: role>` (default `editor`) | Read-only |
| `ORG/settings/billing` | settings-billing | dialog-over:`<previous route>` | app shell | Owner, Admin (others → `ORG/forbidden`; the nav item is hidden for them) | n/a: no params | |
| `ORG/settings/api-keys` | settings-api-keys | dialog-over:`<previous route>` | app shell | Owner, Admin (assumed, not in prototype) | n/a: no params | |
| `ORG/settings/audit-log` | settings-audit-log | dialog-over:`<previous route>` | app shell | Owner, Admin; content needs `plan = studio` (others see an upsell) | n/a: no params | |
| `ORG/settings/connected-accounts` | settings-connected-accounts | dialog-over:`<previous route>` | app shell | member (connect/remove: Owner, Admin) | n/a: no params | |
| `ORG/settings/connected-accounts/:accountId` | settings-connected-accounts | dialog-over:`<previous route>` | app shell | member | `:accountId → InstagramAccount.id` | Account detail (`ch:<id>` in the prototype) |

- Default route after sign-in: `ORG/automations` for `User.defaultWorkspaceId` (else the most recently used workspace; with no workspace → `/onboarding`; with more than one workspace and no default → `/workspaces`).
- Not-found behaviour: unmatched paths render **page-not-found** in place, keeping the URL. Unknown `:organizationSlug` → page-not-found. A known slug the user is not a member of → **no-access**. An unknown `:automationId`, `:contactId`, `:broadcastId` or `:conversationId` → the parent list plus the toast "That item no longer exists" (assumed, not in prototype).
- Deep-link rules: URL-addressable dialogs are `automations/create`, `automations/:id/edit`, `audience/:contactId`, `broadcasts/create`, `broadcasts/:id`, `broadcasts/:id/edit`, and every `settings/*`. A direct hit renders the parent list route behind them; for settings the parent is `ORG/automations`. Closing a URL dialog navigates back to its parent route (history back when the previous entry is the parent, else replace). Popups that are **not** URL-addressable (client state only): the link editor, pause/delete confirmations, the filter / column / tag popovers, the billing dialogs, and the identity and You menus.

# Entities

## Entity: User

A person who signs in. Read by the shell (You menu), settings-profile, settings-account, settings-security and settings-members. Written by sign-in (first-time create), onboarding (name), settings-profile and settings-account.

| Field | Type (from the vocabulary) | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | -------------------------- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | unique | yes | |
| email | string (email) | yes | no | n/a: entered at sign-in | unique, lowercase, trimmed, ≤ 254 chars | no | Sign-in identity |
| emailConfirmedAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | null → "Confirm `{email}`" notice |
| name | string (text) | yes | no | local part of the email, title-cased | 1–60 chars, trimmed (assumed) | no | Shown as "Nora Atelier" |
| title | string (text) \| null | no | yes | null | ≤ 60 chars (assumed) | no | Profile job title |
| avatarUrl | string (https url) \| null | no | yes | null | uploaded PNG, JPEG or WebP, ≤ 2 MB | yes (after upload) | Without one: initial on a coloured tile |
| googleLinked | boolean | yes | no | false | | yes | "Sign in with Google" linked |
| twoFactorEnabled | boolean | yes | no | false | | yes | |
| theme | enum: theme | yes | no | `light` | | no | Also cached on the device |
| defaultWorkspaceId | string (uuid) \| null | no | yes | null | must be a workspace the user belongs to | no | |
| createdAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | |

Derived/display-only values (never stored): `initial` = first character of `name` in upper case; avatar tile colour = hash of the handle or name into the 5-colour palette (`fwAvatarColor`).

## Entity: Workspace

The tenant ("organization"). It holds Instagram accounts, automations, contacts, broadcasts and members. Read by every ORG screen; written by onboarding and settings-general.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| slug | string (slug) | yes | no | derived from `name` | unique, `^[a-z0-9-]{3,48}$` | yes | `:organizationSlug` |
| name | string (text) | yes | no | "`{first name}`'s Studio" suggestion during onboarding | 1–40 chars, trimmed | no | input maxLength 40 |
| colorIndex | number (int, ≥0) | yes | no | 3 | 0–4 (index into the tile palette) | no | `wsColor` |
| logoUrl | string (https url) \| null | no | yes | null | PNG, JPEG or WebP, ≤ 5 MB | yes (after upload) | |
| ownerId | string (uuid) | yes | no | creator | → User | no (changed by transfer) | |
| plan | enum: plan_id | yes | no | `free` | | yes (via billing) | |
| status | enum: workspace_status | yes | no | `active` | | yes | |
| goal | enum: onboarding_goal \| null | no | yes | null | | no | Chosen in onboarding |
| createdAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | |

Derived/display-only values (never stored): `initials` = first letters of the first two words of `name`; `memberCount` = count of Membership; "820 DMs sent this month" = count of outbound automation and broadcast messages since the 1st of the month in UTC.

## Entity: Membership

A user's role in one workspace. Read by the shell, settings-members and settings-roles; written by invitation accept and settings-members.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | unique (workspaceId, userId) | yes | |
| workspaceId | string (uuid) | yes | no | | → Workspace | no | |
| userId | string (uuid) | yes | no | | → User | no | |
| role | enum: role | yes | no | from the invitation | exactly one `owner` per workspace | no | |
| lastUsedAccountId | string (uuid) \| null | no | yes | null | → InstagramAccount | yes | `wsLastAcct`, restored on switch |
| joinedAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | |

Derived/display-only values (never stored): "(you)" marker = `userId === currentUser.id`.

## Entity: Invitation

A pending invitation to join a workspace. Read by workspace-invitation, settings-members and the identity menu; written by settings-members (create, resend, revoke) and workspace-invitation (accept or decline).

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| token | string (text) | yes | no | generated | 32+ url-safe chars, single use | yes | `:inviteToken` |
| workspaceId | string (uuid) | yes | no | | → Workspace | no | |
| email | string (email) | yes | no | | unique per workspace while pending | no | |
| role | enum: role | yes | no | `editor` | `admin` \| `editor` \| `viewer` (never `owner`) | no | |
| invitedById | string (uuid) | yes | no | current user | → User | yes | "@jane_doe invited you…" |
| status | enum: invitation_status | yes | no | `pending` | | yes | |
| sentAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | "sent 2d ago" |
| expiresAt | string (ISO 8601 UTC datetime) | yes | no | sentAt + 7 days (assumed) | | yes | |

Derived/display-only values (never stored): the invitation_state shown on workspace-invitation = f(status, expiresAt < now → `expired`, signed-in email ≠ `email` → `wrong`, no session → `signedout`).

## Entity: MetaBusiness

A Meta business login. One Meta login covers one business; the access token belongs to it and its Instagram and ad accounts sit under it. Read by connect-instagram, settings-connected-accounts and the identity menu; written by connect-instagram.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| workspaceId | string (uuid) | yes | no | | → Workspace | no | |
| metaBusinessId | string (text) | yes | no | | Meta's id, unique per workspace | yes | |
| name | string (text) | yes | no | from Meta | ≤ 100 chars | yes | "Nora Atelier", "Side Project" |
| connectedById | string (uuid) | yes | no | | → User | yes | "Connected by Nora · 2 Dec" |
| connectedAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | |
| tokenStatus | enum: token_status | yes | no | `ok` | | yes | `bizExpired` |
| tokenExpiresAt | string (ISO 8601 UTC datetime) \| null | no | yes | from Meta | | yes | |
| adsAccess | boolean | yes | no | false | | yes | Needed for ad triggers ("Allow ads access…") |
| insightsAccess | boolean | yes | no | true | | yes | `metaInsights` |

Derived/display-only values (never stored): "Connected by `{name}` · `{D MMM}`" = connectedBy.name + connectedAt formatted `D MMM` (en, viewer's timezone).

## Entity: InstagramAccount

A connected Instagram professional account. Read by every ORG screen (the account scope); written by connect-instagram and settings-connected-accounts.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| workspaceId | string (uuid) | yes | no | | → Workspace | no | |
| businessId | string (uuid) | yes | no | | → MetaBusiness | no | |
| igUserId | string (text) | yes | no | | unique across magnozy (one workspace per IG account) | yes | |
| handle | string (text) | yes | no | from Meta | `^@[a-z0-9._]{1,30}$` | yes | "@nora.atelier" |
| displayName | string (text) | yes | no | from Meta | ≤ 64 chars | yes | |
| followers | number (int, ≥0) | yes | no | 0 | | yes (synced) | |
| status | enum: account_status | yes | no | `connected` | | yes | |
| colorIndex | number (int, ≥0) | yes | no | hash of handle mod 5 | 0–4 | yes | Avatar gradient |
| connectedAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | |

Derived/display-only values (never stored): `initials` = first letters of the display-name words (max 2); "`N` automations" = count of Automation for the account; "`N` live · `runs` runs" header stat = count with status `live` and the sum of `runs`, compact-formatted (`1.3k`, `4.9k`; < 1000 shown as is).

## Entity: AdAccount

A Meta ad account shared under the ads permission. Read by the builder (ad triggers) and settings-connected-accounts.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| businessId | string (uuid) | yes | no | | → MetaBusiness | yes | |
| name | string (text) | yes | no | from Meta | ≤ 100 chars | yes | "Nora Atelier Ads" |
| active | boolean | yes | no | from Meta | | yes | |

Derived/display-only values (never stored): n/a, as there are no computed fields.

## Entity: Media (post / reel / ad / collab)

Read-only Instagram content an automation can listen to. Read by the builder's post, ad and collab pickers and by the automations cards.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| accountId | string (uuid) | yes | no | | → InstagramAccount | yes | |
| igMediaId | string (text) | yes | no | | | yes | |
| kind | enum: media_kind | yes | no | | | yes | |
| caption | string (text) \| null | no | yes | null | ≤ 2200 chars | yes | |
| thumbnailUrl | string (https url) \| null | no | yes | null | | yes | |
| isAd | boolean | yes | no | false | | yes | |
| adAccountId | string (uuid) \| null | no | yes | null | → AdAccount | yes | Ads only |
| adName | string (text) \| null | no | yes | null | ≤ 100 chars | yes | "Spring drop" |
| collaborators | array<string (text)> (max 5) | yes | no | [] | handles without "@" | yes | Collab posts |
| ownedByAccount | boolean | yes | no | true | | yes | false → comments can't be automated (Meta rule) |
| deletedAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | Set → AutomationProblem `post` |
| publishedAt | string (ISO 8601 UTC datetime) | yes | no | | | yes | |

Derived/display-only values (never stored): n/a, as there are no computed fields.

## Entity: Automation

A trigger-to-reply automation for one Instagram account. Read by automations and automation-builder; written by automation-builder, plus the automations ⋯ menu (pause, go live, delete).

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| workspaceId | string (uuid) | yes | no | | → Workspace | yes | |
| accountId | string (uuid) | yes | no | current account | → InstagramAccount | no | |
| name | string (text) | yes | no | from template or trigger label (for example "Instant DM from @mentions") | 1–80 chars, trimmed (assumed) | no | |
| triggerType | enum: trigger_type | yes | no | | | no | `type` |
| triggerSub | enum: trigger_sub | yes | no | `""` (base) | must be valid for triggerType (see Enums) | no | `sub` |
| keywords | array<string (text)> (max 50) | yes | no | [] | each 1–60 chars, de-duplicated case-insensitively, stored lowercase except for `starters` (case kept). Starters: max 4. | no | Empty = any message (only for `any: true` subs) |
| keywordMode | enum: keyword_mode | yes | no | `contains` (`exact` for starters) | | no | |
| scope | enum: post_scope \| null | no | yes | `ANY` for comment and story triggers | null for DM, tag and follow triggers | no | |
| mediaId | string (uuid) \| null | no | yes | null | → Media; required when scope = `SINGLE` or `FROM_ONWARDS` | no | `postId` |
| mentionSources | array<enum: mention_source> (max 2) | no | no | [`caption`, `comment`] | ≥ 1 when sub = `atmention` | no | `menSrc` |
| refName | string (text) \| null | no | yes | null | `^[a-z0-9-]{1,30}$`; required for `ref` | no | "name-it" link name → `https://magnozy.app/l/<refName>` |
| tagId | string (uuid) \| null | no | yes | null | → Tag; required for `tagadd`/`tagremove` | no | |
| tags | array<string (uuid)> (max 20) | yes | no | [] | → Tag; added to the contact on run | no | |
| status | enum: automation_status | yes | no | `draft` | | no | |
| opening | OpeningMessage \| null | no | yes | default text + button (see below) | | no | "Say hello" step |
| followGate | FollowGate \| null | no | yes | enabled with default copy | | no | `askFollow` |
| publicReply | PublicReplyConfig \| null | no | yes | null (off) | comment triggers only | no | |
| messages | array<DmMessage> (max 6) | yes | no | 1 text message | message 1 + follow-ups | no | `dmText/dmLinks/dmExtra/dmSeq` |
| captureEmail | CaptureConfig \| null | no | yes | null | Creator / Studio plan | no | |
| capturePhone | CaptureConfig \| null | no | yes | null | Creator / Studio plan | no | |
| schedule | Schedule \| null | no | yes | null | | no | `sched` |
| runs | number (int, ≥0) | yes | no | 0 | | yes | |
| followersGained | number (int, ≥0) \| null | no | yes | null | | yes | "+38 followers" |
| lastTriggeredAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | Sort "Last triggered" |
| createdAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | Sort "Newest" |
| updatedAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | "Updated 10m ago" |
| wentLiveAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | The first go-live per workspace triggers confetti |

Embedded value objects (stored inside Automation as JSON):

- **OpeningMessage** — `variants: array<string (text)> (max 10)`, each 1–640 chars (required, it has a button; default OPENING_TEXT); `buttonKind: enum: opening_button_kind` (default `next`); `buttonLabel: string (text)`, 1–20 chars, default "Send me the link"; `buttonUrl: string (https url) | null`, required when buttonKind = `link`; `extraButtons: array<{label 1–20 chars}> (max 2)`; `wait: enum: opening_wait`, default `now`; `nudge: boolean`, default false.
- **FollowGate** — `variants: array<string (text)> (max 10)`, each 1–640 chars, default FOLLOW_TEXT; `visitLabel: string (text)`, 1–20 chars, default "Visit profile"; `followLabel: string (text)`, 1–20 chars, default "I'm following".
- **PublicReplyConfig** — `replies: array<string (text)> (max 10)`, each 1–300 chars, default 3 random picks from the reply pool (for example "Check your DMs ✨"); `hideSpam: boolean`, default false (assumed).
- **DmMessage** — `id: string (uuid)`; `kind: enum: message_kind`; `wait: enum: message_wait` (message 1 uses `m1Wait`); `text: string (text) | null`, ≤ 1000 chars, or ≤ 640 when it has buttons, with up to 10 alternative wordings (`dmExtra`); `buttons: array<LinkButton> (max 3)`; `imageUrl` (PNG or JPEG ≤ 8 MB); `cards: array<{imageUrl, title 1–80, subtitle ≤ 80, buttonLabel 1–20, url https}> (max 10)`; `quickReplies: array<string (text) 1–20> (max 13)`; `fileUrl` (PDF ≤ 25 MB); `audioUrl` (AAC, M4A, WAV or MP4 ≤ 25 MB); `mediaId → Media` (kind `post`). Voice, file and post messages carry no text or buttons.
- **LinkButton** — `title: string (text)`, 1–20 chars (required); `url: string (https url)`, must match `^https://\S+$` ("Links must start with https://").
- **CaptureConfig** — `variants: array<string (text)> (max 10)`, each 1–640 chars; the answer is saved to Contact.email or Contact.phone.
- **Schedule** ("Only between dates") — `by: enum: schedule_by`, default `reply`; `from: string (ISO 8601 UTC datetime)`; `to: string (ISO 8601 UTC datetime)`, must be > `from`; shown in the viewer's local time.

Derived/display-only values (never stored): `health` = the worst `severity` among open AutomationProblem rows (none → `healthy`); `tappedPct` = round(100 × unique link taps ÷ runs) shown as "51%", "—" when runs = 0; "Updated `{ago}`" = fwAgo(now − updatedAt) → "Just now" (< 1 min), "`N`m ago" (< 60), "`N`h ago" (< 1440), "`N`d ago"; the card trigger summary `“kw1” or “kw2”` = keywords joined with " or "; `place` = fwPlaceOf(triggerType, triggerSub).

## Entity: AutomationProblem

A health issue raised on an automation or an account. Read by automations (the "need you" panel, card chips, health filter), automation-builder and the identity menu; resolved by fix actions.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| automationId | string (uuid) \| null | no | yes | null | → Automation | yes | |
| accountId | string (uuid) \| null | no | yes | null | → InstagramAccount (kind `reconnect`) | yes | |
| severity | enum: health_severity | yes | no | | `degraded` \| `stopped` | yes | |
| kind | enum: problem_kind | yes | no | | | yes | |
| text | string (text) | yes | no | | ≤ 120 chars | yes | "Messages failing: 12 in the last 24 h" |
| detail | string (text) | yes | no | | ≤ 240 chars | yes | |
| failedCount | number (int, ≥0) \| null | no | yes | null | kind `failing` only | yes | |
| openedAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | |
| resolvedAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | |

Derived/display-only values (never stored): the fix button label comes from `kind` (`failing` → "Retry failed", `post` → "Choose another post", `reconnect` → "Reconnect"); the panel title "`N` automations need you" = count of open problems.

## Entity: Contact

A person who interacted with an account. Read by audience, contact-detail, inbox, broadcast-editor and broadcast-report; written by automations (capture, tags) and by contact-detail / audience edits.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | unique (accountId, igScopedUserId) | yes | |
| accountId | string (uuid) | yes | no | | → InstagramAccount | yes | |
| igScopedUserId | string (text) | yes | no | | | yes | |
| username | string (text) | yes | no | from Instagram | `^@[a-z0-9._]{1,30}$` | yes | |
| displayName | string (text) \| null | no | yes | null | ≤ 64 chars | yes | Fallback = fwNameOf(username) |
| followers | number (int, ≥0) \| null | no | yes | null | | yes | |
| email | string (email) \| null | no | yes | null | | no (captured or edited) | |
| phone | string (text) \| null | no | yes | null | E.164-ish, 7–20 chars, `^\+?[0-9 ()-]{7,20}$` (assumed) | no | |
| tagIds | array<string (uuid)> (max 50) | yes | no | [] | → Tag | no | |
| properties | array<ContactPropertyValue> (max 50) | yes | no | [] | | no | |
| note | string (text) \| null | no | yes | null | ≤ 2000 chars (assumed) | no | |
| lastAutomationId | string (uuid) \| null | no | yes | null | → Automation | yes | "flow" |
| activeAutomationId | string (uuid) \| null | no | yes | null | → Automation | yes | "inFlow": currently part-way through |
| lastActiveAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | `mins` |
| lastInboundAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | For the 24 h reply window |
| createdAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | |

Derived/display-only values (never stored): "Last active `{ago}`" = fwAgo(now − lastActiveAt); `inAutomation` (yes/no rule) = activeAutomationId ≠ null; `canMessage` = now − lastInboundAt < 24 h; `unread` (red dot) = the linked Conversation has unread = true.

## Entity: Tag

A coloured label on contacts. Read by audience, contact-detail, builder and broadcast-editor; written by the audience tag manager and the builder (create on the fly).

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| workspaceId | string (uuid) | yes | no | | → Workspace | yes | |
| name | string (text) | yes | no | | 1–30 chars, `^[a-z0-9-]+$` after lowercasing, unique per workspace | no | "lead", "story-fan" |
| colorIndex | number (int, ≥0) | yes | no | hash(name) mod 5 | 0–4 | no | Pairs: lilac/#2E1F73, mint/#0B4A2E, butter/#5C4300, blush/#7A1639, sky/#1B3F8C |
| icon | string (text) \| null | no | yes | null | Lucide name | no | Seed tags: target, crown, tag, play, heart, camera |

Derived/display-only values (never stored): `contactCount` = count of contacts that have the tag.

## Entity: ContactProperty

A workspace-defined custom field. Read and written by audience (property manager); values are shown in contact-detail.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| workspaceId | string (uuid) | yes | no | | → Workspace | yes | |
| name | string (text) | yes | no | | 1–40 chars, unique per workspace | no | "Plan interest" |
| type | enum: property_type | yes | no | `list` | | no | |
| options | array<string (text)> (max 20) | no | no | [] | each 1–30 chars; required ≥ 1 when type = `list` | no | |

Derived/display-only values (never stored): n/a, as there are no computed fields.

**ContactPropertyValue** (embedded in Contact): `propertyId: string (uuid)` → ContactProperty; `value: string (text) | null` (an option for `list`, a number as text for `number`, int ≥ 0).

## Entity: Segment (saved audience view)

Saved filter rules. Read by audience and broadcast-editor; written by audience. The prototype shows rules, not saved segments; persistence is assumed.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| workspaceId | string (uuid) | yes | no | | → Workspace | yes | |
| name | string (text) | yes | no | | 1–40 chars | no | |
| rules | array<AudienceRule> (max 10) | yes | no | [] | all rules joined with AND | no | |

**AudienceRule** — `field: enum: audience_field`; `op: enum: rule_op`; `tagIds: array<string (uuid)> (max 20)` for `p_tags`; `value: string (text) | null` (`yes`/`no` for `p_flow`).

Derived/display-only values (never stored): the match count = contacts matching every rule.

## Entity: Conversation

A thread with one contact on one account. Read and written by inbox.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | unique (accountId, contactId) | yes | |
| accountId | string (uuid) | yes | no | | → InstagramAccount | yes | |
| contactId | string (uuid) | yes | no | | → Contact | yes | `cid` |
| assigneeId | string (uuid) \| null | no | yes | null | → User; null = unassigned (the automation is handling it) | no | |
| unread | boolean | yes | no | true on new inbound | | yes (set false on open) | |
| lastMessageAt | string (ISO 8601 UTC datetime) | yes | no | | | yes | Default sort: newest first |
| windowClosesAt | string (ISO 8601 UTC datetime) \| null | no | yes | last inbound + 24 h (7 days when it came from an ad) | | yes | |

Derived/display-only values (never stored): `closed` (composer disabled) = now ≥ windowClosesAt; preview line = the last message text via fwMsgText; filter counts for All / Unassigned / Mine / Unread.

## Entity: Message

One item in a conversation timeline. Read by inbox; written by inbox (send) and by the automation engine.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| conversationId | string (uuid) | yes | no | | → Conversation | yes | |
| direction | enum: message_direction | yes | no | | | yes | |
| kind | enum: timeline_kind | yes | no | `text` | | yes | |
| text | string (text) \| null | no | yes | null | ≤ 1000 chars (composer maxLength 1000) | no for `out` | |
| sub | string (text) \| null | no | yes | null | ≤ 200 chars | yes | Context line, for example "Reel: A quiet morning in the studio" |
| attachmentUrl | string (https url) \| null | no | yes | null | image, file or audio | no | |
| automationId | string (uuid) \| null | no | yes | null | → Automation (`auto`) | yes | |
| broadcastId | string (uuid) \| null | no | yes | null | → Broadcast (`bc`) | yes | |
| sentById | string (uuid) \| null | no | yes | null | → User (`out`) | yes | |
| createdAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | |

Derived/display-only values (never stored): the bubble time label = fwAgo; day separators by local date (assumed).

## Entity: Broadcast

A one-off message to a segment. Read by broadcasts and broadcast-report; written by broadcast-editor and broadcasts (cancel, duplicate).

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| accountId | string (uuid) | yes | no | current account | → InstagramAccount | no | |
| name | string (text) | yes | no | | 1–80 chars (assumed), placeholder "Name this broadcast" | no | |
| status | enum: broadcast_status | yes | no | `draft` | | yes (transitions) | |
| audience | enum: broadcast_audience | yes | no | `all` | | no | `aud` |
| tagIds | array<string (uuid)> (max 20) | yes | no | [] | required ≥ 1 when audience = `tags` | no | |
| messages | array<DmMessage> (max 3) | yes | no | 1 text message | "A broadcast holds up to 3 messages" | no | |
| timing | enum: broadcast_timing | yes | no | `now` | | no | |
| scheduledDate | string (date YYYY-MM-DD) \| null | no | yes | null | required when timing = `schedule`; ≥ today | no | |
| scheduledTime | string (time HH:mm) \| null | no | yes | null | required when timing = `schedule` | no | |
| openDays | number (int, ≥0) \| null | no | yes | 3 | 1–7 when timing = `open` (assumed range) | no | `days` |
| size | number (int, ≥0) | yes | no | 0 | | yes | Recipients counted at send |
| sentCount | number (int, ≥0) | yes | no | 0 | | yes | |
| sentAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | |
| cancelledAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | "Cancelled 20 Nov" |
| createdAt / updatedAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | |

Derived/display-only values (never stored): opened = count of recipients with `openedAt`; tapped = count with `tappedAt`; replied = count with `repliedAt`; progress "`sent` of `size`"; the schedule label = fwDateLabel → "12 Dec 2026, 10:00".

## Entity: BroadcastRecipient

Delivery row per contact. Read by broadcast-report.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | unique (broadcastId, contactId) | yes | |
| broadcastId | string (uuid) | yes | no | | → Broadcast | yes | |
| contactId | string (uuid) | yes | no | | → Contact | yes | |
| status | enum: recipient_status | yes | no | `queued` | | yes | |
| reason | string (text) \| null | no | yes | null | ≤ 120 chars; for skipped or failed | yes | "outside the reply window", "Instagram refused the message" |
| sentAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | |
| openedAt / tappedAt / repliedAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | |

Derived/display-only values (never stored): n/a, as there are no computed fields.

## Entity: Subscription

The workspace plan and billing state. Read by settings-billing, the identity-menu plan card and the notices; written by settings-billing.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| workspaceId | string (uuid) | yes | no | | PK, → Workspace | yes | |
| plan | enum: plan_id | yes | no | `free` | | no (input to change) | |
| cycle | enum: billing_cycle | yes | no | `monthly` | | no | |
| currency | enum: currency | yes | no | `USD` | | no (assumed chosen by locale) | |
| state | enum: billing_state | yes | no | `ok` | | yes | |
| graceEndsAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | "Automations run until 27 Nov" |
| currentPeriodEnd | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | |
| cancelAtPeriodEnd | boolean | yes | no | false | | no | |
| defaultCardId | string (uuid) \| null | no | yes | null | → PaymentCard | no | |

Derived/display-only values (never stored): the price shown = Plan price by cycle and currency; yearly total = monthly-equivalent × 12.

**Plan** (static catalogue, not stored per workspace): `free` $0/₹0; `creator` $29 monthly or $23/mo billed yearly, ₹2,499 or ₹1,999; `studio` $79 or $63, ₹6,499 or ₹5,199. Money is held in **minor units** (cents / paise) as number (int, ≥0); for example 2900 = $29.00.

## Entity: PaymentCard

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| workspaceId | string (uuid) | yes | no | | → Workspace | yes | |
| brand | enum: card_brand | yes | no | | | yes (from the processor) | |
| last4 | string (text) | yes | no | | `^[0-9]{4}$` | yes | |
| expMonth / expYear | number (int, ≥0) | yes | no | | 1–12 / ≥ the current year | yes | Shown as "08/28" |

Derived/display-only values (never stored): "Expired" badge = exp < the current month. Card details are collected by the payment processor, never by magnozy (PCI).

## Entity: Invoice

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| workspaceId | string (uuid) | yes | no | | → Workspace | yes | |
| issuedAt | string (ISO 8601 UTC datetime) | yes | no | | | yes | Shown "20 Nov 2026" |
| description | string (text) | yes | no | | ≤ 120 chars | yes | "Creator plan, monthly" |
| totalMinor | number (int, ≥0) | yes | no | | minor units | yes | Shown "$29.00" |
| currency | enum: currency | yes | no | | | yes | |
| pdfUrl | string (https url) | yes | no | | | yes | |

Derived/display-only values (never stored): n/a, as there are no computed fields.

## Entity: ApiKey

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| workspaceId | string (uuid) | yes | no | | → Workspace | yes | |
| name | string (text) | yes | no | | 1–40 chars ("Name it after the tool that will use it.", "Give it a name first") | no | |
| prefix | string (text) | yes | no | | `ak_` + 5 chars | yes | Shown "ak_8f2a1" |
| secret | string (text) | yes | no | | shown **once** at creation, then stored hashed | yes | |
| expiresAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | input enum: key_expiry | yes (from choice) | null = "never expires" |
| createdAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | "3 Nov 2026" |

Derived/display-only values (never stored): n/a, as there are no computed fields.

## Entity: Passkey

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| userId | string (uuid) | yes | no | | → User | yes | |
| name | string (text) | yes | no | device label | 1–60 chars | no | "MacBook Pro, Touch ID" |
| createdAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | |

Derived/display-only values (never stored): n/a, as there are no computed fields.

## Entity: Session

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| userId | string (uuid) | yes | no | | → User | yes | |
| device | string (text) | yes | no | from the user agent | ≤ 60 chars | yes | "MacBook Pro" |
| app | string (text) | yes | no | from the user agent | ≤ 40 chars | yes | "Chrome" |
| deviceType | enum: device_type | yes | no | | | yes | Icon monitor / mobile |
| lastSeenAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | "now", "2h ago" |

Derived/display-only values (never stored): `current` = the id matches the request's session.

## Entity: TrustedDevice

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| userId | string (uuid) | yes | no | | → User | yes | |
| label | string (text) | yes | no | "`{device}` · `{app}`" | ≤ 80 chars | yes | |
| deviceType | enum: device_type | yes | no | | | yes | |
| trustedUntil | string (ISO 8601 UTC datetime) | yes | no | now + 30 days (assumed) | | yes | "until 12 Dec 2026" |

Derived/display-only values (never stored): n/a, as there are no computed fields.

## Entity: RecoveryCode

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | 10 per set | yes | |
| userId | string (uuid) | yes | no | | → User | yes | |
| codeHash | string (text) | yes | no | | plaintext format `XXXX-XXXX-XXXX` from `ABCDEFGHJKMNPQRSTUVWXYZ23456789` | yes | Plaintext shown once |
| usedAt | string (ISO 8601 UTC datetime) \| null | no | yes | null | | yes | |

Derived/display-only values (never stored): remaining = count with usedAt = null.

## Entity: NotificationPreferences

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| userId | string (uuid) | yes | no | | PK, → User | yes | |
| stopped | boolean | yes | no | true | | no | An automation stopped |
| error | boolean | yes | no | true | | no | Errors / failing messages |
| contact | boolean | yes | no | false | | no | New contact captured |
| team | boolean | yes | no | true | | no | Team changes |
| billing | boolean | yes | no | true | | no | |
| weekly | boolean | yes | no | true | | no | Weekly summary |
| inbox | boolean | yes | no | false | | no | New inbox message |
| broadcast | boolean | yes | no | true | | no | Broadcast finished |

Derived/display-only values (never stored): "`N` on" in the settings nav = count of true values.

## Entity: AuditEvent

Studio plan only. Read by settings-audit-log.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| workspaceId | string (uuid) | yes | no | | → Workspace | yes | |
| actorId | string (uuid) \| null | no | yes | null | → User; null = system | yes | |
| action | enum: audit_action | yes | no | | | yes | |
| targetType | string (text) | yes | no | | entity name | yes | |
| targetId | string (uuid) \| null | no | yes | null | | yes | |
| summary | string (text) | yes | no | | ≤ 200 chars | yes | |
| createdAt | string (ISO 8601 UTC datetime) | yes | no | now | | yes | |

Derived/display-only values (never stored): n/a, as there are no computed fields.

## Entity: SignInChallenge

The emailed-code login and the 2FA challenge. Read and written by sign-in and two-factor.

| Field | Type | Required | Nullable | Default | Constraints | Server-set? | Notes |
| ----- | ---- | -------- | -------- | ------- | ----------- | ----------- | ----- |
| id | string (uuid) | yes | no | generated | | yes | |
| email | string (email) | yes | no | | | no | |
| codeHash | string (text) | yes | no | | 6 digits `^[0-9]{6}$` | yes | |
| attempts | number (int, ≥0) | yes | no | 0 | 2FA lockout at 3 | yes | |
| resendAvailableAt | string (ISO 8601 UTC datetime) | yes | no | now + 30 s (assumed; the prototype counts down `resendIn`) | | yes | |
| expiresAt | string (ISO 8601 UTC datetime) | yes | no | now + 10 min (assumed) | | yes | |
| stage | enum: challenge_stage | yes | no | `email_code` | | yes | |

Derived/display-only values (never stored): n/a, as there are no computed fields.

# Relationships

| From | To | Cardinality | Via field | On delete | Notes |
| ---- | -- | ----------- | --------- | --------- | ----- |
| Workspace | Membership | 1:N | Membership.workspaceId | cascade | |
| User | Membership | 1:N | Membership.userId | cascade (blocked when the user is the sole Owner: restrict) | |
| Workspace | User (members) | M:N | Membership | n/a: join table | |
| Workspace | Invitation | 1:N | Invitation.workspaceId | cascade | |
| User | Invitation (sent) | 1:N | Invitation.invitedById | null (keep the invitation) | |
| Workspace | MetaBusiness | 1:N | MetaBusiness.workspaceId | cascade | |
| MetaBusiness | InstagramAccount | 1:N | InstagramAccount.businessId | restrict (remove the accounts first) | |
| MetaBusiness | AdAccount | 1:N | AdAccount.businessId | cascade | |
| InstagramAccount | Media | 1:N | Media.accountId | cascade | |
| InstagramAccount | Automation | 1:N | Automation.accountId | cascade (after confirm) | |
| Media | Automation | 1:N | Automation.mediaId | null + raises AutomationProblem `post` (status stays, health = stopped) | |
| Automation | AutomationProblem | 1:N | AutomationProblem.automationId | cascade | |
| InstagramAccount | AutomationProblem | 1:N | AutomationProblem.accountId | cascade | |
| InstagramAccount | Contact | 1:N | Contact.accountId | cascade | |
| Contact | Tag | M:N | Contact.tagIds | removing a tag removes it from contacts; deleting a contact leaves the tag | |
| Automation | Tag | M:N | Automation.tags / Automation.tagId | null (drops it from the array; a tag-trigger automation goes to draft) | |
| Workspace | ContactProperty | 1:N | ContactProperty.workspaceId | cascade (values removed from contacts) | |
| Contact | Automation (last / active) | N:1 | Contact.lastAutomationId / activeAutomationId | null | |
| InstagramAccount | Conversation | 1:N | Conversation.accountId | cascade | |
| Contact | Conversation | 1:1 per account | Conversation.contactId | cascade | |
| Conversation | Message | 1:N | Message.conversationId | cascade | |
| User | Conversation (assignee) | 1:N | Conversation.assigneeId | null (back to unassigned) | |
| InstagramAccount | Broadcast | 1:N | Broadcast.accountId | cascade | |
| Broadcast | BroadcastRecipient | 1:N | BroadcastRecipient.broadcastId | cascade | |
| Contact | BroadcastRecipient | 1:N | BroadcastRecipient.contactId | null (the report keeps "Deleted contact") | |
| Workspace | Subscription | 1:1 | Subscription.workspaceId | cascade | |
| Workspace | PaymentCard | 1:N | PaymentCard.workspaceId | cascade; the default card is restricted while a paid plan is active | |
| Workspace | Invoice | 1:N | Invoice.workspaceId | restrict (kept for accounting; the workspace is soft-deleted) | |
| Workspace | ApiKey | 1:N | ApiKey.workspaceId | cascade | |
| Workspace | AuditEvent | 1:N | AuditEvent.workspaceId | cascade | |
| User | Passkey / Session / TrustedDevice / RecoveryCode | 1:N | `*.userId` | cascade | |
| User | NotificationPreferences | 1:1 | NotificationPreferences.userId | cascade | |

# Enums

## Enum: role

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| owner | Owner | Created the workspace; full access including "Delete the workspace". Exactly one per workspace. |
| admin | Admin | Everything except deleting the workspace: connect accounts, invite or remove members, billing. |
| editor | Editor | Build, edit, go live and pause automations; manage audience and tags. No export, billing or members. |
| viewer | Viewer | "read-only": sees automations, stats, audience and tags only. |

## Enum: permission (role matrix shown in settings-roles; O = owner, A = admin, E = editor, V = viewer)

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| automations.view | See automations and their stats | O A E V |
| automations.edit | Build and edit automations | O A E |
| automations.publish | Go live and pause automations | O A E |
| audience.view | See the audience and tags | O A E V |
| audience.manage | Manage the audience and tags | O A E |
| audience.export | Export the audience | O A |
| accounts.connect | Connect Instagram accounts | O A |
| members.manage | Invite and remove members | O A |
| billing.manage | Change plan and billing | O A |
| workspace.delete | Delete the workspace | O |

## Enum: member_filter

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| all | All | Default |
| owner / admin / editor / viewer | Owner / Admin / Editor / Viewer | Filter by role |

## Enum: plan_id

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| free | Free | "Everything you need to start." Unlimited DMs and automations, team members and roles, opening message |
| creator | Creator | "Collect contact details and sound like you." Collect emails and phones, reply like a person |
| studio | Studio | "For teams that want fast help and a record of every change." Priority support, audit log |

## Enum: billing_cycle

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| monthly | monthly | Billed each month |
| yearly | yearly | Billed yearly at the lower monthly-equivalent price |

## Enum: billing_state

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| ok | `{Plan}` plan | Paid up, or on Free |
| grace | Your last payment didn't go through | Payment failed; automations keep running until graceEndsAt |
| lapsed | Your `{Plan}` plan has lapsed | Past grace; automations are paused until the card is updated or the plan moves to Free (Free never locks) |

## Enum: currency

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| USD | $ | Default |
| INR | ₹ | Indian pricing |

## Enum: card_brand

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| visa | Visa | |
| mastercard | Mastercard | |
| amex | American Express | Assumed, not in prototype |
| other | Card | Fallback |

## Enum: workspace_status

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| setup | This workspace is still being set up | No account connected yet ("Automations start replying once an admin connects an account.") |
| active | n/a: no label | Normal |
| suspended | This workspace is paused | An admin or a billing issue put it on hold → `ORG/paused` |

## Enum: invitation_status

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| pending | You're invited | Sent, not yet answered |
| accepted | Accepted | Joined |
| declined | Invitation declined | Invitee declined |
| revoked | Revoked | An admin withdrew it |
| expired | Expired | Past expiresAt (derived on read) |

## Enum: invitation_state (UI state on workspace-invitation)

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| loading | Loading | Fetching the token |
| valid | Valid ("You're invited") | Pending and the signed-in email matches |
| accepted | Accepted | Already used |
| expired | Expired | |
| revoked | Revoked | |
| wrong | Wrong account | Signed in with a different email |
| signedout | Signed out | No session |

## Enum: auth_error_reason

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| access_denied | Sign-in failed | The user cancelled at Google |
| invalid_state | Sign-in failed | CSRF / state mismatch |
| server_error | Sign-in failed | The provider errored |

## Enum: challenge_stage

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| email_code | n/a: internal | 6-digit email code sent |
| two_factor | Two-factor code | Waiting for authenticator or recovery code |
| locked | n/a: lockout message on two-factor | 3 wrong 2FA tries |

## Enum: onboarding_goal

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| leads | Capture leads from comments & DMs | Picked in the onboarding goal step (short label "Leads") |
| sales | Drive sales and bookings | Short label "Sales" |
| community | Grow and engage my community | Short label "Community" |

## Enum: token_status

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| ok | Connected | Token valid |
| expired | Needs reconnecting | Meta token expired; "Reconnect" |
| wrong_business | Wrong business | Meta login chose a different business (`bizWrong`) |
| removed | Disconnected | The business was removed (`bizGone`) |

## Enum: account_status

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| connected | Connected | Green dot |
| needs_reconnect | Needs reconnecting | Red dot; problem `reconnect` raised |
| paused | Paused | Grey dot (`var(--faint)`) |

## Enum: automation_status

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| draft | Draft | Not answering |
| live | Live | Answering |
| paused | Paused | Stopped by the user; in-flight follow-ups go out or are cancelled per the pause choice |

## Enum: automation_filter (list status filter)

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| all | All | Default |
| live | Live | status live and health ≠ stopped |
| paused | Paused | status paused and health ≠ stopped |
| draft | Drafts | status draft and health ≠ stopped |
| stopped | Stopped | health = stopped |

## Enum: health_filter

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| all | Any | Default |
| healthy | Healthy | |
| degraded | Needs attention | |
| stopped | Stopped | |

## Enum: health_severity

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| healthy | Healthy | No open problem (derived) |
| degraded | Needs attention | Still running, but something fails |
| stopped | Stopped | Nobody gets a reply until fixed |

## Enum: problem_kind

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| failing | Retry failed | Messages refused by Instagram ("Messages failing: 12 in the last 24 h") |
| post | Choose another post | The listened-to post was deleted |
| reconnect | Reconnect | The account's token expired ("Instagram account needs reconnecting") |

## Enum: automation_sort

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| new | Newest | Default; createdAt desc |
| name | Name | name asc, case-insensitive |
| last | Last triggered | lastTriggeredAt desc, nulls last |

## Enum: trigger_place

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| posts | Reel or post on your profile | Key 1. "Includes reels you boost as ads" |
| collabs | Collabs | Key 2. "Comments on posts you made with another creator." |
| stories | Stories | Key 3. "Replies to your stories, mentions and reposts." |
| live | Live | Key 4. "Comments while you are live." |
| ads | Ad (not on your profile) | Key 5. "Comments on ads that aren't on your profile, and messages from them." |
| dms | DMs | Key 6. "Messages people send to your inbox." |
| other | Other | Key 7. "Tags you add or remove, and new followers." |

## Enum: trigger_type

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| comments | They | Comment-family triggers |
| stories | On a story, they | |
| dms | They | DM-family triggers |
| ads | On your ad, they | |
| tags | When a tag is | |
| follow | They follow you | |

## Enum: trigger_sub (valid (type, sub) pairs; label = FW_TRIG short name)

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| comments: "" | Post or reel comment | "They comment on a reel, carousel or photo post" |
| comments:atmention | @mention | "They @mention you in a caption or comment" |
| comments:collab | Collab comment | "They comment on a collab post" (owned collabs only) |
| comments:live | Live comment | "They comment on your Live" (sends only while live) |
| stories: "" | Story reply | "They reply to your story" |
| stories:mention | Story mention | "They mention you in their story" (public profiles) |
| stories:reshare | Story repost | "They share your post to their story" (public profiles) |
| ads:adcomment | Ad comment | "They comment on your ad" (needs ads access) |
| ads:ad | Ad: Send message | "They tap Send message on your ad" (7-day window) |
| dms: "" | DM keyword | "They DM you a word" |
| dms:welcome | First message | "They write to you for the first time" (once per person) |
| dms:share | Your post sent to you | "They send you one of your posts" |
| dms:starters | Starter question | "They tap a starter question" (max 4, exact match) |
| dms:ref | Link or QR code | "They open your link or QR code" |
| dms:fallback | No other automation answered | Catch-all |
| tags:tagadd | Tag added | "A tag is added to them" (24 h window) |
| tags:tagremove | Tag removed | "A tag is removed from them" (24 h window) |
| follow:follow | New follower | "They follow you" |

## Enum: keyword_mode

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| contains | Contains | The message contains any keyword (default) |
| exact | Exact | The whole message equals a keyword (default for starters) |

## Enum: post_scope

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| ANY | Any post or reel | Default for comment and story triggers |
| SINGLE | A specific post or reel | One chosen post (mediaId required: "Select a post for this scope") |
| FROM_ONWARDS | This post and newer ones | The chosen post and every later one (mediaId required) |
| NEXT_POST | Only my next post | Binds to the next post published |

## Enum: mention_source

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| caption | Caption | @mention in a post caption |
| comment | Comment | @mention in a comment |

## Enum: opening_button_kind

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| next | Send me the link (default label) | Tapping continues to message 1 |
| link | Link | Tapping opens buttonUrl |

## Enum: opening_wait / message_wait

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| 0 / now | Right away | Default |
| 1 | After 1 min | |
| 5 | After 5 min | |
| 60 | After 1 hour | |
| 180 | After 3 hours | |
| 1380 | After 23 hours | The last slot inside the 24 h window. Live triggers: total waits must stay ≤ 5 min. |

## Enum: message_kind

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| text | Text | "A plain message, up to 1,000 characters" |
| image | Image | "One picture. PNG or JPEG, up to 8 MB" |
| cards | Product cards | "A swipeable row of up to 10 cards, each with a picture, two lines and a button" |
| qr | Quick replies | "A question with up to 13 one-tap answers" |
| voice | Voice note | "An audio message, up to 25 MB" |
| file | PDF | "A PDF attached in the chat, up to 25 MB" |
| post | One of your posts | "Shares a post or reel you published" |

## Enum: schedule_by

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| post | Posts published between / Stories published between | Only content published inside the date range counts (not for DMs, Live or @mention) |
| reply | Comments received between / Messages received between | Default. Only comments or messages received inside the range get a reply |

## Enum: media_kind

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| photo | Photo | |
| reel | Reel | |
| carousel | Carousel | |
| reel_ad / story_ad / carousel_ad / facebook_ad | Reel ad / Story ad / Carousel ad / Facebook ad | Ads |

## Enum: inbox_filter

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| all | All | Default |
| unassigned | Unassigned | assigneeId = null |
| mine | Mine | assigneeId = me |
| unread | Unread | unread = true |

## Enum: message_direction

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| in | n/a: their bubble | From the contact |
| out | n/a: your bubble | Sent by a team member |
| auto | magnozy replies | Sent by an automation |
| bc | Broadcast | Sent by a broadcast |
| app | n/a: app notice | Sent by magnozy itself |
| sys | n/a: event row | System event (comment, public reply, hidden comment…) |

## Enum: timeline_kind

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| text | n/a: plain bubble | Default |
| comment | Commented “…” on your reel | |
| public | Replied publicly: “…” | |
| hidden | Hid a comment: “…” | Spam hidden |
| live | Commented “…” during your live | |
| caption | Mentioned you in a post caption | |
| story_reply / story_mention | Replied to your story / Mentioned you in their story | |
| share | Sent you your post | |
| referral | Opened your link | |
| icebreaker | Tapped a starter question | |
| start / hello / postback / follow / ask / collect / cards / quick_reply / tag / finish | Automation step markers | Automation lifecycle |
| assign / release | Assigned to `{name}` / Released to the automation | Handover |
| image / video / audio / file | Attachment | |
| removed | Message removed | Unsent by the contact |

## Enum: property_type

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| list | List | Pick one option |
| number | Number | Integer ≥ 0 |

## Enum: audience_field

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| p_email | Email | Rule on whether email exists |
| p_phone | Phone | Rule on whether phone exists |
| p_flow | In an automation | yes/no |
| p_tags | Tags | Has any of tags |
| prop:`{id}` | `{property name}` | Custom property |

## Enum: rule_op

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| has | has | Value present |
| not | doesn't have | Value absent |
| any | has any of | Tags overlap |

## Enum: broadcast_status

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| draft | Draft | Being written |
| scheduled | Scheduled | Waiting for date/time |
| sending | Sending | In progress (`sent` of `size`) |
| sent | Sent | Finished |
| cancelled | Cancelled | Cancelled before/while sending ("Cancelled 20 Nov") |

## Enum: broadcast_filter

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| all | All | Default |
| draft / scheduled / sending / sent / cancelled | Draft / Scheduled / Sending / Sent / Cancelled | |

## Enum: broadcast_audience

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| all | Everyone | All contacts of the account who can be messaged |
| tags | People with these tags | Contacts with any selected tag |

## Enum: broadcast_timing

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| now | Send now | Sent immediately |
| schedule | Schedule | At scheduledDate + scheduledTime |
| open | When their chat opens | Waits up to `openDays` days ("Waits up to 3 days for chats to open") and sends to each person once their chat opens |

## Enum: recipient_status

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| queued | Queued | Not sent yet |
| sent | Sent | Delivered |
| skipped | Skipped | Not sent; reason (e.g. "outside the reply window") |
| failed | Failed | Instagram refused ("Instagram refused the message") |

## Enum: theme

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| light | Light | Default |
| dark | Dark | |

## Enum: device_type

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| desktop | n/a: icon `monitor` | |
| mobile | n/a: icon `smartphone` | |

## Enum: key_expiry

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| never | never expires | Default |
| d30 / d90 / y1 | (see settings-api-keys.md) | Assumed options |

## Enum: audit_action

| Machine value | UI label (verbatim) | Meaning / when set |
| ------------- | ------------------- | ------------------ |
| automation.created / updated / live / paused / deleted | Created / Edited / Went live / Paused / Deleted `{name}` | |
| member.invited / joined / role_changed / removed | Invited / Joined / Changed role / Removed | |
| account.connected / reconnected / removed | Connected / Reconnected / Removed `{@handle}` | |
| billing.plan_changed / card_updated | Changed plan / Updated card | |
| apikey.created / revoked | Created / Revoked API key | |
| broadcast.sent / cancelled | Sent / Cancelled broadcast | |

# Operations

Every list query returns `{ items, nextCursor | null, total }` unless the table says otherwise. All writes return the updated entity, and the UI distinguishes these error codes: `validation` (422, with field errors), `conflict` (409), `permission` (403), `not_found` (404), `rate_limited` (429), `meta_error` (502, Instagram/Meta refused).

## Screen: sign-in (/login)

### Reads

| Operation | Entity | Params (filters, sort, pagination) | Refetch triggers |
| --------- | ------ | ---------------------------------- | ---------------- |
| getSession | User | n/a | Mount; a signed-in user is redirected to the default route |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases the UI distinguishes | Optimistic? |
| --------- | ------------ | -------------------------- | -------------------------------- | ----------- |
| requestEmailCode | email | SignInChallenge (server sets codeHash, expiresAt, resendAvailableAt) → step `code`, focus digit 1 | validation (bad email), rate_limited | no |
| verifyEmailCode | challengeId, code (6 digits) | Session, or `{ needsTwoFactor: true }` → `/login/two-factor`; a new user → `/onboarding` | validation (wrong code), expired code, rate_limited | no |
| resendEmailCode | challengeId | New resendAvailableAt; toast | rate_limited | no |
| startGoogleSignIn | n/a | Redirect to Google; return → default route or `/auth/callback-error` | n/a: errors arrive at the callback | no |

## Screen: two-factor (/login/two-factor)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getChallenge | SignInChallenge | n/a (cookie) | Mount; a missing challenge → `/login` |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| verifyTotp | code (6 digits), trustDevice (boolean, default true) | Session; TrustedDevice created when trusted → default route | validation (wrong code; attempts++), locked (after 3) | no |
| verifyRecoveryCode | code (`XXXX-XXXX-XXXX`), trustDevice | Session; RecoveryCode.usedAt set | validation, locked | no |

## Screen: sign-in-error (/auth/callback-error)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| n/a | n/a | `?reason` read from the URL only | n/a: static page |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| startGoogleSignIn (retry) | n/a | Redirect to Google | n/a | no |

## Screen: workspace-invitation (/invite/:inviteToken)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getInvitation | Invitation (+ Workspace name, inviter handle, role) | token | Mount; after sign-in |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| acceptInvitation | token | Membership (server sets role, joinedAt) → `ORG/automations` of the joined workspace; toast "You joined `{name}`" | conflict (already accepted), not_found/revoked, expired, wrong account (403) | no |
| declineInvitation | token | Invitation status declined → sign-out flow; toast "Invitation declined" | not_found | no |

## Screen: workspaces (/workspaces)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| listMyWorkspaces | Workspace + Membership.role + account count | search `q` (name contains, case-insensitive, client-side); sort: name asc; no pagination (max 100) | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| n/a | n/a: "Create" navigates to `/onboarding` | n/a | n/a | n/a |

## Screen: onboarding (/onboarding)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getSession | User | n/a | Mount |
| listConnectableAccounts | InstagramAccount (pending Meta login) | n/a | Return from Meta OAuth |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| connectMeta (OAuth) | n/a | MetaBusiness + InstagramAccount(s) | meta_error, no professional account, wrong business | no |
| updateProfile | name | User | validation | no |
| createWorkspace | name, goal | Workspace (server sets id, slug, plan `free`, status) + Membership owner | validation, conflict (slug) | no |
| createAutomation | from template: accountId, triggerType, triggerSub, keywords, messages | Automation (draft) → builder, then go live | validation | no |

## Screen: app-loading (/loading)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| bootstrap | User, Membership list, current Workspace, InstagramAccount list | n/a | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| n/a | n/a: read-only | n/a | n/a | n/a |

## Screen: page-not-found (/404)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| n/a | n/a: static | n/a | n/a |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| n/a | n/a: static | n/a | n/a | n/a |

## Screen: no-access (ORG/forbidden)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getMembership | Membership | organizationSlug | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| n/a | n/a: "Ask a workspace admin" is copy only | n/a | n/a | n/a |

## Screen: something-went-wrong (/error)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| n/a | n/a: static | n/a | "Try again" reloads the failed route |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| n/a | n/a: static | n/a | n/a | n/a |

## Screen: workspace-paused (ORG/paused)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getWorkspace | Workspace.status, Subscription.state | organizationSlug | Mount; window focus |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| n/a | n/a: reactivation happens in billing/admin | n/a | n/a | n/a |

## Screen: automations (ORG/automations)

### Reads

| Operation | Entity | Params (filters, sort, pagination) | Refetch triggers |
| --------- | ------ | ---------------------------------- | ---------------- |
| listAutomations | Automation (+ derived health, tappedPct) | accountId (required, current account); `status: automation_filter` default `all`; `health: health_filter` default `all`; `q` (name contains, case-insensitive, debounce 200 ms assumed); sort `automation_sort` default `new`; pagination: none (≤ 200 per account; skeleton while loading) | Mount, account switch, workspace switch, any automation write, window focus |
| listProblems | AutomationProblem (open) | accountId; sort severity (stopped first), then openedAt desc | Same as above, plus after fix actions |
| getAccountStats | InstagramAccount (followers) + derived live count and runs | accountId | Mount, account switch |
| listSuggestions | derived: trigger_sub values not used by the account | accountId | After create/delete |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases the UI distinguishes | Optimistic? |
| --------- | ------------ | -------------------------- | -------------------------------- | ----------- |
| setAutomationStatus (pause) | id, status=`paused`, keepFollowUps (boolean, default true) | Automation; toast "Paused. Follow-ups already on the way still go out" or "Paused. Follow-ups on the way are cancelled" | permission, not_found, lapsed plan (409: "Your `{plan}` plan has lapsed…") | yes (status chip), rollback on error |
| setAutomationStatus (go live) | id, status=`live` | Automation (wentLiveAt server-set); confetti on the workspace's first | validation (incomplete automation), conflict (account disconnected), lapsed plan | yes |
| deleteAutomation | id | 204; card removed; toast with Undo (toastUndo) | permission, not_found | yes (restore on Undo or error) |
| retryFailed | problemId | Problem resolved; toast | meta_error | no |
| dismissProblemsPanel | n/a (client-only, per session) | Panel hidden | n/a | yes |

## Screen: new-automation (ORG/automations/create)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| listTemplates | static catalogue (DM_TEMPLATES) + FW_PLACES | place filter, `q` (template name contains) | n/a: static |
| getMetaAccess | MetaBusiness.adsAccess | current account's business | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| createAutomation | accountId, triggerType, triggerSub, name, plus template fields | Automation (draft; id, createdAt, updatedAt, runs=0 server-set) → navigate to `…/:id/edit` | validation, permission | no |

## Screen: automation-builder (ORG/automations/:automationId/edit)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getAutomation | Automation + open AutomationProblem | id | Mount |
| listMedia | Media | accountId; kind filter (posts, reels, collabs, ads); sort publishedAt desc; cursor pagination, page size 24 (assumed) | Opening the post picker |
| listAdAccounts / listAds | AdAccount, Media(isAd) | businessId | Opening the ad picker |
| listTags | Tag | workspaceId; no pagination | Mount |
| listOtherAutomationKeywords | Automation.keywords (same account, same family) | accountId, triggerType | Keyword change (conflict check `devConflict`) |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| updateAutomation | name, triggerType, triggerSub, keywords, keywordMode, scope, mediaId, mentionSources, refName, tagId, tags, opening, followGate, publicReply, messages, captureEmail, capturePhone, schedule | Automation (updatedAt server-set); "Saved" | validation, with exact strings from capsError/placeError (e.g. "Use up to 50 keywords", "Links must start with https://", "Message 1 can be up to 640 characters when it has buttons", "Pick the collab post", "Allow ads access to start from an ad", "Follow-ups after the Live ends won't send. Keep the waits under 5 minutes in total"); conflict (keyword used by another live automation); plan (email/phone capture needs Creator) | no (explicit save); draft autosave is assumed |
| goLive | id | status `live`; confetti on the first; back to the list | same as setAutomationStatus | no |
| createTag | name, colorIndex | Tag | validation, conflict | yes |
| uploadAsset | file (image ≤ 8 MB PNG/JPEG; audio/PDF ≤ 25 MB) | url | validation ("Use a PNG or JPEG…"), too large | no |
| dryRun | n/a (client-side simulation) | Plays the preview steps | n/a | n/a |

## Screen: connect-instagram (ORG/connect)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| listBusinesses | MetaBusiness + InstagramAccount + AdAccount | workspaceId | Mount, Meta OAuth return |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| startMetaLogin | businessId? (reconnect), scopes (messages, comments, insights, ads optional) | Redirect to Meta | n/a | no |
| completeMetaLogin | OAuth code (callback) | MetaBusiness + up to 10 InstagramAccount added ("Add up to 10 at a time") | meta_error, wrong_business, no professional account, account already in another workspace (409) | no |
| reconnectAccount | accountId | account_status `connected`; problem `reconnect` resolved | wrong_business, meta_error | no |

## Screen: inbox (ORG/inbox, ORG/inbox/:conversationId)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| listConversations | Conversation + Contact + last Message | accountId; `filter: inbox_filter` default `all`; `q` (contact username or message text contains); sort lastMessageAt desc; cursor, page size 30 (assumed) | Mount, account switch, new inbound (poll every 15 s or websocket, assumed) |
| getConversationMessages | Message | conversationId; sort createdAt asc; cursor backwards, 50 per page (assumed) | Opening a conversation; new inbound |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| sendMessage | conversationId, text (1–1000), attachment? | Message (id, createdAt, sentById server-set) appended | window closed (409: composer disabled), meta_error, validation | yes (pending bubble, retry on fail) |
| markRead | conversationId | unread=false; nav badge decremented | n/a | yes |
| assignConversation | conversationId, assigneeId (me or null) | Conversation; a system row "assign" or "release" | permission (Viewer) | yes |

## Screen: audience (ORG/audience)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| listContacts | Contact | accountId; `q` (username, email, phone contains); `rules: array<AudienceRule>` (AND); sort lastActiveAt desc (default); cursor, page size 50 (assumed) | Mount, account switch, any contact write |
| listTags | Tag + contactCount | workspaceId | Mount, tag writes |
| listProperties | ContactProperty | workspaceId | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| bulkTagContacts | contactIds (max 500), tagIds, op add/remove | count updated; toast | permission, validation | yes |
| bulkDeleteContacts | contactIds | 204; toast with Undo | permission | yes |
| createTag / updateTag / deleteTag | name, colorIndex | Tag | validation, conflict (name taken) | yes |
| createProperty / updateProperty / deleteProperty | name, type, options | ContactProperty | validation, conflict | no |
| exportContacts | rules, columns | CSV file download | permission (Owner, Admin only) | no |
| setColumns (client pref) | visible column keys | stored per user on the device (assumed) | n/a | yes |

## Screen: contact-detail (ORG/audience/:contactId)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getContact | Contact + tags + property values + last/active Automation + Conversation unread | contactId | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| updateContact | email, phone, tagIds, properties, note | Contact | validation (email format, phone format), permission | yes |
| deleteContact | contactId | 204 → back to audience, toast | permission | no |

## Screen: broadcasts (ORG/broadcasts)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| listBroadcasts | Broadcast | accountId; `status: broadcast_filter` default `all`; sort: sending, then scheduled (date asc), then draft (updatedAt desc), then sent/cancelled (sentAt desc) (assumed); no pagination (≤ 100) | Mount, account switch, every 10 s while any is `sending` |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| cancelBroadcast | id | status `cancelled`, cancelledAt | conflict (already sent) | no |
| duplicateBroadcast | id | new Broadcast draft → editor | n/a | no |
| deleteBroadcast | id (draft only) | 204 | conflict | yes |

## Screen: broadcast-editor (ORG/broadcasts/create, …/:broadcastId/edit)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getBroadcast | Broadcast | id (edit only) | Mount |
| listTags | Tag + contactCount | workspaceId | Mount |
| countRecipients | derived count | accountId, audience, tagIds | Audience/tag change |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| createBroadcast / updateBroadcast | name, audience, tagIds, messages (max 3), timing, scheduledDate, scheduledTime, openDays | Broadcast draft saved | validation ("A broadcast holds up to 3 messages", links https, lengths), permission | no |
| sendBroadcast | id | status `sending` or `scheduled` → report or list | validation (no recipients), lapsed plan, conflict | no |

## Screen: broadcast-report (ORG/broadcasts/:broadcastId)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getBroadcast | Broadcast + derived counts | id | Mount; every 10 s while `sending` |
| listRecipients | BroadcastRecipient + Contact | broadcastId; filter by recipient_status (default all); sort sentAt desc, queued last; cursor, page size 50 (assumed) | Same |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| cancelBroadcast | id | status `cancelled` | conflict | no |

## Screen: settings-profile (ORG/settings/profile)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getMe | User | n/a | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| updateProfile | name, title | User; toast | validation | no |
| uploadAvatar / removeAvatar | file (PNG/JPEG/WebP ≤ 2 MB) | avatarUrl | validation, too large | no |

## Screen: settings-account (ORG/settings/account)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getMe | User (email, googleLinked, defaultWorkspaceId) + Membership list | n/a | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| changeEmail | newEmail → verification code | User.email after confirm | validation, conflict (email in use) | no |
| setGoogleLinked | linked | User | conflict (Google account used elsewhere) | no |
| setDefaultWorkspace | workspaceId | User | not_found | yes |
| deleteAccount | confirmation | 204 → sign-out | conflict (sole Owner of a workspace: transfer first) | no |

## Screen: settings-security (ORG/settings/security)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getSecurity | User.twoFactorEnabled, Passkey list, TrustedDevice list, RecoveryCode remaining | n/a | Mount, after each write |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| enableTwoFactor | totp code | twoFactorEnabled=true + 10 recovery codes (shown once) | validation (wrong code) | no |
| disableTwoFactor | totp code | twoFactorEnabled=false | validation | no |
| regenerateRecoveryCodes | n/a | 10 new codes (old ones invalidated) | n/a | no |
| addPasskey / renamePasskey / removePasskey | name, WebAuthn credential | Passkey | validation, not supported | no |
| revokeTrustedDevice | id | 204 | not_found | yes |

## Screen: settings-sessions (ORG/settings/sessions)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| listSessions | Session | sort: current first, then lastSeenAt desc; no pagination (≤ 50) | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| revokeSession | id (not current) | 204; row removed | not_found | yes |
| revokeOtherSessions | n/a | 204; only current remains | n/a | yes |

## Screen: settings-notifications (ORG/settings/notifications)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getNotificationPreferences | NotificationPreferences | n/a | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| updateNotificationPreferences | any subset of the 8 booleans | NotificationPreferences | n/a (rollback on network error) | yes |

## Screen: settings-appearance (ORG/settings/appearance)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getMe | User.theme | n/a | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| setTheme | theme | User; applied instantly + cached on device | n/a | yes |

## Screen: settings-general (ORG/settings/general)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getWorkspace | Workspace + Membership list (transfer targets) | organizationSlug | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| updateWorkspace | name, colorIndex | Workspace (slug unchanged) | validation, permission | no |
| uploadWorkspaceLogo / removeLogo | file (PNG/JPEG/WebP ≤ 5 MB) | logoUrl | validation | no |
| transferOwnership | newOwnerUserId | old Owner → admin, new → owner | permission (Owner only), not_found | no |
| deleteWorkspace | confirm name | 204 → `/workspaces` | permission (Owner only), conflict (active paid plan: cancel first, assumed) | no |

## Screen: settings-members (ORG/settings/members)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| listMembers | Membership + User | `role: member_filter` default `all`; `q` (name or email contains); sort role order (owner, admin, editor, viewer) then name asc; no pagination (≤ 200) | Mount, writes |
| listInvitations | Invitation (pending) | sort sentAt desc | Mount, writes |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| inviteMember | email(s), role (default `editor`) | Invitation (token, sentAt, expiresAt server-set) | validation (bad email), conflict (already a member / already invited), permission | no |
| resendInvitation / revokeInvitation | id | Invitation | not_found | yes |
| changeRole | membershipId, role | Membership | permission, conflict (can't change Owner here) | yes |
| removeMember | membershipId | 204 | permission, conflict (can't remove Owner) | no |
| leaveWorkspace | n/a | 204 → `/workspaces` | conflict (sole Owner) | no |

## Screen: settings-roles (ORG/settings/roles)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getRoleMatrix | static permission enum + members per role | `role` default `editor` | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| n/a | n/a: read-only ("Custom roles aren't part of this prototype") | n/a | n/a | n/a |

## Screen: settings-billing (ORG/settings/billing)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| getSubscription | Subscription + Plan catalogue + usage (DMs this month) | workspaceId | Mount, writes |
| listCards | PaymentCard | n/a | Mount |
| listInvoices | Invoice | sort issuedAt desc; cursor, page size 12 (assumed) | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| changePlan | plan, cycle | Subscription + Invoice (prorated) | payment declined, permission | no |
| addCard / setDefaultCard / removeCard | processor token / cardId | PaymentCard | declined, conflict (removing the only card on a paid plan) | no |
| cancelPlan | n/a | cancelAtPeriodEnd=true | permission | no |
| resumePlan | n/a | cancelAtPeriodEnd=false | n/a | no |
| retryPayment | n/a | state `ok` | declined | no |

## Screen: settings-api-keys (ORG/settings/api-keys)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| listApiKeys | ApiKey (no secret) | sort createdAt desc; no pagination (≤ 50) | Mount |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| createApiKey | name (1–40), expiry (key_expiry) | ApiKey + **secret once** (id, prefix, secret, createdAt server-set) | validation ("Give it a name first"), permission | no |
| revokeApiKey | id | 204 | not_found | yes |

## Screen: settings-audit-log (ORG/settings/audit-log)

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| listAuditEvents | AuditEvent + actor | filters: actorId, action, date range (assumed); sort createdAt desc; cursor, page size 50 | Mount (Studio only; other plans see the upsell and do not query) |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| n/a | n/a: read-only (upgrade CTA goes to billing) | n/a | n/a | n/a |

## Screen: settings-connected-accounts (ORG/settings/connected-accounts[/:accountId])

### Reads

| Operation | Entity | Params | Refetch triggers |
| --------- | ------ | ------ | ---------------- |
| listBusinesses | MetaBusiness + InstagramAccount + AdAccount + automation counts | workspaceId | Mount ("metaRefresh"), after writes |
| getAccount | InstagramAccount + problems | accountId | Opening detail |

### Writes

| Operation | Input fields | Success result + UI effect | Error cases | Optimistic? |
| --------- | ------------ | -------------------------- | ----------- | ----------- |
| reconnectBusiness | businessId | token_status `ok` | wrong_business, meta_error | no |
| setAdsAccess | businessId, enabled | adsAccess (via Meta re-consent) | meta_error | no |
| pauseAccount / resumeAccount | accountId | account_status | permission | yes |
| removeAccount | accountId | 204; its automations/contacts removed (confirm) | permission | no |
| removeBusiness | businessId | 204 | conflict (accounts remain) | no |

---

Routes: 40. Entities: 29. Enums: 48. Operations: 34 screens. Fields marked n/a: 131. Gaps I could not resolve: (1) the type vocabulary has no term for free text, URL, boolean, slug, date-only or time, so the extensions declared at the top were used; (2) API-key expiry options, audit-log filters and actions, recovery/challenge timings, page sizes and polling intervals are not in the prototype and are marked "assumed"; (3) the prototype has no URLs, so all routes follow the required org-scoped convention.
