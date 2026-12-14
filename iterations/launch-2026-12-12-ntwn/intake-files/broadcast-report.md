# Screen: Broadcast report

- Route: /organization/:organizationSlug/broadcasts/:broadcastId
- Purpose: Show how a Sent or Sending broadcast did — delivery funnel tiles and every recipient's outcome — with a jump to their chat.
- Entry points: click a Sent/Sending row in the broadcasts list (or Enter/Space); "View report" (eye) action.
- Exit points: Close (x / Esc / overlay) → broadcasts list; "Open chat" on a recipient who replied → inbox/:conversationId.
- Access: all roles (Viewer included, read-only — no write actions exist here). Draft/Scheduled/Cancelled have no report (route redirects to list, assumed).
- Layout shell: dialog over the broadcasts page
- Breakpoints: desktop ≥1001px (6 tiles in a row) · tablet 768–1000px (tiles 3 per row) · mobile ≤767px (full-screen, tiles 3 per row, chip filter)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Overlay | `rgba(20,12,40,.52)` + blur, z-index 76 | full viewport | — | click closes |
| Dialog card | `role="dialog"` aria "{name} report", tabindex −1 (focused on open) | width 100%, max-width 900px, height `min(92dvh, 900px)`, radius 24px top (sheet style, grab bar 40×4 centred), 1px border, shadow `0 30px 80px rgba(20,12,40,.42)` | 100dvh, radius 0, no padding | — |
| Close | x 17px in 40×40 button, top-right | aria "Close report", tooltip "Close (Esc)" | 44×44 | — |
| Header | name (Bricolage 800 ~22px, single-line ellipsis); status chip + "Sent 2d ago"/"Started 20m ago" · "From {@handle}" | padding 24px | 16px | — |
| Progress (Sending only) | "Sending… {done} of {total}" + "{pct}%" (DM Mono) + 6px bar `var(--switch-on)` | full width | same | `role="progressbar"` |
| Funnel tiles (`role="list"` aria "Delivery funnel") | Matched, Sent, Skipped, Failed, Replied, Tapped link | grid 6 cols gap 10px; tile padding 12px 14px radius 16px, bg = colour at 42% (dark 16%); value DM Mono 600 24px; label 700 13px; sub 11.5px muted | 3 cols × 2 rows | colours: Matched `#CDBDFF`, Sent `#B4EBCB`, Skipped `#FFE58A`, Failed `#FFC2D4`, Replied `#BFD9FF`, Tapped `#CDBDFF` |
| Recipients header | "Recipients" (Bricolage 800 16px) + filter dropdown "All {N}" | inline, margin 20px 0 10px | dropdown hidden; horizontal scroll chip row (44px pills, active = ink) | menu width 220px |
| Recipient list (`ul` aria "Recipients") | rows | bordered list radius 16px, rows padding 12px 16px, top border `var(--line2)` | same, full width | — |

## Data display

Primitive: list

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | n/a — list row: avatar 40px · handle (700 14px, ellipsis) · [outcome chip + time] · "Open chat" button (right, only if replied) |
| Column widths     | avatar 40px; text flex 1; button auto |
| Sortable          | no — report order (send order) |
| Row height        | auto ≈ 70px (padding 12px 16px) |
| Row click         | none; only "Open chat" button |
| Row actions       | "Open chat" (message-circle 15px, outline, aria "Open chat with {handle}") → closes report, opens Inbox conversation |
| Selection         | n/a |
| Mobile behaviour  | same list; chip wraps under handle |
| Pagination        | none (assumed — not in prototype: load-more after 50 recipients) |

