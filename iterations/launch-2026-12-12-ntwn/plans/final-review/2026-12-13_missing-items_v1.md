# Magnozy launch — missing and incomplete items (frontend + backend)

Source: the final side-by-side review of 432 screen states (build b2df5a9, 13 Dec 2026), viewer: https://claude.ai/artifact/9FGbQkVnnGKt9pQqEkDhgM. Every screen in the prototype is built; no prototype screen, popup, menu or dropdown is missing outright. What remains is listed below.

## Frontend

### Missing screens

- **None.** All 35 prototype screens exist in the build.
- Prototype-only surfaces with nothing to build: the prototype screen gallery (a design tool), and the four simulated Meta login steps plus "other stage" — the app hands off to Meta's real login instead.
- Broadcast report for scheduled / waiting / cancelled broadcasts: the app only opens a report for sending or sent broadcasts; the prototype has no frame for the other three either.

### Missing popups and modals

- **None missing.** Every confirm, sheet and dialog in the prototype opens in the build.

### Missing menus and dropdowns

- **None missing.** Remaining menu differences are styling only (menu rows ~32px against the prototype's 36px).

### Missing buttons and interactions

- **"Open chat" on broadcast report recipients** — hidden until magnozy-be sends `conversation_id` (backend B21/B53).
- **Followers line on the onboarding Done row and account list** — hidden until magnozy-be sends `followers_count` (B50).
- **Focus returns to the first code box after a wrong code** (sign-in, two-factor) — the boxes clear but no box is focused.
- **Unlink Google** — built, but not verifiable here (needs a real Google sign-in).
- **Stripe add-card** — built; not verifiable here without Stripe test keys.

### Other incomplete frontend elements (visual differences still open)

102 states still differ visually from the prototype. Grouped by screen; each line is one state:

#### app-loading

- **default · desktop** (minor) — Splash header sits ~10px higher with a smaller logo tile/wordmark than the prototype and every other status screen (logo row at y≈62 vs 72 desktop); No theme toggle top-right (prototype and all other public/status screens show the sun/moon segment; D156 covers its shape, not its absence); Content block (tile + bubble + copy) sits ~15px higher than the prototype
- **default · phone** (minor) — Splash header sits ~10px higher with a smaller logo tile/wordmark than the prototype and every other status screen (logo row at y≈62 vs 72 desktop); No theme toggle top-right (prototype and all other public/status screens show the sun/moon segment; D156 covers its shape, not its absence); Content block (tile + bubble + copy) sits ~15px higher than the prototype

#### audience

- **bulk-select · phone** (minor) — selected rows are not tinted (desktop tints every selected row lavender); only a tapped row shows the tint in bulk-select-some
- **bulk-select-some · phone** (minor) — selected-row tint is inconsistent: @maya.makes tinted, @nora.studio (also selected) not tinted
- **create-custom-property · phone** (minor) — extra gap between the title and the description; footer Cancel/Create buttons are shorter than the prototype's 48px buttons
- **default · desktop** — table header is a grey band with sort arrows on every column; prototype header is plain white mono caps (shared DataTable header, all Audience desktop shots); toolbar icon buttons (filter, sort, columns, export, more) are smaller borderless tiles; prototype uses 40px bordered rounded-square tiles
- **default · phone** — contacts render as one shared card with divider rows; prototype shows a separate rounded card per contact (shared DataTable phone regrid); avatars ~32px vs prototype ~40px tilted tiles; 'Select' button is a light pill; prototype is a bordered 'Select' with ink edge and shadow
- **filter-rule-config · desktop** (minor) — 'Commented' rule header icon sits on a grey disc; prototype uses a lilac disc; segment trigger is not outlined/tinted while a custom filter is active (prototype: ink outline, lavender fill, × inside the trigger)
- **filter-rule-config · phone** (minor) — segment trigger truncates to 'Custom fi…' at 375px; 'Commented' rule header icon on a grey disc; prototype lilac disc; segment trigger not outlined/tinted while a filter is active
- **manage-tags · desktop** (minor) — Delete buttons are pink-filled; prototype Delete is a white button with a red outline and red text
- **manage-tags · phone** (minor) — Delete buttons are pink-filled; prototype white with red outline; 'Merge into…' select text smaller than the prototype
- **segment-menu · desktop** (minor) — menu rows are denser (~32px vs prototype ~36px) and the menu is smaller
- **select-mode · phone** (minor) — one shared card list with divider rows; prototype shows separate cards per contact (same as default phone)

#### automation-builder

- **go-live-missing-fields · desktop** (minor) — Inbox preview: letter-disc avatars instead of gradient photo avatars, no camera icons on rows, 'Requests' grey not blue, first row (sunny.reads) not highlighted and sub reads 'Inbox' instead of 'pricing · now'; Toast dot is red; prototype green dot; Go live sits in the header (D6/D175, ok)
- **live-automation · desktop** (minor) — Post preview action row lacks the bookmark icon at the right; 'One post' scope tile icon is an image glyph; prototype a target/ring glyph; Step markers are yellow circles without outline; prototype rounded-square tiles with a dark outline; Problems card / Needs attention chip absent (test data)
- **new-blank-dm · desktop** (minor) — Inbox preview mock: letter avatars vs gradient avatars, no camera icons, grey 'Requests', first row not highlighted/sub 'Inbox' instead of 'pricing · now'
- **new-from-template · desktop** (minor) — Post preview shows no sample comment row ('@sunny.reads link please 🙏 · 2m Reply'); prototype shows it for a new template; Bookmark icon missing in post action row; Header icon tile is an image glyph; prototype chat-bubble; 'One post' tile icon image vs target glyph
- **phone-preview-open · phone** (minor) — Post action row lacks the bookmark icon (prototype has it at the right)
- **post-picker · desktop** (minor) — Post tiles are flat single colours (dark green Post 4, red Reel 2) instead of the prototype's soft two-tone gradients (mint, coral→peach); 'One post' tile icon image vs target glyph; Bookmark icon missing in post preview; Footer 'Select a post for this scope' + disabled Save now match
- **section-keywords · desktop** (minor) — Preview does not highlight the matching '@sunny.reads "price"' comment (prototype draws a dashed purple highlight round it when the keyword section is in view); business reply under it absent because Reply-under-comment is off (test data); 'Only between these dates' row sits between Hide toggle and Reply step (accepted fix)
- **test-run · desktop** (minor) — Dry-run media keeps the dashed 'your post' outline; prototype drops it during the run; Bookmark icon missing; 'Comment detected' step pill + Stop now match

#### automations

- **cannot-go-live-dialog · desktop** (minor) — Copy now matches; 'Open in editor' has no focus outline on open (prototype 2px purple outline, D174)
- **delete-confirm · desktop** (minor) — 'Keep automation' shows no focus outline on open; prototype 2px purple outline (D174)
- **filter-drafts · desktop** (minor) — 'Worth adding next' icon tiles are circles; prototype rounded squares; 'No other automation answered' glyph is a brush; prototype broom/bell glyph (cosmetic)
- **filter-live · desktop** (minor) — 'Worth adding next' icon tiles are circles; prototype rounded squares; First row shows hover border + ⋯ (capture hover)
- **go-live-confirm · desktop** (minor) — Primary 'Go live' has no focus outline on open; prototype focuses it with the 2px purple outline (D174)
- **pause-confirm · desktop** (minor) — Cancel shows only a thin border on open; prototype 2px purple focus outline (D174)

#### broadcast-editor

- **section-timing · desktop** (minor) — 'Before it goes out' notes are fully tinted cards (sky/butter/lilac fill); prototype cards are neutral grey (#f2f1f3) with only the icon disc coloured
- **section-timing · phone** (minor) — 'Before it goes out' notes are fully tinted cards; prototype keeps them neutral grey with coloured icon discs
- **send-errors · desktop** — no error toast ('Give the broadcast a name.') near the bottom of the editor; prototype shows it (may be capture timing — notify.error fires on submit)

#### broadcasts

- **default · desktop** (minor) — unfiltered status trigger shows the count as a bare '6'; prototype shows it in a lavender count pill; status filter trigger dot is filled; prototype uses a hollow ring dot
- **default · phone** (minor) — unfiltered status trigger shows the count as a bare '6'; prototype shows a lavender count pill
- **filter-cancelled · desktop** (minor) — status filter trigger dot is filled; prototype uses a hollow ring dot
- **filter-draft · desktop** (minor) — status filter trigger dot is filled; prototype uses a hollow ring dot
- **filter-scheduled · desktop** (minor) — status filter trigger dot is filled; prototype uses a hollow ring dot
- **filter-sending · desktop** (minor) — status filter trigger dot is filled; prototype uses a hollow ring dot
- **filter-sent · desktop** (minor) — status filter trigger dot is filled; prototype uses a hollow ring dot
- **status-menu · desktop** (minor) — trigger count bare '6' instead of a lavender pill; menu rows denser (~32px vs ~36px); option dots filled vs hollow rings
- **status-menu · phone** (minor) — trigger count bare '6' instead of a lavender pill

#### connect-instagram

- **intro · desktop** (minor) — Heading says 'Add another Instagram account' but the body is the first-connect variant: subtitle 'Connect the Instagram accounts you want magnozy to answer for…', card title 'Share accounts from Meta' + 'Meta will ask you to let magnozy' list, no 'N accounts connected · no limit on your plan' line; prototype add-another uses 'Share more accounts from Meta, or pick one you shared before.' / 'Share mo
- **intro · phone** (minor) — Same heading/body variant mismatch as desktop
- **intro-redirecting · desktop** (minor) — Busy 'Taking you to Meta…' button loses the focus outline the prototype keeps on it; Same heading/body variant mismatch as intro

#### contact-detail

- **contact-no-details · desktop** (minor) — drawer close × borderless vs prototype bordered square; extra 'Automations can message this contact.' toggle row
- **contact-no-details · phone** (minor) — extra 'Automations can message this contact.' toggle row not in the prototype (no decision found)
- **default · desktop** (minor) — drawer close × is borderless; prototype is a bordered square button; extra 'Automations can message this contact.' toggle row not in the prototype (no decision found in decisions.md — confirm or record one)
- **default · phone** (minor) — extra 'Automations can message this contact.' toggle row not in the prototype (no decision found)

#### inbox

- **default · desktop** (minor) — conversation list text is smaller and lighter than the prototype (handle ~12px vs ~14px bold, preview lighter weight)
- **filter-menu · desktop** (minor) — menu rows denser (~32px vs ~36px)
- **thread-window-closed · desktop** (minor) — window-closed notice has no 'Just now' time (needs a close timestamp — data)
- **thread-window-closed · phone** (minor) — window-closed notice is a compact inline pill; prototype is a larger centred card with the lock icon above the text and a 'Just now' time

#### new-automation

- **default · desktop** (minor) — Rail and row icon tiles have much paler fills than the prototype's pastel tiles; row tiles read as near-circles vs rounded squares; 'Other' count 2 vs 3 is D11 (ok)
- **place-ads · desktop** (minor) — Paler icon tile fills (rail + rows) vs prototype pastel tiles
- **place-collabs · desktop** (minor) — Paler icon tile fills (rail + rows) vs prototype pastel tiles
- **place-dms · desktop** (minor) — Paler icon tile fills; 'No other automation answered' glyph is a brush; prototype broom/bell glyph
- **place-live · desktop** (minor) — Paler icon tile fills; row tile reads as a circle vs rounded square
- **place-other · desktop** (minor) — Paler icon tile fills; New follower hidden + subtitle drops 'and new followers' per D11 (ok)
- **place-stories · desktop** (minor) — Paler icon tile fills (rail + rows)
- **search-results · desktop** (minor) — Group header marker is a round dot; prototype a small rounded square; Paler tile fills; Different query (story vs comment) is capture, ok

#### onboarding

- **step-2-workspace · desktop** (minor) — Workspace avatar lacks the outer pale halo ring the prototype draws around the gradient ring (prototype: faint outer circle ~100px + gradient ring; built: gradient ring only)
- **step-2-workspace · phone** (minor) — Workspace avatar lacks the outer pale halo ring the prototype draws around the gradient ring (prototype: faint outer circle ~100px + gradient ring; built: gradient ring only)
- **step-2-workspace-editing · desktop** (minor) — Workspace avatar lacks the outer pale halo ring the prototype draws around the gradient ring (prototype: faint outer circle ~100px + gradient ring; built: gradient ring only)
- **step-2-workspace-editing · phone** (minor) — Workspace avatar lacks the outer pale halo ring the prototype draws around the gradient ring (prototype: faint outer circle ~100px + gradient ring; built: gradient ring only)
- **step-4-first-automation · desktop** (minor) — Preview reply bubble is a deep indigo (near primary) where the prototype draws a vivid violet bubble (#a259f7-ish) with white text; Goal differs in the step-4 capture (sell products) — test flow, not a defect
- **step-4-first-automation · phone** (minor) — Preview reply bubble is a deep indigo (near primary) where the prototype draws a vivid violet bubble (#a259f7-ish) with white text; Goal differs in the step-4 capture (sell products) — test flow, not a defect
- **step-4-first-automation-email-goal · desktop** (minor) — Preview reply bubble is a deep indigo (near primary) where the prototype draws a vivid violet bubble (#a259f7-ish) with white text; Goal differs in the step-4 capture (sell products) — test flow, not a defect

#### settings-account

- **change-email-reauth · desktop** (minor) — Confirm sticker smaller than the prototype (~48px tile with ~22px glyph vs ~54px tile with ~24px glyph); Email-code step instead of passkey/email choice is D54 (ok)
- **delete-account-blocked · desktop** (minor) — Confirm sticker smaller than the prototype (~48px tile with ~22px glyph vs ~54px tile with ~24px glyph)
- **delete-account-blocked · phone** (minor) — 'Delete workspace' button has a grey filled background; prototype plain outline (hover/pressed look left on); Phone sheet sticker glyph smaller and thinner than the prototype's (~22px vs ~26px)

#### settings-api-keys

- **create-key-reauth · desktop** (minor) — Confirm sticker smaller than the prototype (~48px tile with ~22px glyph vs ~54px tile with ~24px glyph); D54 email-code step (ok); step-up copy now says it once
- **rotate-confirm · desktop** (minor) — Confirm sticker smaller than the prototype (~48px tile with ~22px glyph vs ~54px tile with ~24px glyph)

#### settings-billing

- **upgrade-confirm · desktop** (minor) — Confirm sticker smaller than the prototype (~48px tile with ~22px glyph vs ~54px tile with ~24px glyph); Charged to 'The card you add next' (test data)
- **upgrade-confirm · phone** (minor) — Phone sheet sticker glyph smaller and thinner than the prototype's (~22px vs ~26px)

#### settings-general

- **transfer-confirm · desktop** (minor) — Confirm sticker smaller than the prototype (~48px tile with ~22px glyph vs ~54px tile with ~24px glyph); Hairline input + purple focus (D178/D174)

#### settings-roles

- **default · desktop** (minor) — Permission rows still taller than the prototype (~52px vs ~42px row pitch); Admin role glyph is a plain shield; prototype shield-check; Allowed check tiles paler than the prototype's
- **default · phone** (minor) — Permission rows still taller than the prototype (~57px vs ~47px row pitch); Admin role glyph is a plain shield; prototype shield-check; Role cards with 0 members leave an empty avatar gap before '0 members'
- **role-admin · desktop** (minor) — Permission rows still taller than the prototype (~52px vs ~42px row pitch); Admin role glyph is a plain shield; prototype shield-check; Allowed check tiles paler than the prototype's
- **role-admin · phone** (minor) — Permission rows still taller than the prototype (~57px vs ~47px row pitch); Admin role glyph is a plain shield; prototype shield-check; Built-only; empty avatar gap before '0 members'

#### settings-security

- **add-passkey · desktop** (minor) — A second overlay layer is visible: darker backdrop and a ghost panel edge above the Settings modal (prototype has one backdrop) — possibly the previous dialog still closing; Confirm sticker smaller than the prototype (~48px tile with ~22px glyph vs ~54px tile with ~24px glyph); D54 email-code step (ok)
- **twofa-turn-on · desktop** (minor) — Confirm sticker smaller than the prototype (~48px tile with ~22px glyph vs ~54px tile with ~24px glyph); D54 email-code step (ok)

#### sign-in

- **carousel-scene-2 · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); Reply card visible / pause glyph — animation timing
- **carousel-scene-3 · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); Extra 'nora@studio.co' / 'Email collected' chips — later animation frame
- **carousel-scene-4 · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); Reply card visible — animation timing
- **code-expired · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's)
- **code-step · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); Focused input shows only a thin primary border; the prototype draws the D174 deep-purple ring (2px, offset) / visible halo around the focused field
- **code-step · phone** (minor) — Focused input shows only a thin primary border; the prototype draws the D174 deep-purple ring (2px, offset) / visible halo around the focused field
- **code-verifying · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); Spinner before 'Verifying…' (D88)
- **code-wrong · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); After the wrong code the boxes are cleared but none is focused; the prototype puts focus (purple ring) back on the first box
- **code-wrong · phone** (minor) — After the wrong code the boxes are cleared but none is focused; the prototype puts focus (purple ring) back on the first box
- **default · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); Focused input shows only a thin primary border; the prototype draws the D174 deep-purple ring (2px, offset) / visible halo around the focused field; Passkey hidden (D14)
- **default · phone** (minor) — Focused input shows only a thin primary border; the prototype draws the D174 deep-purple ring (2px, offset) / visible halo around the focused field
- **email-invalid · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); Passkey hidden (D14)
- **privacy-dialog · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's)
- **sending-code · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); Stable 'Continue' + spinner (D88)
- **terms-dialog · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's)

