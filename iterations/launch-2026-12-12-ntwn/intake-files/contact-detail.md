# Screen: Contact detail

- Route: /organization/:organizationSlug/audience/:contactId (dialog over Audience)
- Purpose: Everything known about one contact — relationship, email/phone, tags, custom properties, activity, private note — with shortcuts to the chat.
- Entry points: Audience row/card click (or Enter/Space); "View in Audience" in Inbox thread header and ⋯ menu.
- Exit points: Close (x / overlay / Esc) → Audience (or back to Inbox if opened from there — prototype keeps the current page under it); "Open chat in Inbox" → inbox/:conversationId; "Source automation" link → automation-builder; "Delete contact" → confirm → Audience.
- Access: all roles. Owner/Admin/Editor edit tags, properties, note, delete. Viewer: read-only note banner, no tag remove/add, properties read-only (`readOnly`/`aria-disabled`), no "+ New property", no "Delete contact".
- Layout shell: app shell with side-drawer overlay
- Breakpoints: desktop ≥768px (right drawer) · tablet 768–1023px (right drawer) · mobile ≤767px (bottom sheet)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Overlay | scrim `rgba(20,12,40,.42)` + blur 3px, z-index 58 | full viewport, panel aligned right | full viewport, panel at bottom | click closes |
| Header (`data-fw-dethead`) | avatar 48px, handle (h2 Bricolage 800 20px, ellipsis) + unread dot, line "{Name} · {N} followers" (13px muted), close button 40×40 | padding 12px 16px, `var(--card)` bg, bottom border | padding 4px 12px 12px 16px, close 44×44, grab handle 44×5px above | aria-label "Close contact details" |
| Viewer note | lock 14px + "You can view this contact. Viewers can't make changes." | 12.5px muted, `var(--line2)` bg, radius 12px | same | Viewer only |
| Relationship pills | "Follows you"/"Doesn't follow you" (user-plus), "You follow them"/"You don't follow them" (heart) | status pills, gap 6px | same | on = green pill, off = neutral |
| Section: Contact details | Email row, Phone row: 34px icon tile (email green `#B4EBCB`, phone blue `#BFD9FF`, missing `var(--line2)`), label 11.5px, value 14px 600 or "Not shared" (faint), copy button 32px (only if value) | card section: padding 12px 16px, 1px border, radius 16px | same | toast "Email copied" / "Phone copied" |
| Section: Tags | removable tag chips (x 11px), "No tags" (assumed), add input + "Add" button | wrap gap 6px | same | add = Enter or button |
| Section: Custom properties | header + "+ New property" link; per property row: name + input/select (170px, max 55%) | rows with top border | same | empty: "No custom properties yet." |
| Section: Activity | rows: Source automation (link if automation exists), First interaction, Last activity, In a flow; 2×2 stat tiles: Messages sent, Comments, Links clicked, Automations triggered | stat numbers Bricolage 800 22px | same 2 columns | — |
| Section: Private note | textarea rows 3 | full width | same | autosaves per keystroke |
| Actions row | "Open chat in Inbox" (primary) / "No chat in the Inbox yet" (disabled look), "Delete contact" (danger outline, right) | flex wrap | wraps | — |

## Data display

Primitive: list (key–value rows + stat tiles)

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | n/a — not a table; rows are label (13px muted, left) → value (13.5px 600, right) |
| Column widths     | n/a — flex `space-between` |
| Sortable          | n/a — fixed order |
| Row height        | padding 9px 0, top border 1px `var(--line2)` between rows |
| Row click         | only "Source automation" value is a button (700, `var(--pri-deep)`) → closes drawer, opens builder |
| Row actions       | copy buttons on email/phone |
| Selection         | n/a |
| Mobile behaviour  | identical stacked sections inside the sheet |
| Pagination        | n/a — single record |

Formats: followers compact + " followers" (e.g. "14.8K followers"); First interaction / Last activity = fwAgo ("2d ago"); stat tiles integers.

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Add tag | text | aria "Add a tag" | "Add a tag" | — | no | Enter or "Add"; trimmed + lowercased; empty ignored; duplicate ignored; max length 40 (assumed — not in prototype) |
| 2 | Custom property (text/number/date) | input type text/number/date | property name | "Not set" | — | no | saved on every input; number via native number input |
| 3 | Custom property (list / yes-no) | select | property name | first option "Not set" | — | no | options from property; yes/no = Yes / No |
| 4 | Private note | textarea `#fw-cd-note`, rows 3 | "Private note" | "Only your team sees this" | — | no | saved on every keystroke; max 2000 chars (assumed — not in prototype) |

