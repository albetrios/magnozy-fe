# Screen: Broadcasts

- Route: /organization/:organizationSlug/broadcasts
- Purpose: List every broadcast on the active Instagram account by status, and start, edit, cancel or open the report of one.
- Entry points: Main nav "Broadcasts"; closing the broadcast editor or report returns here.
- Exit points: "New broadcast" → broadcast-editor (create); Edit (pencil) → broadcast-editor (edit); row click / View report (eye) on Sent or Sending → broadcast-report; main nav.
- Access: Owner/Admin/Editor: create, edit, cancel, delete. Viewer: list + reports only; no "New broadcast", no row actions except none (View report still via row click); banner "You have view access in {Workspace}. Ask an owner, admin or editor to create or send broadcasts."; direct edit attempt → toast "Viewers can't edit broadcasts".
- Layout shell: app shell
- Breakpoints: desktop ≥768px · tablet 768–1023px · mobile ≤767px

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Hero | Headline in two highlighted runs + sub, sticker cluster (megaphone/users/calendar/send tiles) right | headline Bricolage 800 ~64px, letter-spacing −.04em; highlight 1 mint `#B4EBCB` ("{N} broadcasts"), highlight 2 blush `#FFC2D4` ("{N} people"); sub 15px muted max ~870px | headline ~28px, 2 lines; stickers hidden | sub: "One message to many contacts on {@handle}. Instagram only delivers it to people who wrote to you in the last 24 hours, or when they write again." |
| Viewer banner | eye 16px + read-only text | above toolbar | same | Viewer only |
| Toolbar | Status dropdown "All {N}" (left), Search (right, 300px), "New broadcast" (butter `#FFE58A` primary with plus 17px, 1.5px ink border + 3px hard shadow) | one row | search full width row 1, dropdown row 2; "New broadcast" becomes floating pill above dock (bottom-right) | Search placeholder "Search broadcasts" (44px, radius 14px) |
| List | broadcast rows | stacked, gap 8px | stacked cards | rise-in animation staggered 40ms per row |
| Empty state | tile + title + sub + CTA | centred | same | — |

## Data display

Primitive: cards (one full-width card per broadcast)

| Field      | Value |
| ---------- | ----- |
| Grid       | 1 column at every breakpoint; card padding 16px, `var(--card)`, 1px `var(--line)`, radius 24px |
| Anatomy    | desktop row: sticker 44×44 radius 14px rotated −5°/+4° alternating (bg by status; icon 20px) · name (700 15px) over [status chip + "To {N} people" DM Mono 12.5px muted] · audience/when line (tag 14px or users 14px icon + "{audience} · {when}") · right: Sending → progress "{sent} of {total} sent" + 6px bar (`var(--switch-on)`, width transition .5s); Sent → 3 stat columns (DM Mono 600 value + 12px label: "Sent", "Opened", "Tapped", grid 3×64px) · action icon buttons 40×40 radius 12px. Mobile card: sticker + status chip + actions on top row; name (Bricolage 800 20px) ; "To N people"; audience line; progress below |
| Meta line  | audience: "Whole audience" or "Tagged {tag1}, {tag2}"; when: Draft "Not sent yet"; Scheduled "Goes out {D Mon YYYY}, {HH:mm}" (e.g. "Goes out 12 Dec 2026, 10:00", 24h, workspace tz) or "Waits up to {N} day(s) for chats to open"; Sending "Started {20m ago}"; Sent "Sent {2d ago}"; Cancelled "Cancelled {D Mon}" (e.g. "Cancelled 20 Nov") / "Cancelled just now" |
| Truncation | name single line ellipsis desktop, wraps on mobile; audience line wraps |
| Actions    | Draft: Edit (pencil), Delete (trash-2, danger). Scheduled: Edit, Cancel (x, danger). Sending: View report (eye), Cancel (x, danger). Sent: View report (eye). Cancelled: none. Viewer: none. Hover: `var(--line2)` (danger `var(--danger-tint)`), transition .15s |
| Mobile     | same card stacked; actions 40px icons top-right |

Status chip colours (bg / text / sticker icon): Draft `var(--line2)`/ink (sticker lilac `#CDBDFF`, pencil, hollow dot) · Scheduled `#BFD9FF`/`#1B3F8C` calendar · Sending `#FFE58A`/`#5C4300` send · Sent `#B4EBCB`/`#0B4A2E` check · Cancelled `#FFC2D4`/`#7A1639` x.

