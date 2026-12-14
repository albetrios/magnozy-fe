# Screen: Settings — Account

- Route: /organization/:organizationSlug/settings/account
- Purpose: Account identity details, the workspace that opens at sign-in, and deleting your account.
- Entry points: Settings sidebar "Account"; Profile email hint; deep link.
- Exit points: Other tabs; "Transfer ownership"/"Delete workspace" in the blocking dialog → General tab; close Settings.
- Access: Any signed-in user. Account deletion is blocked while you own a team workspace (Owner of Nora's Studio) — dialog sends you to General.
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
| Section "Account information" | rows: Account ID (DM Mono "acct_7Qx2Nf04Lm" + "Copy"), Email ("nora@studio.com" + "Verified" chip + "Change email"), Role (role chip + "In {Workspace}") | list rows: 40px coloured icon tile, title 600, sub muted, tags, actions right (min-height 40px, radius 12px) | actions wrap under text | — |
| Section "Workspace at sign-in" | description + "Open this workspace first" select listing workspaces | select 48px | full width | options: Nora's Studio, Studio Collective, Homegrown Farm |
| Section "Danger zone" | "Delete your account" row + danger "Delete account" button | title in `var(--danger)` | same | — |

## Data display

Primitive: list (section rows)

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | n/a — rows: icon tile · title/sub · tags · actions |
| Column widths     | icon 40px; text flex; actions auto |
| Sortable          | n/a |
| Row height        | min 64px, padding 12px 0, divider 1px `var(--line2)` |
| Row click         | none; only buttons |
| Row actions       | "Copy" (toast "Account ID copied"), "Change email", "Delete account" |
| Selection         | n/a |
| Mobile behaviour  | stacked rows, buttons wrap below |
| Pagination        | n/a |

Role chip icons: Owner crown, Admin shield, Editor tag, Viewer eye.

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Workspace at sign-in | select | "Open this workspace first" | — | "Choose which workspace opens when you sign in." | yes | saves on change; toast "{Workspace} opens first from now on"; default = current workspace |
| 2 | New email (via "Change email") | dialog body only in prototype | "Change your email" | — | "Prototype: you'd enter the new address here and we'd send a link to it. Your email changes once you open the link." | yes | assumed — not in prototype: email format check on submit, error "Enter a valid email address"; re-auth "change your email" required first |

- Error display: toasts.
- Submit: select autosaves; no Save button on this page.
- Loading: none (instant).
- Success: toasts as listed.
- Dirty-state guard: n/a (autosave).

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
- Change email: re-auth ("change your email") → dialog "Change your email" (body above is prototype-only text; real build: email input + "Send link").
- Delete account while owning a workspace: "Transfer or delete your workspace first" / "You own Nora's Studio, a team workspace. Give it a new owner, or delete it, before you delete your account." / primary "Transfer ownership", alt "Delete workspace" (both → General; if not currently in Nora's Studio: toast "Switch to Nora's Studio from the top-left menu, then open General").
- Delete account otherwise: "Delete your account?" / "This action is permanent and cannot be undone. You'll be signed out of every workspace." / "Cancel" · "Delete account" (danger) → re-auth ("delete your account").

Re-authentication dialog (used before sensitive actions): title "Confirm it's you" (shield icon); body with passkeys: "Use a passkey, or a 6-digit code we email to {email}, before you {action}." primary "Use a passkey", alt "Email me a code"; without passkeys: "Enter the 6-digit code we email to {email} before you {action}." primary "Email me a code". Success toasts "Passkey checked" / "Code checked." (prototype appends "Prototype: no email was sent." — prototype-only).

## Multi-step flow

- Steps (ordered): Delete account → (owner block dialog) OR (confirm → re-auth → done)
- **Sequence varies by input?** yes — if you own a team workspace: single blocking dialog routing to General; otherwise confirm dialog → "Confirm it's you" → sign out (prototype toast "Prototype: nothing was deleted"). Re-auth: has passkeys → passkey primary + email alt; no passkeys → email code only.
- Progress indicator: none
- Navigation: Cancel at any step aborts
- Per-step validation: re-auth must succeed before deletion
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
| Copy | copy | 16 | no |
| Account ID / Email / Role rows | hash / mail / crown | 19 | no |
| Danger row | triangle-alert | 19 | no |
| Verified chip | check | 12 | no |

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
| Account info | — | — | copy failure silent; toast still "Account ID copied" |
| Delete | — | — | blocked state described above |

## Copy

| Key | Exact string |
| --- | ------------ |
| settings.title | "Settings" |
| settings.search | "Search settings" |
| settings.close | "Close settings" |
| title | "Account" |
| desc | "Details about your account, and the things that can't be undone." |
| info | "Account information" · "Account ID" · "Copy" · "Email" · "Verified" · "Change email" · "Role" · "In {Workspace}" |
| home | "Workspace at sign-in" · "Choose which workspace opens when you sign in." · "Open this workspace first" |
| danger | "Danger zone" · "Deleting your account removes your profile and signs you out of every workspace." · "Delete your account" · "You own Nora's Studio. Transfer ownership or delete the workspace first." / "This is permanent and can't be undone." · "Delete account" |
| toasts | "Account ID copied" · "{Workspace} opens first from now on" |

Notes: Prototype strings beginning "Prototype:" are prototype-only. Keyboard: Tab order = sidebar search → nav items → panel close → panel controls top to bottom; focus trapped in the Settings dialog; Esc closes the topmost confirm, then Settings; Enter in a single text field submits its section where noted.
