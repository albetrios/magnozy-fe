# Magnozy launch — missing and incomplete items (frontend + backend)

Source: the final side-by-side review of 432 screen states (build d3bd544, 13 Dec 2026, after nine fix rounds; 0 fail), viewer: https://claude.ai/artifact/9FGbQkVnnGKt9pQqEkDhgM. Every screen in the prototype is built; no prototype screen, popup, menu or dropdown is missing outright. What remains is listed below.

## Frontend

### Missing screens

- **None.** All 35 prototype screens exist in the build.
- Prototype-only surfaces with nothing to build: the prototype screen gallery (a design tool), and the four simulated Meta login steps plus "other stage" — the app hands off to Meta's real login instead.
- Broadcast report for scheduled / waiting / cancelled broadcasts: the app only opens a report for sending or sent broadcasts; the prototype has no frame for the other three either.

### Missing popups and modals

- **None missing.** Every confirm, sheet and dialog in the prototype opens in the build.

### Missing menus and dropdowns

- **None missing.** Menus, filters and status dropdowns match the prototype (40px rows).

### Missing buttons and interactions

- **"Open chat" on broadcast report recipients** — hidden until magnozy-be sends `conversation_id` (backend B21/B53).
- **Followers line on the onboarding Done row and account list** — hidden until magnozy-be sends `followers_count` (B50).
- **Unlink Google** — built, but not verifiable here (needs a real Google sign-in).
- **Stripe add-card** — built against Stripe Elements; not verifiable without Stripe test keys.

### Other incomplete frontend elements (visual differences still open)

**None.** No state fails the final review: every frontend difference found in the nine fix rounds was fixed and re-checked. Small, deliberate differences are logged as decisions D1–D185 in plans/decisions.md.

### Not verifiable in this environment (pending)