Outcome chips (bg): "Waiting" `#DCD4F5` (queued) · "Skipped: {why}" `#FFE58A` (e.g. "Skipped: outside the reply window") · "Failed: {why}" `#FFC2D4` with circle-alert icon (e.g. "Failed: Instagram refused the message") · "Tapped" `#CDBDFF` · "Replied" `#BFD9FF` · "Delivered" `#B4EBCB`. Priority: queued → skipped → failed → tapped → replied → delivered. Time: queued "In the queue", else fwAgo ("1d ago").
Tile subs: Matched "in the audience"; Sent "delivered to Instagram" (Sending: "{N} still waiting"); Skipped "outside the 24-hour window or opted out" / "nobody skipped"; Failed "Instagram refused it" / "no failures"; Replied & Tapped link "{pct}% of sent" (rounded, of sent) or "—" when 0 sent.

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Recipient filter | dropdown (desktop) / chip row (mobile) | "Recipient" (menu "Filter recipients") | — | — | no | default "All"; options All, Sent, Replied, Tapped, Skipped, Failed with counts; clear x "Clear recipient filter, show all" |

- Error display: n/a — no input to validate.
- Submit: n/a.
- Loading: n/a in prototype.
- Success: n/a.
- Dirty-state guard: n/a.

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | bottom-anchored sheet dialog (same chrome as New automation sheet): max-width 900px, height `min(92dvh, 900px)`, top radius 24px |
| Shape (mobile)  | full-screen page (100dvh, radius 0) |
| Trigger         | Sent/Sending row click or "View report" |
| Size            | see above |
| Dismiss         | overlay click, Esc (unless the filter menu is open — Esc closes the menu first), close button |
| Header          | name + status line; close top-right |
| Footer          | none |
| Multi-step      | no |
| Initial focus   | dialog container (60ms after open); focus trapped |

## Multi-step flow

- Steps (ordered): n/a — single view
- **Sequence varies by input?** no
- Progress indicator: none
- Navigation: n/a
- Per-step validation: n/a
- Edit mode: n/a

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | n/a — no preview |
| Switching              | n/a |
| Surface per input type | n/a |
| Frame sequence         | n/a |
| Frame durations        | n/a |
| Progressive reveal     | Sending: progress bar and tiles update live as recipients move from Waiting to Delivered (bar width transition 500ms) |
| Static fallback        | n/a |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Close | x | 17 | yes |
| Open chat | message-circle | 15 | no (button has text) |
| Failed chip | circle-alert | 12 | no |
| Status chip dot | circle (filled) | 8 | no |
| Filter chevron / clear | chevron-down / x | 14 | clear yes |

Library: Lucide · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Overlay | opacity | 200ms | ease |
| Dialog | fw-pop (scale .96→1 + opacity) | 220ms | ease |
| Mobile height | height, radius | 250ms | cubic-bezier(.2,.8,.2,1) |
| Progress bar | width | 500ms | ease |

Reduced-motion: no transitions.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Tiles | skeleton tiles (assumed — not in prototype) | all zeros show "0" and "—" subs | — |
| Recipient list | skeleton rows (assumed) | filter empty: "Nobody in “{Filter label}”" (e.g. "Nobody in “Failed”") | "Couldn't load recipients. Try again" (assumed — not in prototype) |
| Broadcast missing | — | — | close + toast "That broadcast no longer exists" (assumed — not in prototype) |

## Copy

| Key | Exact string |
| --- | ------------ |
| aria | "{name} report" |
| when | "Sent {2d ago}" / "Started {20m ago}" (lower-case fwAgo) |
| from | "From {@handle}" |
| progress | "Sending… {done} of {total}" · "{pct}%" |
| tiles | "Matched" · "Sent" · "Skipped" · "Failed" · "Replied" · "Tapped link" |
| recipients | "Recipients" |
| filters | "All" · "Sent" · "Replied" · "Tapped" · "Skipped" · "Failed" |
| outcomes | "Waiting" · "Delivered" · "Replied" · "Tapped" · "Skipped: {reason}" · "Failed: {reason}" · "In the queue" |
| openChat | "Open chat" |
| close | "Close report" · tooltip "Close (Esc)" |
