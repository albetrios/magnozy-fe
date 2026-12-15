# Screen: Settings — Email notifications

- Route: /organization/:organizationSlug/settings/notifications
- Purpose: Choose which kinds of updates magnozy emails you.
- Entry points: User avatar menu → "Email notifications"; Settings sidebar "Email notifications" (value "{N} on"); deep link.
- Exit points: Other tabs; close Settings.
- Access: Any signed-in user (personal). Assumed — not in prototype: "Billing" emails only sent to Owner/Admin even if switched on.
- Layout shell: dialog over the current app page (Settings sheet); full-screen page on mobile
- Breakpoints: desktop ≥900px (bottom-sheet dialog, sidebar + panel) · tablet 768–899px (full-screen dialog, sidebar + panel) · mobile ≤767px (full-screen, list → page navigation)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Overlay | scrim `rgba(20,12,40,.52)` + blur 4px, z-index 58 | full viewport; sheet anchored to bottom (`align-items:flex-end`) | hidden behind full-screen page | click outside the dialog closes Settings |
| Settings dialog (`role="dialog"` aria "Settings", `aria-modal`) | sidebar + content panel | ≥900px: width 100%, max-width 1040px, height 88dvh, radius 28px 28px 0 0, `var(--paper)` bg, shadow `0 -24px 70px rgba(20,12,40,.34)`, grab bar 42×4px at top 9px; slide-up 340ms | ≤899px: full screen 100dvh, radius 0, no grab bar, safe-area top padding; ≤767px list→page navigation (only one of sidebar/page visible) | — |
| Sidebar (`data-fw-stside`) | title "Settings", search "Search settings", groups "YOU" / "WORKSPACE" (DM Mono 10.5px uppercase), nav items (icon 17px + label + value) | 250px fixed, `var(--card)` bg, right border 1px, padding 24px 12px 16px; item min-height 44px radius 12px 600 14.5px; current = `var(--pri-soft)` bg + `var(--pri-deep)` text; hover `var(--line2)` (150ms) | the "list" view: title 32px, search 48px; groups "Your settings" / "Workspace"; items become an inset grouped list (min-height 56px, 1px borders, radius 16px at group ends, 30px coloured icon tiles), value shown right (muted 15px, max 42%) and a chevron | Audit log carries "Studio" plan badge; Connected accounts shows red dot when one needs attention; Billing hidden unless Owner/Admin |
| Panel header | eyebrow (DM Mono uppercase: "YOUR SETTINGS" or "WORKSPACE SETTINGS · {Workspace}"), h1 title (Bricolage 800), description, close (x) 40×40 top-right | panel padding 32px 36px 40px, scrolls | sticky bar 56px: back chevron 44×44 (left), centred title that fades in after 36–84px of scroll, close 44×44 (right); h1 32px; panel padding 0 16px | — |
| Section cards | one card per section: title (700 16px), optional description, rows/fields | `var(--card)`, 1px `var(--line)`, radius 18px, padding 20px, gap 10px between cards | full width, same | — |
| Section "Email" | description; matrix header column "EMAIL" (DM Mono); 8 rows: label (600) + sub (13px muted) + switch; footer note | table-like matrix, switch column right-aligned | same, switch column right | — |

## Data display

Primitive: table (matrix, one channel column)

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | Kind (label + description) · Email (switch) |
| Column widths     | kind flex 1; Email ~72px centred |
| Sortable          | no — fixed order: Automation stopped, Automation error, New contact details, Team changes, Billing, New message in inbox, Broadcast finished, Weekly summary |
| Row height        | min 60px, padding 12px 0, 1px `var(--line2)` divider |
| Row click         | none; switch only (aria-label "{Kind} by Email") |
| Row actions       | toggle |
| Selection         | n/a |
| Mobile behaviour  | same two columns, sub text wraps |
| Pagination        | n/a |

