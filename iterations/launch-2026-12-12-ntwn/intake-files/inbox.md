# Screen: Inbox

- Route: /organization/:organizationSlug/inbox (+ /organization/:organizationSlug/inbox/:conversationId opens that conversation)
- Purpose: Team inbox for Instagram DMs — read what automations said, take a chat, and reply inside Instagram's 24-hour window.
- Entry points: Main nav "Inbox" (top nav desktop / bottom dock mobile); "Open chat" in contact detail; "Open chat" on a broadcast-report recipient row; direct link to a conversation id.
- Exit points: "View in Audience" → contact-detail dialog over audience; back arrow (mobile) → conversation list; any main-nav item.
- Access: all workspace roles. Owner/Admin/Editor = read + take/release + reply + react + attach + retry. Viewer = read-only (no composer, no Take, no react; swipe "Take" shows toast "Viewers can read conversations but can't take them").
- Layout shell: app shell (top nav desktop, bottom dock mobile; dock hidden while a conversation is open on mobile)
- Breakpoints: desktop ≥768px (two-pane) · tablet 768–1023px (two-pane, list column `minmax(0,360px)`) · mobile ≤767px (single pane: list page ↔ full-screen thread)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Page frame | `data-fw-fill` wrapper | max-width 1380px, centred, fade-in `fw-fade .3s ease` | full width | — |
| Tools bar (`role="toolbar"`, aria-label "Inbox tools") | Conversation filter dropdown (left), search field (right) | flex row, gap 12px, padding 16px 0 12px; search `flex:0 1 300px`, min-width 190px, `margin-left:auto` | search moves first (order −1) at 100% width, input min-height 48px, radius 14px, padding-left 36px; filter button below, min-height 44px; gap 8px | Filter = dropdown button "All 9 ⌄" with red dot when unread > 0 |
| Inbox card | 2-column grid: list (`minmax(0,360px)`) + thread (`1fr`) | height `min(720px, calc(100dvh - 140px))` (in app frame `calc(100dvh - 250px)`), min-height 460px, `var(--card)` bg, 1px `var(--line)` border, radius 24px, overflow hidden | grid collapses; card chrome removed (transparent, no border); list becomes a page of cards | — |
| Conversation list (`section aria-label="Conversations"`) | rows, empty state | scrolls inside card (`overflow-y:auto; overscroll-behavior:contain`), right border 1px `var(--line)` | flows in page scroll, cards stacked gap 12px | sort: most recent last message first |
| Thread header | back (mobile), avatar 48px, handle, assignment line, actions | padding 12px 16px, bottom border 1px `var(--line2)`; actions: "View in Audience" (outline) + "Take"/"Take over" (primary) or "Unassign me" (outline) | min-height 64px, padding 8px, avatar 36px radius 12px, handle 16.5px 2-line clamp; actions collapse to "Take" primary button + "⋯" (dots) menu | back button only ≤767px (44×44, radius 14px) |
| Contact strip (`data-fw-ibstrip`) | tag chips, email (mail icon) / phone (phone icon) or "Not shared", "Came from {flow}" (zap icon) | single row, wraps | wraps to 2 lines | email ellipsis-truncated |
| Message log (`role="log"`) | system rows, message bubbles | scrolls; auto-scrolls to bottom on open/send (60 ms after) | same, full screen | — |
| Footer / composer | 24h reply-window line, attach button + menu, textarea, Send | padding 12px 16px, top border 1px `var(--line2)` | pinned at bottom above on-screen keyboard (`bottom: var(--fw-kb)`), textarea grows to max 132px | Viewer sees read-only note instead |
| No-thread pane | "Pick a conversation" empty state | right pane, `var(--paper)` bg | n/a — list shown instead | — |

## Data display

