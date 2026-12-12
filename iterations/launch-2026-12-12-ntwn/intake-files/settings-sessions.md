# Screen: Settings — Sessions

- Route: /organization/:organizationSlug/settings/sessions
- Purpose: See every device signed in to your account and sign them out.
- Entry points: Settings sidebar "Sessions" (value shows the count, e.g. "3"); deep link.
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
| Section "Signed-in devices" | header action "Sign out everywhere else" (only when other sessions exist); rows: device icon, "{Device} · {Browser}", "This device" chip (current), sub "Active now" / "Last active {2h ago}", "Sign out" on non-current rows | list | list, actions wrap | current device always first |

## Data display

Primitive: list (section rows)

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | n/a — rows: 40px coloured icon tile (radius 12px) · title (600 15px) + tags · sub (13px muted) · actions/switch right |
| Column widths     | icon 40px; text flex 1; actions auto |
| Sortable          | n/a — fixed order |
| Row height        | min 64px, padding 12px 0, 1px `var(--line2)` divider |
| Row click         | none (buttons/switches only) |
| Row actions       | "Sign out" per non-current session (aria "Sign out {device}"); header "Sign out everywhere else" |
| Selection         | n/a |
| Mobile behaviour  | actions wrap below the text, full row width |
| Pagination        | n/a |

Default order: current session first, then by last active, most recent first. Relative times use fwAgo ("2h ago", "3d ago").
Buttons: secondary min-height 40px, padding 0 16px, radius 12px, 1.5px `var(--line)` border, 600 13.5px; hover `var(--line2)`; danger variant `var(--danger)` text + danger border, hover `var(--danger-tint)`; focus ring 2px `var(--pri-deep)` (assumed); disabled 50% opacity; loading spinner (assumed — not in prototype).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| — | n/a | n/a — no inputs on this page | — | — | — | — | — |

- Error display: toast (assumed "Couldn't sign that device out. Try again").
- Submit: per-row buttons.
- Loading: assumed spinner on the row button.
- Success: row removed; toasts "{Device} signed out" · "Signed out everywhere else".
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

Page dialogs:
- "Sign out this session?" / "{Device} will be signed out immediately." / "Cancel" · "Sign out" (danger). No re-auth.
- "Sign out everywhere else?" / "{N} other device(s) will be signed out immediately. This device stays signed in." / "Cancel" · "Sign out others" (danger) → re-auth ("sign out everywhere else").

Re-authentication dialog (used before sensitive actions): title "Confirm it's you" (shield icon); body with passkeys: "Use a passkey, or a 6-digit code we email to {email}, before you {action}." primary "Use a passkey", alt "Email me a code"; without passkeys: "Enter the 6-digit code we email to {email} before you {action}." primary "Email me a code". Success toasts "Passkey checked" / "Code checked." (prototype appends "Prototype: no email was sent." — prototype-only).

## Multi-step flow

- Steps (ordered): Sign out everywhere else → confirm → re-auth → done
- **Sequence varies by input?** yes — single-session sign-out: confirm only; everywhere else: confirm + re-auth (passkey or email code per Account setup).
- Progress indicator: none
- Navigation: Cancel aborts
- Per-step validation: re-auth must succeed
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
| Desktop / phone session | monitor / smartphone | 19 | no |
| This device chip | check | 12 | no |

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
| Device list | — | only this device: header action hidden, single row with "This device" | — |

## Copy

| Key | Exact string |
| --- | ------------ |
| settings.title | "Settings" |
| settings.search | "Search settings" |
| settings.close | "Close settings" |
| title | "Sessions" |
| desc | "Devices currently signed in to your account." |
| section | "Signed-in devices" · "Sign out everywhere else" |
| row | "{Device} · {Browser}" · "This device" · "Active now" · "Last active {N}h ago" · "Sign out" |
| nav.value | "{N}" sessions count |

Notes: Seed: MacBook Pro · Chrome (this device), iPhone 15 · Safari (2h ago), Windows PC · Edge (3d ago). Keyboard: Tab order = sidebar search → nav items → panel close → panel controls top to bottom; focus trapped in the Settings dialog; Esc closes the topmost confirm, then Settings; Enter in a single text field submits its section where noted.