Defaults: Automation stopped on, Automation error on, New contact details off, Team changes on, Billing on, New message in inbox off, Broadcast finished on, Weekly summary on (nav value "6 on").
Switch: `role="switch"` 36×20px track radius 999px (on `var(--switch-on)` #17A566, off `var(--faint)`), 16px white knob at left 2px/18px, background+left transition 150ms; hover brightness 1.05 (assumed); focus ring 2px `var(--pri-deep)` offset 2px (assumed); disabled 50% opacity (assumed).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1–8 | One switch per kind | switch | kind label | — | kind description | no | none; saves on change |

- Error display: toast on failure (assumed "Couldn't save. Try again"; switch reverts).
- Submit: none — "Changes save as you make them."
- Loading: none (optimistic).
- Success: silent; nav value "{N} on" updates.
- Dirty-state guard: n/a.

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | Settings itself: bottom sheet dialog (max-width 1040px, height 88dvh, top radius 28px). Confirmations: centered alertdialog over it (max-width 450px, radius 28px, padding 28px, sticker icon, title Bricolage 800 27px, body 15px muted, overlay `rgba(20,12,40,.52)` blur 4px, z-index 80). |
| Shape (mobile)  | Settings: full-screen page (≤899px), list→page push navigation ≤767px. Confirmations: bottom sheet (radius 28px 28px 0 0, slide-up 280ms). |
| Trigger         | Settings: user avatar menu (top-right) items Profile / Security / Email notifications / Theme, identity menu, deep links `ORG/settings/:tab`. Confirms: destructive or sensitive buttons on this page. |
| Size            | see shape |
| Dismiss         | Settings: overlay click, Esc, close (x) "Close settings". Confirm: overlay, Esc, secondary button. Esc closes the topmost layer first. |
| Header          | Settings: sidebar title "Settings"; panel close at top-right. Confirm: icon sticker, title, body. |
| Footer          | Confirm: [secondary "Cancel" / custom] [alt (optional)] [primary or danger], left-aligned, gap 10px, buttons min-height 44px |
| Multi-step      | no (sensitive actions chain confirm → "Confirm it's you" re-auth dialog) |
| Initial focus   | Settings: current nav item / panel (assumed — not in prototype); confirm with input: input focused and selected (80ms); otherwise primary button (assumed) |

No page-specific popups.

## Multi-step flow

- Steps (ordered): n/a — single settings page
- **Sequence varies by input?** no
- Progress indicator: none
- Navigation: n/a (mobile back chevron returns to the settings list)
- Per-step validation: n/a
- Edit mode: n/a

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | n/a — no preview panel on this page |
| Switching              | n/a |
| Surface per input type | n/a |
| Frame sequence         | n/a |
| Frame durations        | n/a |
| Progressive reveal     | n/a |
| Static fallback        | n/a |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Close settings | x | 18 | yes ("Close settings") |
| Mobile back | chevron-left | 20 | yes ("Back to settings") |
| Settings search | search | 16 | no |
| Nav: Profile / Account / Security / Sessions / Email notifications / Appearance | user / hash / shield / monitor / mail / palette | 17 | no |
| Nav: General / Members / Roles / Billing & plan / API keys / Audit log / Connected accounts | building / users / crown / credit-card / key / scroll-text / link | 17 | no |
| Plan badge | crown | 12 | yes ("Studio plan feature") |
| Matrix column | mail (header label only) | — | no |

Library: Lucide · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Settings open (desktop) | translateY (fw-slideup) | 340ms | cubic-bezier(.2,.8,.2,1) |
| Settings overlay | opacity (fw-fade) | 200ms | ease |
| Mobile list → page | panel push-in (fw-stpush) | 320ms | cubic-bezier(.2,.8,.2,1) |
| Mobile page → list | sidebar pop (fw-stpop) | 300ms | cubic-bezier(.2,.8,.2,1) |
| Mobile sticky title | opacity, scroll-linked 36→84px | scroll | linear |
| Nav item hover | background | 150ms | ease |
| Field focus | border-color | 150ms | ease |
| Save button enable | background, color | 180ms | ease |
| Confirm dialog | fw-pop | 220ms | ease |

Reduced-motion: all settings animations disabled (sheet, push/pop, scroll-linked title); content appears in place.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Settings panel | skeleton section cards ×2, 160px (assumed — not in prototype) | n/a — page always has content | "Couldn't load settings. Try again" + retry (assumed — not in prototype) |
| Settings search | — | "No settings match that search." (nav filters by label, case-insensitive, live; empty groups hidden) | — |
| Matrix | — | all off: nav value "0 on" (no special copy) | revert switch + toast (assumed) |

## Copy

| Key | Exact string |
| --- | ------------ |
| settings.title | "Settings" |
| settings.search | "Search settings" |
| settings.close | "Close settings" |
| title | "Notifications" (nav label "Email notifications") |
| desc | "Choose which updates we email you." |
| section | "Email" · "One switch for each kind of update. Emails go to the address on your profile." · column "EMAIL" |
| rows | "Automation stopped" — "When an automation breaks and stops replying, for example its post was deleted." · "Automation error" — "When a message fails to send, so you can fix it fast." · "New contact details" — "When someone shares an email or phone." · "Team changes" — "Invites, role changes and removals." · "Billing" — "Payments, failed payments and plan changes." · "New message in inbox" — "When someone writes and a person needs to answer." · "Broadcast finished" — "When a broadcast has gone out to everyone it can reach." · "Weekly summary" — "DMs sent and your top automation, every Monday." |
| note | "Changes save as you make them." |
| nav.value | "{N} on" |

Notes: Weekly summary sends Mondays (time assumed 09:00 workspace tz). Keyboard: Tab order = sidebar search → nav items → panel close → panel controls top to bottom; focus trapped in the Settings dialog; Esc closes the topmost confirm, then Settings; Enter in a single text field submits its section where noted.
