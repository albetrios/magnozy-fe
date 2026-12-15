# Screen: Automations

- Route: /organization/:organizationSlug/automations (ORG/automations)
- Purpose: Home of the app. Lists every automation for the current Instagram account, shows health problems, and lets the user filter, sort, search, toggle live, duplicate, delete, or start a new automation.
- Entry points: After sign-in / onboarding / invitation; top nav "Automations" (Lucide `zap`, count pill); logo; "Back to automations" on status pages; closing the builder.
- Exit points: Row click → ORG/automations/:automationId/edit. "New automation" → ORG/automations/create (sheet, see new-automation.md). Problem fix buttons → builder / connect flow. Idea tiles → create flow preset to that trigger.
- Access: All roles can view. Owner/Admin/Editor can create, edit, toggle, duplicate, delete and fix problems. Viewer: read-only — problem fix buttons hidden (`canFix = canWrite`); write actions show toast "Viewers can look at automations and audience, but not change anything." (assumed for list actions — the string exists in the prototype). Business reconnect banner "Reconnect" button: Owner/Admin only.
- Layout shell: App shell (top bar with identity button, centre nav, avatar; phone: bottom dock with centre "+" button). See shell.md.
- Breakpoints: desktop ≥ 1181px · tablet 768–1180px (narrower row columns) · mobile ≤ 767px

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Hero | h1 status sentence with two highlight marks; sub line; decorative floating tiles (right) | h1 Bricolage 800 ≈56px, two lines; float tiles (msg-circle #CDBDFF, target #FFC2D4, zap #FFE58A, send #B4EBCB) on the right, aria-hidden | h1 ≈28px, 3 lines; float tiles hidden | Mark 1 bg #B4EBCB, mark 2 bg #FFE58A |
| Getting started (after onboarding only) | Section "Getting started", "{done} of 4 done", progress bar, 4 checklist buttons, "Show me around", close | Card, items in a row/grid | Stacked items | See table below |
| Problems banner (`role="region"`, aria-label "Automation problems") | Icon tile, title "{n} automations need you", close (×), one row per problem | Card with 1.5px #FFE58A-ish amber border (var(--butter) hard), radius 20px; rows: status pill · "{automation}: {text}" + detail · fix button right | Rows stack: pill, text, full-width fix button (min-h 48px) | Hidden when zero problems or dismissed |
| Business reconnect banner | Octagon-alert tile, "Side Project needs reconnecting", body, "Reconnect" | Card row | Stacked | Only when a Meta business is signed out |
| Control rail | Status dropdown, Health icon-select, Sort icon-select, Search, "New automation" CTA | One row: dropdown 132px, two 44×44 icon buttons left; search 300px + CTA right | Search full width only; filters move above the list (assumed); "New automation" moves to the dock "+" | — |
| List | Automation rows | Grid rows, gap 8px | Card-like rows, swipeable | Each row `fw-rise` with 40ms stagger |
| Worth adding next | Heading, sub, up to 3 idea tiles | 3-column grid | 1 column | Hidden while searching, loading or with zero automations |
| Empty state | Icon, title, sub, button | Centred block | Same | Replaces the list |

## Data display

Primitive: table-like rows (CSS grid rows; collapse to cards on mobile)

| Field | Value |
| ----- | ----- |
| Columns (ordered) | thumb · name (+ meta) · summary (trigger bubble → message) · stats (runs, followers, tapped) · status pill · ⋯ menu |
| Column widths | ≥ 1181px: 44px / minmax(200px,1fr) / minmax(0,1.25fr) / 160px / 96px / 40px, gap 18px. 768–1180px: 44px / minmax(160px,1fr) / minmax(0,1fr) / 140px / 96px / 40px, gap 14px. Narrow tablet: areas "thumb name status more" / "stats" / "sum" |
| Sortable | Via Sort control only: "Newest" (default, updated desc), "Name" (A–Z localeCompare), "Last triggered" (most recent first) |
| Row height | min 72px, padding 12px 16px, radius 20px, border 1px var(--line), bg var(--card) |
| Row click | Whole row (`role="button"`, tabindex 0, aria-label "Edit automation: {name}") opens the builder; Enter/Space too |
| Row actions | ⋯ button (aria-label "More actions for {name}", tooltip "More actions") opens a popover menu: "Pause" / "Resume" / "Go live" (Lucide `pause`/`play`), "Duplicate" (`copy`), separator, "Delete" (`trash-2`, danger) |
| Selection | none |
| Mobile behaviour | Collapse to cards: areas "thumb status more" / "name" / "sum" / "stats", padding 12px 16px 14px. Swipe left reveals two actions (168px): Live toggle (green "Go live"/"Resume" or "Pause") and Delete (red). Swipe locks horizontally after 8px movement with |dx| > 1.2·|dy|; over-drag damped ×0.3; snap 220ms cubic-bezier(.2,.8,.2,1); tapping elsewhere closes |
| Pagination | none — all automations of the account render (no limit in prototype; recommended virtualise > 100, assumed) |

Row anatomy:
- Thumb 44px: post thumbnail (gradient) with tiny badge (`play` reel / `clock` story / `image` post) for comment/story automations; otherwise a 44px sticker tile by type (comments #CDBDFF, stories #FFC2D4, DMs #B4EBCB, ads #FFE58A, tags #BFD9FF).
- Name: 15px/700 single line ellipsis. Meta: "{where} · Updated {ago}", where = "Comments on any post" / "Comments on your reel|post" / "Replies to your story" / "DMs you" / trigger-specific context (e.g. "First message from them"). Health pill "Needs attention" (#FFE58A/#5C4300) when degraded. Stopped rows add a reason line.
- Summary: keyword bubble (trigger colour) e.g. “link” or “price” (keywords quoted, joined with " or ") → wire → message summary with first button title (e.g. "Get the guide") → Lucide `info` button (tooltip shows the first message, "+{n} more" when several; "No message written yet"). Extra chips: "Shares a word with another live automation" (warning #FFE58A), "{n} versions", "{n} messages", "Only between dates", "{n} ways in", "Answers anything".
- Stats (DM Mono numbers over 11px labels): runs ("0", "642", "1.3k", "4.9k"), followers ("+38", "—" when no follow step), tapped ("51%", "—" when not live or 0 runs). aria-label "{runs} runs, {n} followers gained | no follow step, {p}% tapped | no taps yet".
- Status pill: Live (bg #D6F5E3, text #0E7A4B, dot #0E7A4B with `fw-livepulse` 1800ms), Paused (#FFE58A / #5C4300, dot #1E1730), Draft (outline lilac, hollow dot 1.5px #1E1730), Stopped (#FFC2D4 / #7A1639, Lucide `octagon-alert`).
- Relative time format (en, local timezone): "just now", "{n}m ago", "{n}h ago", "{n}d ago".

Default filters: Status "All", Health "Any", Sort "Newest", search "". Counts in the Status dropdown: All {n}, Live, Paused, Drafts, Stopped (Stopped item only shown when > 0 or selected).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Status filter | dropdown button + menu (`menuitemradio`) | aria-label "{label}, {count}" | — | Clear (×) button "Show all" when not All | — | Options All / Live / Paused / Drafts / Stopped; default All |
| 2 | Health filter | native select in a 44×44 icon button (Lucide `heart-pulse`) | aria "Health filter, {value}"; tooltip "Health: {value}" (+ " · some need you" when problems exist) | — | Dot: lilac when set, red alert dot when problems exist and filter is Any | — | Any (default) / Healthy / Needs attention / Stopped |
| 3 | Sort | native select in icon button (Lucide `arrow-up-down`) | aria "Sort by, {value}"; tooltip "Sort: {value}" | — | Dot when not Newest; value shown next to icon | — | Newest (default) / Name / Last triggered |
| 4 | Search | text input with Lucide `search` | aria-label "Search automations" | "Search automations" | — | no | Case-insensitive substring on name, live on input (no debounce), no max |
| 5 | New automation | CTA | "New automation" (Lucide `plus`) | — | — | — | #FFE58A, 1.5px var(--hard) border, shadow 2px 2px 0 var(--hard), radius 14px, min-h 44px |

- Error display: toasts.
- Submit: n/a — filters apply instantly.
- Loading: skeleton list (below).
- Success: toasts per action (below).
- Dirty-state guard: n/a.

### Actions and confirmations

| Action | Flow | Toast |
| ------ | ---- | ----- |
| Go live (Draft) | If incomplete: dialog "“{name}” can't go live yet" / "{reason}. Open it in the editor to finish it, then go live." / "Open in editor" · "Not now". If plan lapsed: toast "Your {plan} plan has lapsed. Update your card to switch automations on." Else dialog (Lucide `zap`) "Go live with “{name}”?" / "It starts answering real people straight away." / "Go live" | "Automation is live" (first ever: "Your first automation is live 🎉" + confetti) with Undo |
| Resume (Paused) | Dialog "Resume “{name}”?" / same body / "Resume" | "Automation resumed" + Undo |
| Pause (Live) | Danger dialog (Lucide `pause`) "Pause “{name}”?" / "It stops answering new comments and messages straight away. Some people are part-way through it and have follow-up messages on the way." / checkbox "Keep sending follow-ups already on the way" (default on) / "Pause" · "Cancel" | "Paused. Follow-ups already on the way still go out" or "Paused. Follow-ups on the way are cancelled" + Undo |
| Duplicate | Creates "{name} (copy)" as Draft at top, opens it in the builder with the name selected | "Copy created as a draft" |
| Delete | Danger dialog "Delete {name}?" / "It stops replying straight away. You can undo this for a few seconds. The people it collected stay in your audience." / "Delete automation" · "Keep automation" | "Automation deleted" + Undo → "Automation restored" |
| Problem fix | "Retry failed" / "Choose another post" (opens builder post picker) / "Reconnect" (connect flow) | per fix |
| Hide problems | × collapses banner (260ms) | "Hidden. Problems still show on each card and in the editor." |

Toggling is rate-limited per automation (lock); a blocked toggle shows the remaining-time toast.

### Interactive states

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| Row | border var(--line) | border var(--ink) 30% + soft shadow (≥ hover devices) | 2px var(--pri-deep) ring | — | n/a | skeleton |
| ⋯ / icon buttons (44×44 / 40×40) | transparent, var(--muted) | bg ink 8%, color ink | ring | menu open = aria-expanded | n/a | n/a |
| Status dropdown | 1px var(--line), radius 14px | bg var(--line2) | 0 0 0 2px card + 0 0 0 4px var(--pri-deep) | menu open | n/a | n/a |
| New automation CTA | butter + hard shadow | no transform | 2px var(--fw-link) outline offset 3px | — | Viewer: hidden or toast (assumed) | n/a |
| Fix button | var(--pri), min-h 40px, radius 12px, 13.5px/600 | brightness | ring | — | hidden for Viewer | n/a |

## Popups

| Field | Value |
| ----- | ----- |
| Shape (desktop) | ⋯ menu and Status menu: popover anchored below the button. Confirmations: centered dialog (alertdialog) |
| Shape (mobile) | Menus: same popover (row actions also via swipe). Confirmations: bottom sheet with grab handle |
| Trigger | ⋯ button, Status button, toggle/delete actions |
| Size | Menu min-width 200px (assumed); dialog max-width 440px (assumed) |
| Dismiss | Menu: outside click, Esc (focus back to ⋯), Tab closes. Dialog: Esc, overlay, Cancel |
| Header | Dialog: icon tile + title; body text |
| Footer | Secondary left, primary right (primary red for Pause/Delete) |
| Multi-step | no |
| Initial focus | Menu: first item. Dialog: primary button (assumed) |

## Multi-step flow

- Steps (ordered): n/a — list screen.
- **Sequence varies by input?** no.
- Progress indicator: Getting-started bar only.
- Navigation: n/a.
- Per-step validation: n/a.
- Edit mode: n/a.

## Preview / animated panels

| Field | Value |
| ----- | ----- |
| Surfaces | n/a — rows show static conversation summaries |
| Switching | n/a |
| Surface per input type | n/a |
| Frame sequence | n/a |
| Frame durations | n/a |
| Progressive reveal | Rows rise in with 40ms stagger |
| Static fallback | Reduced motion: no rise, no live pulse |

### Getting started card

Items (done state = green check 24px circle; pending = 1.5px dashed var(--faint) circle): "Connect Instagram" / "Your account is in"; "Put an automation live" / "One is answering now" | "Your first one is one tap away"; "Answer from the Inbox" / "See chats that need a person"; "Invite a teammate" / "Share the work". Count "{n} of 4 done". Buttons "Show me around" (starts coach marks) and × "Hide getting started" → toast "Getting started hidden. It's in Help any time." Item min-height 60px, radius 16px.

### Worth adding next

Sub: "Ways to start a conversation you are not using yet on {handle}." Up to 3 tiles from this priority order, skipping triggers already used: Their first ever message — "Greet everyone the first time they write, once."; No other automation answered — "Nobody is left without a reply."; They mention you in their story — "Thank people who tag you in their story."; They open your link or QR code — "One link or QR code per campaign."; They tap a starter question — "Tappable questions when a chat opens."; They tap your ad — "Answer people who tap your ad."; They comment on your Live — "Reply while you are live."; They send you your post — "Reply when your post is sent to you."; Someone replies to your story — "Answer replies to your stories."; Someone comments — "Send a DM when someone comments."; Someone sends you a DM — "Answer a word people message you."; They comment on your ad — "Answer comments under your ads." Tile: sticker 38×38 radius 13px (rotate −5/4deg) + title + why.

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Health select | Lucide `heart-pulse` | 17px | yes (aria) |
| Sort select | Lucide `arrow-up-down` | 17px | yes |
| Search | Lucide `search` | 15px | no |
| New automation | Lucide `plus` | 17px | no |
| Row info | Lucide `info` | 16px | yes |
| ⋯ | Lucide `ellipsis` | 18px | yes |
| Menu items | Lucide `pause` / `play`, `copy`, `trash-2` | 15px | no |
| Problems tile | Lucide `circle-alert` | 18px | no |
| Stopped | Lucide `octagon-alert` | 18px | no |
| Close banner | Lucide `x` | 16px | yes |
| Type stickers | Lucide `megaphone`, `camera`, `mail`/`send`, `target`, `tag`, `user-plus` | 14–18px | no |
| Post badge | Lucide `play` / `clock` / `image` | 10px | no |

Library: Lucide · Weight: 2px stroke

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Row entry | `fw-rise` + 40ms × index delay | 350ms | ease |
| Row hover | border-color, box-shadow | 150ms | ease |
| Live dot | box-shadow pulse | 1800ms infinite | ease-out |
| Problems banner hide | height/padding/opacity → 0 | 260ms | cubic-bezier(.2,.8,.2,1) |
| Swipe snap | transform | 220ms | cubic-bezier(.2,.8,.2,1) |
| Skeleton shimmer | background-position | 1400ms infinite | ease |
| Filter pill | background, color | 180ms | ease |

Reduced-motion: all animations 0.01ms; swipe snaps instantly; banner hides instantly.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| List | `role="status"` aria-label "Loading automations": 3 skeleton rows (name bars 210/170/240px, lines 34%/28%/38% and 46%/38%/52%) | No automations: "Nothing is answering yet" / "Pick a ready-made automation and it starts replying in about a minute." + CTA "New automation". Filtered: "No automations match" (search) / "Nothing is live yet" / "Nothing is paused" / "No drafts in progress" / "Nothing is stopped" / "Nothing matches that health filter" with sub "Nothing here right now. Show everything, or try another search." + "Show all automations" | Load fails → inline "Couldn't load automations." + "Try again" (assumed — not in prototype) |
| Hero | n/a | Zero live: "No automations are live yet." | n/a |
| One item | Single row; ideas still shown | — | — |
| Account not connected | n/a | Workspace notice "This workspace is still being set up" / "Automations start replying once an admin connects an account." | n/a |
| Plan lapsed | Notice "Your {plan} plan has lapsed" / "Automations are paused. Update your card, or move to Free, to switch them back on." + "Update card" | — | — |

Hero copy: "{n} automations" (mark) + "are answering for you." / "is answering for you." (1) / "are live yet." (0, with "No automations") + "{runs} runs" (mark, "1 run") + "so far." Sub: "{handle} has {followers} followers. Each card shows what people send and what magnozy sends back." (without insights: "Each card shows what someone sends {handle} and what magnozy sends back.")

## Keyboard + focus

- Tab order: identity → nav → (getting started) → problems rows → status dropdown → health → sort → search → New automation → rows (each: row → info → ⋯) → ideas.
- Rows: Enter/Space opens. Menus: Arrow keys move, Esc closes and refocuses ⋯, Tab closes.
- Initial focus: none (page load); focus not moved.

## Copy

| Key | Exact string |
| --- | ------------ |
| problemsTitle | {n} automations need you / 1 automation needs you |
| problem1 | Messages failing: 12 in the last 24 h — Instagram turned these replies down during a short outage. Retrying sends them again. — Retry failed |
| problem2 | The post this automation listens to was deleted — Nobody gets a reply until you choose another post. — Choose another post |
| problem3 | Instagram account needs reconnecting — Instagram signed magnozy out of @nora.studio. Reconnect to keep replying. — Reconnect |
| bizBanner | Side Project needs reconnecting — Meta signed magnozy out of Side Project, so {handles} stopped replying. Reconnect once to fix every account in it. — Reconnect |
| search | Search automations |
| new | New automation |
| ideasHead | Worth adding next |
| statsLabels | runs · followers · tapped |
| sends | magnozy sends |

## Notes

- "Loading, automation list" in the gallery is prototype-only access to the skeleton (2400ms).
- A type filter chip row ("All types", Comments, Stories, DMs, Ads, Tags, New followers) exists in code but is switched off (`lsHasTypes: false`) — do not build.