Primitive: list (desktop rows) / cards (mobile)

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | n/a — list row, not table. Row anatomy: avatar 40px (`data-fw-av="lg"`, initial letter, colour hashed from handle) · handle (700 14px/1.3, ellipsis) · unread dot (`data-fw-ctunread`) · time (12px 400 `var(--muted)`, right) · preview line (12px/1.4, ellipsis; unread → `var(--ink)` 600, read → `var(--muted)` 400) · assignee line (user icon 14px + name, 12px; assigned → `var(--pri-deep)`, unassigned → `var(--muted)`) |
| Column widths     | list column max 360px |
| Sortable          | no; fixed order by last non-system message time, newest first |
| Row height        | desktop 84px fixed, padding 12px 16px, gap 12px, bottom border 1px `var(--line2)`; mobile min-height 88px, padding 14px 16px, radius 20px, 1px `var(--line)` border |
| Row click         | opens conversation; marks it read; switches active Instagram account if the contact belongs to another account |
| Row actions       | mobile only: swipe left reveals 2 action tiles 72px wide (open offset 168px; snap open if dragged past 84px): "Take"/"Take over"/"Unassign me" (`#CDBDFF` bg, icon user / x 20px) and "Mark read"/"Mark unread" (`#B4EBCB` bg, icon check / mail 20px). Desktop: none on row (use thread ⋯ menu) |
| Selection         | single — current row `aria-current="true"`, bg `var(--pri-soft)` |
| Mobile behaviour  | collapse to cards; preview 2-line clamp 14px; name 15.5px; time 12.5px; press bg `var(--line2)`; focus ring `0 0 0 2px var(--card), 0 0 0 4px var(--pri-deep)` |
| Pagination        | none — all conversations rendered (assumed — not in prototype: infinite scroll page size 30) |

Preview prefix rules: last message `out` by You → "You: "; `out` by teammate → "{FirstName}: "; `auto` or `bc` → "magnozy: "; `app` → "You: "; incoming → none. Voice message preview "Voice message".

Message kinds in the thread:
| dir/kind | Rendering |
| --- | --- |
| `in` text | left bubble, `var(--card)` bg, 1px `var(--line)`, radius 18px 18px 18px 6px, 14.5px/1.45, max-width `min(82%, 420px)` |
| `out` (teammate) | right bubble `var(--ink)` bg / `var(--paper)` text, radius 18 18 6 18; caption "Sent by {name}" (user icon, muted) |
| `auto` | right bubble `var(--pri-soft)`; caption "Automation: {name}" (zap icon, `var(--pri-deep)`) |
| `bc` | right bubble `var(--pri-soft)`; caption "Broadcast: {name}" (megaphone icon) |
| `app` | dark bubble; caption "Sent from the Instagram app" (smartphone icon, muted) |
| buttons (max 3) | stacked full-width 40px rows under the bubble, 700 13.5px `var(--pri-deep)`; tapped → check icon + `var(--pri-soft)` bg; URL → link icon |
| quick replies | 32px pills, 1.5px `var(--pri-deep)` border; picked → filled |
| carousel cards | width ≤440px horizontal scroll; prev/next 40px round arrows at top 51px; dots 6px (active 16px wide, `transition:width .2s ease`); ←/→ keys |
| image / video | 220px wide 4:3 tile radius 16px; video shows ▶ and duration |
| audio | pill with play button, 20-bar waveform, duration in DM Mono 11.5px |
| file | button with file icon, name (700 13.5px), size (12px) |
| removed | "Message removed" |
| story_reply / story_mention / share | context card above bubble: "Replied to your story" / "Mentioned you in their story" / "Shared a post" (+ author, caption); expired story → "Story no longer available" (italic) |
| postback / icebreaker / referral chip | dashed chip: "Tapped “{label}”" + "on the message above"; "Started with: “{text}”" + "a conversation starter"; referral "{text}" + "ad referral"/"link referral" |
| sys `comment`/`live`/`caption` | centred dashed card `min(100%,440px)`, 40×52 thumb, bold text + sub line, time right |
| sys `public`/`hidden`/`start`/`finish`/`tag`/`collect`/`assign`/`release`/`window`/`closed` | centred pill, `var(--line2)` bg, 12.5px muted, icon 13px + text + time 11px |
| reactions | ❤️ badge at bottom corner; react button 32px circle (heart 14px) on incoming messages for writers |
| meta line | time (fwAgo) · "Edited" · "Quick reply" · status "Sending…"(clock)/"Sent"(check)/"Not sent"(alert, `var(--danger)`)/"Seen"(eye, last seen only) · "Retry" |

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Search | search input `#fw-ib-search` | aria "Search conversations" | "Search name or message" | — | no | none; filters on every keystroke (no debounce) by handle or any message text, case-insensitive, trimmed; clear (x) button appears when non-empty and refocuses input |
| 2 | Conversation filter | dropdown (menuitemradio) | aria "Conversation filter" | — | menu label "Filter conversations" | no | default "All"; options All / Unassigned / Mine / Unread each with count |
| 3 | Reply | textarea `#fw-ib-msg`, rows 2 | aria = placeholder | "Reply to {handle}" (closed: "Waiting for {handle} to write again") | reply-window line above | yes (to send) | maxLength 1000; on submit empty → toast "Write a message first" + focus; window closed → disabled + toast "You can reply once they message you again" |