Row click: Sent and Sending rows are buttons (`role="button"`, tabindex 0, Enter/Space, aria "Open the report for {name}") → report; other rows not clickable (no hover lift).
Default sort: data order (assumed — not in prototype: Sending, Scheduled by send time asc, Draft by updated desc, Sent/Cancelled by date desc). Filter default "All". No pagination (assumed: load-more after 20).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Search | search | aria "Search broadcasts" | "Search broadcasts" | — | no | live per keystroke, name contains (case-insensitive, trimmed) |
| 2 | Status filter | dropdown (menuitemradio) | "Broadcast" | — | — | no | default All; options All, Drafts, Scheduled, Sending, Sent, Cancelled each with count |

- Error display: n/a — no submit on this screen.
- Submit: n/a.
- Loading: n/a (assumed skeleton rows while loading).
- Success: confirm dialogs then toasts "Cancelled: {name}", "Draft deleted: {name}".
- Dirty-state guard: n/a.

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | Status dropdown: popover menu. Cancel / Delete: centered alertdialog (max-width 450px, radius 28px, padding 28px, overlay `rgba(20,12,40,.52)` blur 4px, z-index 80). |
| Shape (mobile)  | Dropdown: popover. Confirm: bottom sheet (radius 28px 28px 0 0, slide-up 280ms). |
| Trigger         | dropdown button; Cancel (x) / Delete (trash) action buttons |
| Size            | dialog max-width 450px |
| Dismiss         | overlay click, Esc, secondary button |
| Header          | sticker icon + title (Bricolage 800 27px) |
| Footer          | [secondary] [danger primary], left-aligned row, gap 10px, min-height 44px |
| Multi-step      | no |
| Initial focus   | primary button (assumed — not in prototype) |

Cancel dialog: title "Cancel {name}?" body Sending → "People who already got it keep it. Nobody else gets it." / Scheduled → "It won't go out. You can't restart a cancelled broadcast." buttons "Keep it" / "Cancel broadcast". Delete dialog: "Delete this draft?" / "{name} is deleted for everyone in the workspace." / "Cancel" / "Delete draft".

## Multi-step flow

- Steps (ordered): n/a — list screen
- **Sequence varies by input?** no
- Progress indicator: none
- Navigation: n/a
- Per-step validation: n/a
- Edit mode: n/a

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | n/a — no preview on the list |
| Switching              | n/a |
| Surface per input type | n/a |
| Frame sequence         | n/a |
| Frame durations        | n/a |
| Progressive reveal     | Sending progress bar fills live (prototype: half at 1400ms, Sent at 3200ms after launch) |
| Static fallback        | n/a |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| New broadcast | plus | 17 | no |
| Sticker Draft/Scheduled/Sending/Sent/Cancelled | pencil / calendar / send / check / x | 20 | no |
| Audience tags / whole | tag / users | 14 | no |
| Edit / Delete / Cancel / View report | pencil / trash-2 / x / eye | 18 | yes (aria "Edit {name}" etc.) |
| Search | search | 16 | no |
| Viewer banner | eye | 16 | no |
| Empty | megaphone | 24 | no |

Library: Lucide · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Row enter | translateY+opacity (fw-rise) | 350ms, delay i×40ms | ease |
| Progress fill | width | 500ms | ease |
| Action hover | background | 150ms | ease |
| Confirm dialog | scale/opacity (fw-pop) | 220ms | ease |

Reduced-motion: no rise/stagger; progress jumps.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| List | 3 skeleton cards 76px (assumed — not in prototype) | None ever: "Say hi to everyone at once" / "Send one message to many contacts at once, now or later." + "New broadcast" (writers). Status filter empty: "Nothing with this status" / "Try another status." Search empty: "No broadcast matches that" / "Try a shorter word, or another status." | "Couldn't load broadcasts. Try again" (assumed — not in prototype) |
| Hero | — | 0 going: "No broadcasts on the way," | — |

## Copy

| Key | Exact string |
| --- | ------------ |
| hero | "{N} broadcasts" / "1 broadcast" / "No broadcasts" + " on the way," (1 → "is on the way,") · "{N people}" + " reached so far." |
| sub | "One message to many contacts on {@handle}. Instagram only delivers it to people who wrote to you in the last 24 hours, or when they write again." |
| new | "New broadcast" |
| search | "Search broadcasts" |
| filters | "All" · "Drafts" · "Scheduled" · "Sending" · "Sent" · "Cancelled" |
| statuses | "Draft" · "Scheduled" · "Sending" · "Sent" · "Cancelled" |
| meta | "To {N} people" (1 → "To 1 person") |
| progress | "{sent} of {total} sent" |
| stats | "Sent" · "Opened" · "Tapped" |
| viewer | "You have view access in {Workspace}. Ask an owner, admin or editor to create or send broadcasts." |
| toasts | "Cancelled: {name}" · "Draft deleted: {name}" · "Viewers can't edit broadcasts" |

Notes: list is scoped to the active Instagram account. Keyboard: Tab → dropdown, search, New broadcast, then rows (clickable rows focusable) and their action buttons; Esc closes menus/dialogs.