- audience · empty · desktop — needs a connected Instagram account with zero contacts; capture account has none connected so it shows 'Connect Instagram first'
- audience · empty · phone — same as desktop: needs a connected account with zero contacts
- audience · filter-rule-config · phone — capture artefact: the audience list failed to load in this capture ('Couldn't load your audience' + Try again), so the trigger count, people count and cards are missing; lilac rule icon, tinted/outlined trigger and untruncated 'Custom filter' are now fixed
- automations · health-filter-needs-attention · desktop — needs test data: no unhealthy automation seeded (built empty state is sensible)
- automations · health-filter-stopped · desktop — needs test data: no stopped automation seeded (built empty state is sensible)
- automations · notice-workspace-setup · desktop — needs test data: a non-admin member in an account-less workspace; built shows the admin 'Connect Instagram' empty state
- broadcast-editor · schedule-confirm · desktop — prototype capture never reached the confirm (shows the 'Pick a time in the future' error); built confirm matches the confirm pattern
- broadcast-report · filter-menu · desktop — needs backend data: 'Open chat' on recipient rows needs conversation_id in GET /broadcasts/{id}/recipients from magnozy-be; otherwise matches
- broadcast-report · filter-replied · desktop — needs backend data: 'Open chat' on recipient rows needs conversation_id in GET /broadcasts/{id}/recipients from magnozy-be; otherwise matches (built-only state, otherwise sensible)
- broadcast-report · scrolled-recipients · desktop — needs backend data: 'Open chat' on recipient rows needs conversation_id in GET /broadcasts/{id}/recipients from magnozy-be; otherwise matches; list not scrolled in the capture (capture artefact)
- broadcast-report · sending · desktop — needs backend data: 'Open chat' on recipient rows needs conversation_id in GET /broadcasts/{id}/recipients from magnozy-be; otherwise matches
- broadcast-report · sent · desktop — needs backend data: 'Open chat' on recipient rows needs conversation_id in GET /broadcasts/{id}/recipients from magnozy-be; otherwise matches
- broadcast-report · sent · phone — needs backend data: conversation_id from magnozy-be for the recipient row's Open chat; the 12px hairline-to-tiles gap is fixed and nothing else differs
- broadcasts · empty · desktop — needs a connected Instagram account with zero broadcasts; capture account shows 'Connect Instagram first'
- broadcasts · empty · phone — same: needs a connected account with zero broadcasts
- connect-instagram · meta-login-step-1 · desktop — not captured: prototype-only simulated Meta login; the app redirects to facebook.com
- connect-instagram · meta-login-step-1 · phone — not captured: prototype-only simulated Meta login; the app redirects to facebook.com
- connect-instagram · meta-login-step-2 · desktop — not captured: prototype-only simulated Meta login; the app redirects to facebook.com
- connect-instagram · meta-login-step-3 · desktop — not captured: prototype-only simulated Meta login; the app redirects to facebook.com
- connect-instagram · other-stage · desktop — not captured: prototype demo stage (callback opened in another browser); no app equivalent
- inbox · thread-unassigned · desktop — prototype shows an assigned thread with Not sent/Retry and Sending… messages; needs test data with an assigned conversation and failed/sending messages
- onboarding · step-2-workspace-editing · desktop — capture artefact: the halo is the prototype's 3.2s landing pulse animation (review5 note); the editing state is captured after it has ended. The same ring is visible in the built step-2-workspace shot
- settings-api-keys · new-key-secret · desktop — capture still stops at the step-up code step (now also showing the resend cooldown notice); 'Copy your new key' needs the mailbox code
- settings-api-keys · new-key-secret · phone — capture still stops at the step-up code step (needs the mailbox code); built-only
- settings-audit-log · studio-plan · desktop — needs audit events in the test workspace (empty 'Nothing has changed yet' state shown)
- settings-audit-log · studio-plan · phone — needs audit events in the test workspace
- settings-billing · add-card · desktop — Stripe add-card flow not run in capture (no card added, no 'Visa ending 4242 added' toast)
- settings-billing · add-card · phone — Stripe add-card flow not run in capture; built-only
- settings-billing · remove-card-confirm · desktop — needs a paid plan with a single card on file (test has two cards, so the ordinary 'Remove Visa ending 4242?' dialog shows)
- settings-connected-accounts · disconnect-business-confirm · desktop — needs backend: magnozy-be exposes no Meta business name for the title
- settings-members · filter-admins · desktop — capture still clicks Editor and no admin member is seeded
- settings-members · filter-admins · phone — capture still clicks Editor and no admin member is seeded; built-only
- settings-security · unlink-google-confirm · desktop — not captured: a linked Google sign-in needs real Google OAuth (mock gap, failures.json)
- shell · prototype-screens-gallery · desktop — Prototype-only design tool ('All the other screens' gallery); not an app screen, not captured in the build
- shell · prototype-screens-gallery · phone — Prototype-only design tool ('All the other screens' gallery); not an app screen, not captured in the build
- workspaces · default · desktop — capture artefact: the prototype never renders /workspaces (blank original); built card matches D5/D44/D92
- workspaces · default · phone — capture artefact: the prototype never renders /workspaces (blank original); built card matches D5/D44/D92
- workspaces · search-no-match · desktop — capture artefact: blank prototype original; built 'No workspaces match' state is sensible

## Backend (for later development — nothing implemented)

The full specification — routes, request formats, response formats, functionality and the frontend integration point for each — is in **`2026-12-13_backend-api-requirements_v4.md`** (53 items, B1–B53, every route checked against magnozy-be's source; magnozy-be was not changed). Summary of the frontend integration points still on mock data or reduced until the backend lands:

| Frontend place            | Needs (backend item)                                                              | Until then                               |
| ------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------- |
| Instagram connect return  | callback address `/callback/meta` (P0)                                            | connect cannot complete until fixed      |
| Workspace invitation link | invite email link + token route (P1)                                              | fixture marked REPLACE_WITH_API          |
| Onboarding goals          | the design's 4 goals (P1)                                                         | goal sent empty                          |
| Contact tags              | create tag / catalog includes contact tags (P1, B42)                              | tags derived from contacts               |
| Broadcasts                | duplicate, per-recipient report, opened stat, conversation_id (P1, B21, B43, B53) | fixtures marked REPLACE_WITH_API         |
| Billing                   | retry payment (P1)                                                                | fixture marked REPLACE_WITH_API          |
| Inbox                     | hand-over, quiet hours, mark unread, search by text, reactions (P1–P2, B44, B46)  | reduced or fixture-backed (see doc)      |
| Connected accounts        | automations total, followers, business names, last sync (B47, B49–B51)            | counted client-side / generic labels     |
| Automations               | keyword-less go-live refusal, new-follower trigger (B48, P3)                      | frontend warns; trigger hidden           |
| Security                  | revoke all devices, step-up retry_after (P2, B52)                                 | reduced (see doc); client-side countdown |