- Error display: toast (flash) only; failed message shows "Not sent" + "Retry" inline under bubble.
- Submit: "Send" (send icon 15px) right of textarea; Enter sends, Shift+Enter newline; visually disabled (bg `var(--line)`, `var(--muted)` text, `cursor:not-allowed`, `aria-disabled`) when draft empty or window closed; truly `disabled` only when closed.
- Loading: new message appended immediately with status "Sending…" → "Sent" after 1400 ms.
- Success: toast "Sent to {handle}." (prototype appends "Prototype: nothing is really sent." — prototype-only), draft cleared, log scrolls to bottom.
- Dirty-state guard: none; draft is discarded when another conversation opens (assumed acceptable — matches prototype).

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | (1) Filter dropdown: popover menu anchored under the filter button. (2) "⋯" conversation actions: popover menu (`role="menu"`, aria "Conversation actions"). (3) Attach menu: popover above attach button (`role="menu"` aria "Attach"). |
| Shape (mobile)  | Same popovers; the open conversation itself becomes a full-screen layer (`position:fixed; inset:0; z-index:55`, fade .2s). |
| Trigger         | filter button; dots button (aria "More actions for this conversation"); paperclip button (aria "Attach a photo or file", tooltip "Attach") |
| Size            | menu rows min-height 36px; width fits content (assumed min 200px) |
| Dismiss         | click on transparent overlay (`position:fixed; inset:0; z-index:40`), Esc (returns focus to trigger), Tab closes |
| Header          | none |
| Footer          | none |
| Multi-step      | no |
| Initial focus   | first `menuitem` (40 ms after open) |

Menu items — ⋯: "View in Audience" (user 15px), "Unassign me" (x 15px, only when assigned to you), "Mark as unread" (mail 15px; closes thread). Attach: "Photo or video" (image 16px), "File" (file 16px).

## Multi-step flow

n/a — single-page screen; no stepped flow.

- Steps (ordered): n/a
- **Sequence varies by input?** no
- Progress indicator: none
- Navigation: n/a
- Per-step validation: n/a
- Edit mode: n/a

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | n/a — no preview panel on this screen |
| Switching              | n/a |
| Surface per input type | n/a |
| Frame sequence         | n/a |
| Frame durations        | n/a |
| Progressive reveal     | n/a |
| Static fallback        | n/a |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Search | search | 16 | no |
| Clear search | x | 16 | yes (aria "Clear search") |
| Empty list / pick conversation | inbox | 28 | no |
| Back (mobile) | chevron-left | 18 | yes ("Back to conversations") |
| Assignee | user | 13–14 | no |
| Take | plus | 15 | no |
| More actions | ellipsis | 18 | yes |
| Mark unread / email | mail | 15 / 13 | no |
| Phone | phone | 13 | no |
| Came from | zap | 13 | no |
| Reply window open / closed | clock / lock | 14 | no |
| Attach | paperclip | 18 | yes |
| Send | send | 15 | no |
| Viewer note | eye | 16 | no |
| Sys comment / live / caption / public / hidden | hash / play / camera / send / eye | 13 | no |
| Sys start / finish / tag / collect / assign | zap / check / tag / mail / user | 13 | no |
| Message status | clock / check / circle-alert / eye | 12 | no |
| React | heart | 14 | yes |
| Carousel prev / next | chevron-left / chevron-right | 18 | yes |
| Swipe take / read | user or x / check or mail | 20 | yes |

Library: Lucide · Weight: stroke 2 (default)

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Page enter | opacity (fw-fade) | 300ms | ease |
| Row hover | background | 150ms | ease |
| Mobile thread open | opacity (fw-fade) | 200ms | ease |
| Swipe row snap | transform translateX | 220ms | cubic-bezier(.2,.8,.2,1) |
| Carousel dot | width | 200ms | ease |
| Carousel scroll | scroll | smooth | browser |
| Message status Sending→Sent | text swap | after 1400ms | — |

