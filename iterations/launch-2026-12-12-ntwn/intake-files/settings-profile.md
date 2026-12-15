# Screen: Settings — Profile

- Route: /organization/:organizationSlug/settings/profile
- Purpose: Edit how you appear in magnozy: photo, name and what you do.
- Entry points: User avatar menu → "Profile"; Settings sidebar "Profile" (default tab when Settings opens); deep link.
- Exit points: Other settings tabs; close Settings → page underneath; "Change it in Account" hint points to Account.
- Access: Any signed-in user, all roles (personal settings; same for Owner/Admin/Editor/Viewer).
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
| Identity card | avatar tile 84×84 radius 26px rotated −6° (initial, Bricolage 800 36px, colour from name tone; or photo cover), name (Bricolage 800), "what you do" line (placeholder "Add what you do"), "Upload photo"/"Replace photo" + "Remove" (if photo), help text, completeness meter | dark ink card (`#1E1730` gradient), white text; meter 6px bar, fill butter `#FFE58A` (<100%) or mint `#B4EBCB` (100%), width transition 500ms | same, stacked, full width | file input hidden; accepts PNG/JPEG/WebP |
| Section "About you" | Name, What you do, Email (read-only) + Save changes | card | card; Save is a full-width sticky bar at the bottom | — |

## Data display

Primitive: none — form page. Completeness meter: "Profile" label + "{pct}% complete" (pct = 50 base, +30 with "what you do", +20 with photo; assumed weights from prototype nudges) and nudge line.

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Photo | file (hidden input) | "Upload photo" / "Replace photo" | — | "PNG, JPEG or WebP, up to 2 MB. Without a photo, your initial shows on a coloured tile." | no | on change: type not PNG/JPEG/WebP → toast "Use a PNG, JPEG or WebP image."; > 2 MB → "That image is over 2 MB."; success toast "Photo updated"; "Remove" → "Photo removed. Your initial shows instead." |
| 2 | Name | text, 48px, radius 14px, 1.5px border, 15px | "Name" | "Your name" | — | yes | on save attempt (live): empty after trim → Save disabled + hint "Your name can't be empty."; max 60 chars (assumed — not in prototype); default = current name ("Nora Atelier") |
| 3 | What you do | text | "What you do" | "e.g. Ceramics studio owner" | "Shown next to your name in the members list." | no | trimmed; max 80 chars (assumed — not in prototype); default empty |
| 4 | Email | text, read-only (bg `var(--line2)`, muted, not-allowed cursor) | "Email" | — | "It's the address you sign in with. Change it in Account." | n/a | not editable here |

- Error display: hint text beside/above the Save button (13px muted; error copy as listed) + toast; no per-field red border in prototype.
- Submit: "Save changes" at the bottom of the section card, right-aligned on desktop, full-width sticky bar on mobile; disabled (bg `var(--line)`, text `var(--faint)`, default cursor) until the form is dirty and valid; hint "You have unsaved changes." when dirty.
- Loading: assumed — button shows 16px spinner and stays disabled while saving (not in prototype; save is instant).
- Success: toast; draft becomes the saved value; button returns to disabled.
- Dirty-state guard: none in prototype — closing Settings or switching tab discards the draft (assumed acceptable).
- Success toast: "Profile saved".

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

No page-specific popups (photo picker is the OS file dialog).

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
| Upload photo | upload (assumed) | 16 | no |
| Avatar initial | n/a — text | — | — |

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
| Identity card | — | no photo → initial tile | invalid file toasts |
| Completeness | — | "Add what you do to reach {pct+30}%." / "Add a photo to finish." / 100%: "All done. Looking good." | — |

## Copy

| Key | Exact string |
| --- | ------------ |
| settings.title | "Settings" |
| settings.search | "Search settings" |
| settings.close | "Close settings" |
| title | "Profile" |
| desc | "How you appear in magnozy. People in your workspace can see this." |
| eyebrow | "YOUR SETTINGS" |
| card.namePh | "Your name" (when empty) · "Add what you do" |
| photo | "Upload photo" · "Replace photo" · "Remove" · "PNG, JPEG or WebP, up to 2 MB. Without a photo, your initial shows on a coloured tile." |
| meter | "Profile" · "{N}% complete" |
| section | "About you" · "Name" · "What you do" · "Email" |
| hints | "Shown next to your name in the members list." · "It's the address you sign in with. Change it in Account." · "You have unsaved changes." · "Your name can't be empty." |
| save | "Save changes" |
| toasts | "Profile saved" · "Photo updated" · "Photo removed. Your initial shows instead." · "Use a PNG, JPEG or WebP image." · "That image is over 2 MB." |

Notes: Avatar background transition 250ms ease. Keyboard: Tab order = sidebar search → nav items → panel close → panel controls top to bottom; focus trapped in the Settings dialog; Esc closes the topmost confirm, then Settings; Enter in a single text field submits its section where noted.