#### two-factor

- **code-incomplete · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's)
- **code-wrong · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); After the wrong code the boxes are cleared but none is focused; the prototype puts focus (purple ring) back on the first box
- **code-wrong · phone** (minor) — After the wrong code the boxes are cleared but none is focused; the prototype puts focus (purple ring) back on the first box
- **default · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); Focused input shows only a thin primary border; the prototype draws the D174 deep-purple ring (2px, offset) / visible halo around the focused field; Form block ~18px lower
- **default · phone** (minor) — Focused input shows only a thin primary border; the prototype draws the D174 deep-purple ring (2px, offset) / visible halo around the focused field
- **recovery-incomplete · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); Recovery field shows red edge without the focus ring; prototype keeps the field focused (purple ring) with the red hint
- **recovery-mode · desktop** (minor) — Hero headline wraps 'Every comment, story / and DM, answered.' — the prototype wraps 'Every comment, / story and DM, answered.' (the hero headline box is wider than the prototype's); Focused input shows only a thin primary border; the prototype draws the D174 deep-purple ring (2px, offset) / visible halo around the focused field (recovery field: plain ink border)
- **recovery-mode · phone** (minor) — Focused input shows only a thin primary border; the prototype draws the D174 deep-purple ring (2px, offset) / visible halo around the focused field (recovery field: plain ink border)

### Fixed after the final capture (22 states, commit b002c8d, not re-captured)

- Settings confirms (revoke key, cancel subscription, delete/leave workspace, cancel invite, remove member, remove passkey, revoke all devices, sign-out confirms) now open on Cancel/Keep, so Enter never runs a removal.
- Automations list shows a loading placeholder headline instead of "No automations are live yet" while loading.

### Not verifiable in this environment (pending)

- audience · empty · desktop — needs a connected Instagram account with zero contacts; capture account has none connected so it shows 'Connect Instagram first'
- audience · empty · phone — same as desktop: needs a connected account with zero contacts
- automations · health-filter-needs-attention · desktop — needs test data: no unhealthy automation seeded (built empty state is sensible)
- automations · health-filter-stopped · desktop — needs test data: no stopped automation seeded (built empty state is sensible)
- automations · notice-workspace-setup · desktop — needs test data: a non-admin member in an account-less workspace; built shows the admin 'Connect Instagram' empty state
- automations · row-menu · phone — not captured: capture click timed out (note: ⋯ is visible on phone cards in other shots, so the capture should be retried)
- broadcast-editor · schedule-confirm · desktop — prototype capture never reached the confirm (shows the 'Pick a time in the future' error); built confirm matches the confirm pattern
- broadcasts · empty · desktop — needs a connected Instagram account with zero broadcasts; capture account shows 'Connect Instagram first'
- broadcasts · empty · phone — same: needs a connected account with zero broadcasts
- connect-instagram · meta-login-step-1 · desktop — prototype-only simulated Meta login; the app redirects to facebook.com (not capturable)
- connect-instagram · meta-login-step-1 · phone — prototype-only simulated Meta login; not capturable
- connect-instagram · meta-login-step-2 · desktop — prototype-only simulated Meta login; not capturable
- connect-instagram · meta-login-step-3 · desktop — prototype-only simulated Meta login; not capturable
- connect-instagram · other-stage · desktop — prototype demo stage (callback opened in another browser); app has no equivalent capturable screen
- inbox · thread-unassigned · desktop — prototype shows an assigned thread with Not sent/Retry and Sending… messages; needs test data with an assigned conversation and failed/sending messages
- settings-api-keys · new-key-secret · desktop — capture stopped at the step-up code step; 'Copy your new key' dialog never reached (needs the mailbox code)
- settings-api-keys · new-key-secret · phone — capture stopped at the step-up code step (needs the mailbox code); built-only
- settings-audit-log · studio-plan · desktop — needs audit events in the test workspace (empty 'Nothing has changed yet' state shown)
- settings-audit-log · studio-plan · phone — needs audit events in the test workspace
- settings-billing · add-card · desktop — Stripe add-card flow not run in capture (no card added, no toast)
- settings-billing · add-card · phone — Stripe add-card flow not run in capture; built-only
- settings-billing · remove-card-confirm · desktop — needs a paid plan with a single card on file (test has two cards, so the ordinary remove dialog shows)
- settings-members · filter-admins · desktop — capture clicked Editor and no admin member is seeded
- settings-members · filter-admins · phone — capture clicked Editor and no admin member is seeded; built-only
- settings-profile · phone-settings-list · phone — capture artefact: built frame still shows the Discard changes sheet from the previous state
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