Reduced-motion: swipe snap and carousel scroll become instant; fades disabled.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Conversation list | skeleton rows ×5, 84px (assumed — not in prototype) | No conversations: "All quiet for now" / "When someone messages {@handle}, the chat shows up here." · Filter/search no match: "Nothing matches" / "No conversation matches this filter or search." + button "Show all conversations" | inline "Couldn't load conversations. Try again" + retry (assumed — not in prototype) |
| Thread pane | spinner centred (assumed — not in prototype) | No selection: "Pick a conversation" / "Read what your automations said, then take the chat to answer it yourself." · zero convos: "No conversations yet" / "Chats appear here once people message {@handle}." | failed send: status "Not sent" + "Retry" (toast "Sending again") |
| Composer | — | closed window: textarea, attach, send disabled; line "Reply window closed. You can reply when they message you again." | never messaged: "Closed: they haven't messaged you yet. You can reply once they do" |
| Viewer | — | — | footer replaced by read-only note |
| Offline | (assumed — not in prototype) send disabled, toast "You're offline" | — | — |

Edge cases: long handle → ellipsis (desktop) / 2-line clamp (mobile thread header); many rows → list scrolls; 1 unread → singular copy; carousel 1 card → no arrows; window ≤3h left → sys pill "24-hour window closes in {N}h".

## Copy

| Key | Exact string |
| --- | ------------ |
| filter.labels | "All" · "Unassigned" · "Mine" · "Unread" |
| filter.menu | "Filter conversations" |
| filter.clearAria | "Clear conversation filter, show all" (tooltip "Show all") |
| search.ph | "Search name or message" |
| row.assignee | "You" / "{Name}" / "Unassigned" |
| head.assign | "Assigned to you" / "Assigned to {name}" / "Unassigned" |
| btn.viewAudience | "View in Audience" |
| btn.take | "Take" / "Take over" |
| btn.release | "Unassign me" |
| menu.unread | "Mark as unread" |
| swipe | "Take" / "Take over" / "Unassign me" / "Mark read" / "Mark unread" |
| strip.none | "Not shared" |
| strip.from | "Came from {flow}" (fallback "an automation") |
| window.open | "{H}h {M}m left · closes today/tomorrow {h:mm AM/PM} · 24h from their last message ({N}m ago)" |
| window.tip | "Instagram lets you reply for 24 hours after their last message. Each new message from them restarts the 24 hours." |
| window.closed | "Reply window closed. You can reply when they message you again." |
| window.never | "Closed: they haven't messaged you yet. You can reply once they do" |
| sys.closed | "Window closed. You can reply once they message you again." |
| sys.warn | "24-hour window closes in {N}h" |
| composer.ph | "Reply to {handle}" / "Waiting for {handle} to write again" |
| attach | "Photo or video" · "File" |
| viewer.note | "You have view access in {Workspace}. Viewers can read conversations but can't reply or take them." |
| toast.take | "Assigned to you. {handle} is in Mine." |
| toast.release | "Released. Anyone on the team can take {handle}." |
| toast.read | "Marked {handle} as read" / "Marked {handle} as unread" |
| toast.viewerTake | "Viewers can read conversations but can't take them" |
| toast.empty | "Write a message first" |
| toast.closed | "You can reply once they message you again" |
| toast.sent | "Sent to {handle}." |
| toast.react | "You reacted with ❤️. Instagram only allows love reactions." / "Reaction removed" |
| toast.tap | "Their tap appears here when they press it" |
| status | "Sending…" · "Sent" · "Not sent" · "Seen" · "Retry" · "Edited" · "Quick reply" |
| sub.count | "{N} unread · {M} waiting" / "No conversations yet" |
| time | fwAgo: "Just now" (<1 min) · "{N}m ago" · "{N}h ago" (floor) · "{N}d ago"; clock time `toLocaleTimeString` hour numeric + 2-digit minute, en, workspace timezone Asia/Kolkata (assumed) |

Notes: toasts containing "Prototype:" (attachments, voice playback, file download, "nothing is really sent") are prototype-only and must not ship. Keyboard: Tab order = filter → clear filter → search → clear search → rows → thread header actions → log → reply-window line (focusable, tooltip) → attach → textarea → Send. Long-press context menu suppressed on mobile rows.
