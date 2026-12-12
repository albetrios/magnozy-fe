# Screen: Settings — Appearance

- Route: /organization/:organizationSlug/settings/appearance
- Purpose: Pick the light or dark theme and reduce motion.
- Entry points: User avatar menu → "Theme"; Settings sidebar "Appearance" (value "Light"/"Dark"); deep link.
- Exit points: Other tabs; close Settings.
- Access: Any signed-in user (personal).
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
| Section "Theme" | 2 theme cards: "Light" (sun) and "Dark" (moon), each with a 118px mini preview (app bar, incoming bubble, outgoing bubble) | flex row, cards `flex:1 1 220px`, max-width 320px, padding 12px, radius 20px; selected = 2px `var(--ink)` border + `3px 4px 0 var(--hard)` shadow; unselected 2px `var(--line)` | cards stack full width | preview colours Light: bg `#F6F3FA`, bar `#FFFFFF`, in `#CDBDFF`, out `#1E1730`; Dark: bg `#15111F`, bar `#1F1930`, in `#CDBDFF`, out `#F3EEFF` |
| Section "Motion" | row: zap tile, "Reduce motion", sub, switch | list row | list row | — |

## Data display

Primitive: cards (theme picker)

| Field      | Value |
| ---------- | ----- |
| Grid       | 2 cards in a wrapping row (min 220px each) desktop; 1 column ≤ 480px |
| Anatomy    | preview 118px (radius 13px, 1px border) → icon 16px + label (700 15px) |
| Meta line  | n/a — label only |
| Truncation | n/a |
| Actions    | whole card is a button (`aria-pressed`); hover border `var(--ink)` 50% (assumed); focus ring 2px `var(--pri-deep)`; active = selected style |
| Mobile     | stacked, full width |

Switch: `role="switch"` 36×20px track radius 999px (on `var(--switch-on)` #17A566, off `var(--faint)`), 16px white knob at left 2px/18px, transitions 150ms; focus ring 2px `var(--pri-deep)` (assumed).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Theme | 2-option toggle (buttons, aria-pressed) | "Theme" | — | — | yes | default Light; saves immediately, applies `data-theme="dark"` to the app; saved to the account (follows to every device) |
| 2 | Reduce motion | switch | "Reduce motion" | — | "Turns off the moving wires, floating stickers and scroll effects. Saved on this device only." | no | default off (assumed: default = OS `prefers-reduced-motion`); saved in local storage |

- Error display: n/a (assumed toast on theme save failure; theme still applies locally).
- Submit: none, instant apply.
- Loading: none.
- Success: theme switches instantly; nav value updates.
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
| Light / Dark | sun / moon | 16 | no |
| Reduce motion | zap | 19 | no |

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

Reduced-motion: all settings animations disabled; the theme swap is instant (no cross-fade). Turning on "Reduce motion" here applies the same degradations app-wide.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Settings panel | skeleton section cards ×2, 160px (assumed — not in prototype) | n/a — page always has content | "Couldn't load settings. Try again" + retry (assumed — not in prototype) |
| Settings search | — | "No settings match that search." (nav filters by label, case-insensitive, live; empty groups hidden) | — |
| Theme | — | n/a | — |

## Copy

| Key | Exact string |
| --- | ------------ |
| settings.title | "Settings" |
| settings.search | "Search settings" |
| settings.close | "Close settings" |
| title | "Appearance" |
| desc | "Saved to your account, so your theme follows you on every device." |
| theme | "Theme" · "Light" · "Dark" |
| motion | "Motion" · "Reduce motion" · "Turns off the moving wires, floating stickers and scroll effects. Saved on this device only." |
| nav.value | "Light" / "Dark" |

Notes: Reduce motion ON sets the app to calm mode (equivalent to prefers-reduced-motion) regardless of OS setting. Keyboard: Tab order = sidebar search → nav items → panel close → panel controls top to bottom; focus trapped in the Settings dialog; Esc closes the topmost confirm, then Settings; Enter in a single text field submits its section where noted.
