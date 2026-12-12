# Screen: New automation

- Route: ORG/automations/create (ORG = /organization/:organizationSlug). A bottom sheet over the Automations list; the list stays rendered underneath. Closing returns to ORG/automations.
- Purpose: Pick where a new automation starts (place → trigger, or a ready-made recipe); picking a row creates a draft and opens the builder.
- Entry points: Top bar button "New automation" (desktop, `data-fw-topnew`, only on the list view); phone dock button "New automation" (`data-fw-docknew`); empty-list CTA "New automation"; Onboarding checklist item "Put an automation live". Switch mode: builder trigger card "Change" (when the trigger family has only one option) opens the same sheet to change the start of the draft being edited.
- Exit points: Pick a row → ORG/automations/:automationId/edit (builder with a new unsaved draft, status "Draft"). Close / Esc / backdrop / drag-down → ORG/automations. Switch mode pick → back to the builder with toast "Start changed. Your messages are kept."
- Access: Owner, Admin, Editor. Viewer: the prototype does not gate this sheet (no `canWrite()` check on `openTemplates`); hide the entry buttons for Viewer and send a direct URL to ORG/automations (assumed — not in prototype).
- Layout shell: App shell underneath; the sheet is a modal bottom sheet (`role="dialog"`, `aria-modal="true"`, aria-label "Choose what starts the automation").
- Breakpoints: desktop ≥ 768px · tablet 721–767px (mobile sheet height/drag rules, desktop rail layout) · mobile ≤ 720px (chips row layout) — the main app breakpoint is 767px.

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Backdrop (`data-fw-modalwrap`) | Dim layer | Fixed inset 0, z-index 75, bg rgba(20,12,40,.52), backdrop-filter blur(4px), flex align-items:flex-end, padding 0, `fw-fade` 200ms ease | Same | Click closes (`closeTemplates`); clicks inside the sheet stop propagation |
| Sheet | Grab handle, close button, header, places + list | Bottom-anchored, centred: width 100%, max-width 900px, height min(92dvh, 900px) (828px at 1440×900; top at y=72), bg var(--card), border 1px var(--line) (no bottom border), radius 28px 28px 0 0, shadow 0 -24px 70px rgba(20,12,40,.34), overflow hidden, flex column, padding 0 | Full width 390px, height 88dvh (743px at 390×844; top at y=101); `data-full="1"` → 100dvh, radius 0, padding-top env(safe-area-inset-top) | Fixed height so nothing jumps when switching tabs |
| Grab handle (`::before`) | Bar | Absolute top 9px centred, 42×4px, radius 3px, bg var(--faint), opacity .5, z-index 6 | 44×5px, top 8px; top 28px of the sheet is the drag zone | Decorative on desktop; interactive (drag/tap) on ≤ 767px |
| Close button (`data-fw-ib`) | Lucide `x` 17px | Absolute top 20px right 16px, 40×40, radius 12px, bg var(--line2), color var(--ink), no border, z-index 4; aria-label "Close"; tooltip "Close (Esc)" | 44×44, top 20px right 16px | Always visible |
| Header (`data-fw-sthead`) | h3 "New automation", lead line, search field | Flex wrap, gap 10px 18px, padding 24px 72px 16px 24px, border-bottom 1px var(--line2); height 85px. h3 Bricolage Grotesque 800 20px, letter-spacing -.04em, lh 1.15; lead 13px/1.4 var(--muted), margin-top 3px. Search on the right: flex 0 1 270px, min-width 200px, margin-left auto (270×40) | Padding 24px 64px 16px 16px; height 161px; lead wraps to 2 lines; search drops to its own row: flex 1 1 100%, margin-right -48px (356×48) | Lead: "For {handle}. Pick where it starts. You can change every step after." |
| Places nav (`data-fw-placenav`, `role="tablist"`, aria-label "Where it starts", aria-orientation vertical) | 7 place tabs | Left rail 204px wide, full remaining height, overflow-y auto, padding 12px 8px, gap 2px, border-right 1px var(--line2) | Horizontal chip row under the header: flex row, overflow-x auto, hidden scrollbar, padding 8px 16px, gap 6px, border-bottom 1px var(--line2), scroll-padding 0 16px; height 61px | On phones the selected chip is scrolled to the horizontal centre (instant on open, smooth on change) |
| Place pane (`data-fw-placebody`, `role="tabpanel"`) | Place header, note, recipes, scratch rows, search results, empty state | Width 694px (900−204−2), overflow-y auto, overscroll contain, padding 16px 20px 24px, gap 10px | Padding 16px 16px calc(20px + env(safe-area-inset-bottom)); scrolls vertically | aria-label = place name, or "Search results" while searching |