- Error display: toast (assumed — not in prototype: "Couldn't save. Try again").
- Submit: no submit; changes apply immediately.
- Loading: none; assumed small "Saving…" not shown.
- Success: silent; tag chip appears immediately.
- Dirty-state guard: none (autosave).

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | side drawer from the right: `aside role="dialog" aria-modal="true"`, width `calc(100% − 32px)`, max-width 460px, height `calc(100% − 32px)`, margin 16px (floating), `var(--paper)` bg, 1px border, radius 24px (assumed from card radius), shadow `var(--shadow-dialog)` |
| Shape (mobile)  | bottom sheet: width 100%, height 76dvh, radius 24px 24px 0 0, grab handle 44×5px at top 8px; tap handle toggles full height (100dvh, radius 0); drag up >24px → full; drag down >24px from full → 76dvh; drag down >120px from 76dvh → close |
| Trigger         | audience row click; Inbox "View in Audience"; route /audience/:contactId |
| Size            | see above |
| Dismiss         | overlay click, Esc, close (x) |
| Header          | avatar + handle + name/followers; close at right |
| Footer          | none fixed; action row is last item in scroll body |
| Multi-step      | no |
| Initial focus   | close button (assumed — not in prototype); focus trapped inside; returns to the row on close |

Nested: "Delete contact" opens the shared confirm alertdialog (centered 450px desktop, bottom sheet mobile, z-index 80): "Delete {handle}?" / body / "Keep" · "Delete" (danger). "+ New property" opens the Create custom property dialog (see audience.md).

## Multi-step flow

- Steps (ordered): n/a — single panel
- **Sequence varies by input?** no
- Progress indicator: none
- Navigation: n/a
- Per-step validation: n/a
- Edit mode: n/a (always live-edit for writers)

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | n/a — no preview |
| Switching              | n/a |
| Surface per input type | n/a |
| Frame sequence         | n/a |
| Frame durations        | n/a |
| Progressive reveal     | n/a |
| Static fallback        | n/a |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Close | x | 17 | yes ("Close contact details") |
| Remove tag | x | 11 | yes ("Remove tag {t}") |
| Copy | copy | 14 | yes ("Copy email"/"Copy phone") |
| Viewer note | lock | 14 | no |
| Delete | trash-2 | 14 | no |
| Open chat | inbox | 15 | no |
| Email / phone tile | mail / phone | 15 | no |
| Follows you / You follow | user-plus / heart | 14 | no |
| Stats | message-circle / hand / arrow-right / zap | 15 | no |

Library: Lucide · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Overlay | opacity (fw-fade) | 200ms | ease |
| Drawer (desktop) | translateX in from right (assumed — prototype fades) | 200ms | ease |
| Sheet (mobile) | translateY (fw-slideup) | 280ms | cubic-bezier(.2,.8,.2,1) |
| Sheet height toggle | height, border-radius | 250ms | cubic-bezier(.2,.8,.2,1) / ease |

Reduced-motion: no transitions; panel appears in place.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Panel | skeleton sections (assumed — not in prototype) | n/a — always a contact | unknown id → close drawer + toast "That contact isn't in your audience anymore" (assumed — not in prototype) |
| Contact details | — | "Not shared" for missing email/phone | — |
| Tags | — | no chips (assumed copy "No tags") | — |
| Custom properties | — | "No custom properties yet." | — |
| Inbox shortcut | — | "No chat in the Inbox yet" (disabled look, toast "{handle} has no chat in the Inbox yet") | — |

Edge cases: long handle/name/email → single-line ellipsis; many tags wrap; body scrolls (`overflow-y:auto`, padding 16px 16px 24px, gap 14px).

## Copy

| Key | Exact string |
| --- | ------------ |
| aria | "Contact details for {handle}" |
| sub | "{Name} · {N} followers" |
| viewer | "You can view this contact. Viewers can't make changes." |
| rel | "Follows you" / "Doesn't follow you" · "You follow them" / "You don't follow them" |
| sec.details | "Contact details" (Email, Phone, "Not shared") |
| sec.tags | "Tags" · ph "Add a tag" · button "Add" (assumed label) |
| sec.props | "Custom properties" · "+ New property" · "No custom properties yet." · "Not set" |
| sec.activity | "Activity" · "Source automation" · "First interaction" · "Last activity" · "In a flow" · "Not in a flow" · "An automation" · "Messages sent" · "Comments" · "Links clicked" · "Automations triggered" |
| sec.note | "Private note" · "Only your team sees this" |
| actions | "Open chat in Inbox" / "No chat in the Inbox yet" · "Delete contact" |
| toast.copy | "Email copied" / "Phone copied" |
| toast.deleted | "Deleted {handle}" (+ Undo) |

Notes: section headings DM Mono 10.5px 500 uppercase `.08em` muted; sections padding 12px 16px, radius 16px, `var(--card)`.