## Data display

Primitive: list (one column of row buttons, `data-fw-strow`), grouped by headings.

| Field | Value |
| ----- | ----- |
| Grid | 1 column (`grid-template-columns:minmax(0,1fr)`), gap 6px; same on mobile |
| Anatomy | Row button: flex, align centre, gap 13px, min-height 62px (mobile 64px, padding 10px 12px), padding 8px 12px, border 1px var(--line), radius 16px, bg var(--card), text-align left. Order: sticker 32×32 (recipes: from recipe data) radius 11px, bg = place colour, icon 16px #1E1730, rotate −5deg (even index) / 4deg (odd) → main column (gap 3px): title 15px/700/1.25 (+ badge) → path line 12.5px/1.4 var(--muted) → chevron `chevron-right` 16px var(--faint) |
| Meta line | Path steps joined by "→" (CSS `\2192`, margin 0 7px, var(--faint)), e.g. "Post → Their word → Your message". Built as: [source label] + ["Their word" only for keyword triggers] + ["Your message"] |
| Badges | "Most used" (first recipe; DM Mono 9.5px/500, uppercase, letter-spacing .06em, padding 0 8px, lh 18px, radius 20px, bg var(--butter), #1E1730). "Beta" (bg var(--lilac)) when a trigger is flagged beta — none are flagged in the data |
| Truncation | Title and path wrap (no ellipsis); on mobile the badge wraps under the title (observed). Place tab names: nowrap + ellipsis |
| Actions | Whole row is one button; click / Enter / Space picks it. aria-label: tiles "{name}. {long}. {short}"; recipes "{title}. {desc}" |
| Mobile | Same rows full width (356px at 390) |
| Pagination | n/a — max 6 rows per place, 18 triggers total |

### Places (tab order = keys 1–7; first load = "Reel or post")

| Key | Tab label | Pane title | Pane description | Lucide icon | Colour | Count |
| --- | --------- | ---------- | ---------------- | ----------- | ------ | ----- |
| 1 | "Reel or post" | "Reel or post on your profile" | "Includes reels you boost as ads" | image | #CDBDFF | 2 |
| 2 | "Collabs" | "Collabs" | "Comments on posts you made with another creator." | users | #BFD9FF | 1 |
| 3 | "Stories" | "Stories" | "Replies to your stories, mentions and reposts." | camera | #FFC2D4 | 3 |
| 4 | "Live" | "Live" | "Comments while you are live." | radio | #FFE58A | 1 |
| 5 | "Ad" | "Ad (not on your profile)" | "Comments on ads that aren't on your profile, and messages from them." | target | #FFD3A8 | 2 |
| 6 | "DMs" | "DMs" | "Messages people send to your inbox." | mail | #B4EBCB | 6 |
| 7 | "Other" | "Other" | "Tags you add or remove, and new followers." | tag | #E4DDF7 | 3 |

Tab (desktop rail): flex, gap 10px, width 100%, min-height 40px (rendered 187×48), padding 8px, radius 12px, border 1.5px transparent; icon tile 30×30 radius 10px place colour, icon 15px #1E1730; label 13.5px/700 nowrap ellipsis; count pill right (DM Mono, bg var(--line2), var(--muted); selected: bg rgba(30,23,48,.12), #1E1730). Description line hidden in the sheet. Selected: border var(--hard), bg color-mix(place colour 55%, var(--card)), text #1E1730. Mobile chip: width auto, min-height 44px, padding 4px 12px, radius 22px, border var(--line) (selected var(--hard)), icon tile 26×26, count + description hidden.

Place pane header: sticker 40×40 radius 13px place colour, icon 18px, rotate −4deg + title Bricolage 800 19px −.02em lh 1.15 + description 13px var(--muted). Place note (Collabs, Live, Ad only): box padding 8px 12px, radius 12px, bg color-mix(#FFE58A 30%, var(--card)), 12.5px/1.4, Lucide `circle-alert` 14px.

### Rows per place (order as shown)

| Place | Section | Row title | Path | aria short text |
| ----- | ------- | --------- | ---- | --------------- |
| Reel or post | "Ready-made automations" | "Send a link when they comment" + "Most used" | Comment → Hello + button → Your link | "They comment your word on a post or reel and the link lands in their DMs." |
| Reel or post | Ready-made | "Grow followers from comments" | Comment → Follow check → Your link | "They comment, follow you, then get what you promised." |
| Reel or post | Ready-made | "Collect emails from comments" | Comment → Ask for email → Your freebie | "They comment, share their email, then get the freebie." |
| Reel or post | "Start from scratch" | "Post or reel comment" | Post → Their word → Your message | "They comment on a reel, carousel or photo post. Any post, your next one, or one you pick." |
| Reel or post | Scratch | "@mention" | Caption → Their word → Your message | "They @mention you in a caption or comment. When someone tags your account in a post caption or a comment" |
| Collabs | (no section heads) | "Collab comment" | Collab → Their word → Your message | "They comment on a collab post. Collab posts you own, with the co-author shown" |
| Stories | Ready-made | "Reply to story replies" | Story reply → Your message | "They answer your story with your word and get a DM back." |
| Stories | Scratch | "Story reply" | Your story → Their word → Your message | "They reply to your story. Any story, or one you pick." |
| Stories | Scratch | "Story mention" | Their story → Your message | "They mention you in their story. Thank them when they tag you" |
| Stories | Scratch | "Story repost" | Their story → Your message | "They share your post to their story. Thank people who repost you" |
| Live | — | "Live comment" | Live → Their word → Your message | "They comment on your Live. Reply while you are live" |
| Ad | — | "Ad comment" | Sponsored → Their word → Your message | "They comment on your ad. Comments under paid posts" |
| Ad | — | "Ad: Send message" | Sponsored → Your message | "They tap Send message on your ad. Click-to-message ads" |
| DMs | — | "DM keyword" | Inbox → Their word → Your message | "They DM you a word. A word or phrase they send you." |
| DMs | — | "First message" | First time → Your message | "They write to you for the first time. One welcome, once per person" |
| DMs | — | "Your post sent to you" | Inbox → Your message | "They send you one of your posts. When a post is shared to you" |
| DMs | — | "Starter question" | New chat → Your message | "They tap a starter question. Questions shown in a new chat" |
| DMs | — | "Link or QR code" | Link → Your message | "They open your link or QR code. One link per campaign" |
| DMs | — | "No other automation answered" | No match → Your message | "No other automation answered them. A catch-all reply" |
| Other | — | "Tag added" | Audience → Your message | "A tag is added to them. Start from a tag" |
| Other | — | "Tag removed" | Audience → Your message | "A tag is removed from them. Start when a tag comes off" |
| Other | — | "New follower" | Follow → Your message | "They follow you. Welcome each new follower" |

Section heads ("Ready-made automations", "Start from scratch") appear only on Reel or post and Stories: 12.5px/700 var(--muted), margin-top 6px / 10px.

### What picking a row does

| Row | Draft created |
| --- | ------------- |
| "Send a link when they comment" | Comment trigger, follow check off |
| "Grow followers from comments" | Comment trigger, follow check on |
| "Collect emails from comments" | Comment trigger, follow check off, ask for email on |
| "Reply to story replies" | Story reply trigger, follow check off |
| Scratch row without sub-type (Post or reel comment, Story reply, DM keyword) | Fresh draft of that type; follow check on for non-DM types; opening message "Hey there! So happy you're here — thanks for your interest 👋\nTap below and I'll send the link in a sec ✨" with button "Send me the link"; 3 random public replies |
| Scratch row with sub-type | Fresh draft of the base type + sub-type; keyword mode "any" for triggers without keywords; "Starter question" prefills "What are your prices?", "Where do you ship?" (exact match); welcome/fallback/follow/tag rows turn the opening message off |

All picks: sheet closes, view → builder, status "Draft", name empty, nothing saved until the user saves/goes live. Ad rows are pickable even without ads access; the builder then blocks Go live with "Allow ads access to start from an ad" (ads access = `metaAds`, granted via Meta in the builder; toast "Back from Meta. Ads access allowed: {n} ad accounts found.").

Related, not in the sheet: "Worth adding next" section on the Automations list (h2 22px) — "Ways to start a conversation you are not using yet on {handle}." — up to 3 dashed cards; clicking one creates the draft directly (same as picking the matching row here) without opening the sheet.

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | tplQ | search input (`type="search"`) | aria-label "Search triggers" (no visible label; Lucide `search` 16px at left 13px) | "Search every way to start" | — | No | None. Default "" on every open. Filters on each keystroke (no debounce): trimmed, lower-cased substring match against "{place name} {row title} {long text} {short text}". No max length in prototype (assume 100 chars — assumed) |

- Field style: width 100%, min-height 40px (mobile 48px, radius 14px), padding 8px 12px 8px 36px, border 1.5px var(--line), radius 12px, bg var(--paper), 14px, outline none; focus shows the global ring 2px var(--pri-deep), offset 2px.
- While a query is set: place tabs all unselected, place header/note/recipes hidden, results grouped by place with a head (11×11 swatch radius 4px in place colour + place name in var(--ink) + description weight 500), pane aria-label "Search results". Clicking a tab or pressing 1–7 clears the query.
- Error display: n/a — no invalid input; zero matches shows the empty state.
- Submit: n/a — picking a row is the action.
- Loading: none in prototype; picking is instant. Production: if creating the draft needs a request, show the row's chevron as a 16px spinner and ignore further clicks (assumed — not in prototype).
- Success: navigate to the builder (switch mode: toast "Start changed. Your messages are kept.").
- Dirty-state guard: none — closing discards the query and place.

### Interactive states

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| Row (`data-fw-strow`) | border var(--line), bg var(--card) | border var(--ink), bg var(--line2), chevron var(--ink) + translateX(3px), 150ms ease | same as hover + 2px var(--pri-deep) ring offset 2px | no change | n/a — never disabled | n/a (see Forms) |
| Place tab / chip | transparent (mobile: var(--line) border) | bg var(--line2) (selected keeps its fill) | 2px var(--pri-deep) ring | selects | n/a | n/a |
| Close | var(--line2) bg | tooltip "Close (Esc)" | ring | closes | n/a | n/a |
| Search | var(--paper), 1.5px var(--line) | none | ring 2px var(--pri-deep) | — | n/a | n/a |

## Popups

| Field | Value |
| ----- | ----- |
| Shape (desktop) | Bottom sheet anchored to the bottom edge, centred, max-width 900px, height min(92dvh, 900px), rounded top corners 28px |
| Shape (mobile) | Bottom sheet, full width, 88dvh ("tall"); drag/tap the handle to go full height (100dvh, square corners) |
| Trigger | "New automation" buttons (see Entry points); builder "Change" in switch mode |
| Size | 900×828 at 1440×900; 390×743 at 390×844 (full: 390×844) |
| Dismiss | Backdrop click, Esc, close button, phone drag down > 120px from tall height. Handle gestures (≤ 767px, top 28px of the sheet, not on buttons/inputs): tap (< 6px move) toggles tall/full; drag up > 24px → full; drag down > 24px from full → tall; drag down > 120px from tall → close |
| Header | Title "New automation" top-left, lead under it, search right (desktop) / below (mobile), close top-right |
| Footer | n/a — no footer; each row is its own action |
| Multi-step | No (place tab → row; picking opens the builder) |
| Initial focus | Search input (observed in prototype). Focus is trapped in the sheet (global Tab trap); on close focus returns to the "New automation" button (assumed) |

Keyboard: Tab order = close → search → place tabs (1–7) → rows top to bottom. Keys 1–7 switch place (and clear the search) only when focus is not in an input/textarea/select — since the search has focus on open, press Tab first (in the prototype "5" typed into the search). In the search: ArrowDown → first visible row, ArrowUp → last row. On a row: ArrowDown/ArrowUp move one row (scrollIntoView nearest), ArrowUp on the first row → back to search, Home/End → first/last row. Enter/Space picks the focused row. Esc closes (nested overlays close first).

## Multi-step flow

- Steps (ordered): n/a — single choice; the builder is a separate screen (see automation-builder).
- **Sequence varies by input?** No.
- Progress indicator: n/a — single step.
- Navigation: n/a — no back/next.
- Per-step validation: n/a — nothing to validate.
- Edit mode: Switch mode (from the builder): lead "Change the start for {handle}. Pick where it starts. You can change every step after."; opens on the place of the current trigger; picking keeps the messages, changes the trigger, closes the sheet, toast "Start changed. Your messages are kept."

## Preview / animated panels

| Field | Value |
| ----- | ----- |
| Surfaces | n/a — no preview in the sheet (the builder has it) |
| Switching | n/a — no preview |
| Surface per input type | n/a — no preview |
| Frame sequence | n/a — no preview |
| Frame durations | n/a — no preview |
| Progressive reveal | Rows stagger in (see Motion) |
| Static fallback | n/a — no preview |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Close | x | 17px | Yes (aria-label "Close") |
| Search | search | 16px | No (aria-hidden) |
| Row chevron | chevron-right | 16px | No |
| Place tabs | image, users, camera, radio, target, mail, tag | 15px (header 18px) | No (label next to it) |
| Place note | circle-alert | 14px | No |
| Recipe stickers | megaphone, user-plus, mail, camera | 16px | No |
| Trigger stickers | image (Post), hash (@mention), users (Collab), camera (Story reply), heart (Story mention), arrow-right (Story repost, Your post sent to you), radio (Live), target (Ad comment), megaphone (Ad: Send message), mail (DM keyword), message-circle-heart / smiling chat bubble (First message), text / align-left (Starter question), compass (Link or QR code), brush-cleaning (No other automation answered), tag (Tag added/removed), user-plus (New follower) | 16px | No |

Library: Lucide (stroke 2) · Weight: regular. FW_IC custom glyph "hello" (chat bubble with smile) and "broom" have no exact Lucide match — nearest names given.

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Backdrop | opacity 0→1 + translateY 6px→0 (`fw-fade`) | 200ms | ease |
| Sheet open | translateY(100%)→0 (`fw-slideup`) | 340ms | cubic-bezier(.2,.8,.2,1) |
| Rows | opacity 0→1, translateY 8px→0 (`fw-rowin`), delay 140ms + i×20ms (recipes i = 0–3; scratch rows i = 3–14) | 320ms | cubic-bezier(.2,.8,.2,1) |
| Row hover | border-color, background; chevron transform/colour | 150ms | ease |
| Sheet tall ↔ full (phone) | height, border-radius | 250ms | cubic-bezier(.2,.8,.2,1) / ease |
| Chip scroll (phone) | scrollLeft to centre selected chip | browser smooth scroll | — |
| Close | none (unmounts instantly) | 0ms | — |

Reduced-motion: sheet slide, row stagger, chevron transition and height transition are removed (`animation:none`, `transition:none`); chip scroll still happens.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Sheet | n/a in prototype (static catalogue). Production: catalogue is static client data, no fetch | n/a — every place has ≥ 1 row | n/a — no network on open |
| Search results | n/a — client-side filter | "Nothing matches" (Bricolage 800 18px) + "Nothing starts an automation with “{query}”. Try a shorter word." (13.5px var(--muted)), padding 40px 12px, centred | n/a |
| Picking a row | instant navigation | n/a | Production: if the draft cannot be created, keep the sheet open and toast "Couldn't start the automation. Try again." (assumed — not in prototype) |
| No Instagram account connected | lead reads "For this account. …" | n/a | n/a |
| Offline | Static catalogue still works; draft creation per builder rules (assumed) | n/a | n/a |

## Copy

| Key | Exact string |
| --- | ------------ |
| dialog.aria | "Choose what starts the automation" |
| title | "New automation" |
| lead | "For {handle}. Pick where it starts. You can change every step after." |
| lead.switch | "Change the start for {handle}. Pick where it starts. You can change every step after." |
| lead.noAccount | "this account" (replaces {handle}) |
| search.placeholder | "Search every way to start" |
| search.aria | "Search triggers" |
| nav.aria | "Where it starts" |
| pane.searchAria | "Search results" |
| close.aria / tip | "Close" / "Close (Esc)" |
| section.recipes | "Ready-made automations" |
| section.scratch | "Start from scratch" |
| badge.top | "Most used" |
| badge.beta | "Beta" |
| step.word | "Their word" |
| step.message | "Your message" |
| note.collabs | "Collab posts you own work like any post. On posts the other creator owns, only the post's owner can automate its comments (Meta rule)." |
| note.live | "Messages go out only during the Live." |
| note.ads | "Any ad works: each comment carries its ad. Reels you boost as ads start from Reel or post on your profile." |
| empty.title | "Nothing matches" |
| empty.body | "Nothing starts an automation with “{query}”. Try a shorter word." |
| toast.switch | "Start changed. Your messages are kept." |
| builder.adsBlock | "Allow ads access to start from an ad" |
| list.ideas.title | "Worth adding next" |
| list.ideas.sub | "Ways to start a conversation you are not using yet on {handle}." |

Place, row and path strings: see the tables in Data display (verbatim).

## Notes

- Prototype-only: state `tplAll` / label "Something else? See all {n} ways to start" / "← Back to the ready automations" and the recipe hover tip (`tplTip`) and chat-scene previews are computed but not rendered in this sheet — do not build them.
- Numbers: counts are plain integers (en). No dates or currency on this screen.
- Roles: no role variants in the prototype beyond the Viewer gap noted under Access.
