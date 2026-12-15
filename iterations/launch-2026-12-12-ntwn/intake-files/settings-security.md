# Screen: Settings — Security

- Route: /organization/:organizationSlug/settings/security
- Purpose: Manage sign-in methods (email code, Google, passkeys), two-factor with recovery codes, and trusted devices.
- Entry points: User avatar menu → "Security"; Settings sidebar "Security"; deep link.
- Exit points: Other tabs; close Settings.
- Access: Any signed-in user (personal). Every change except trusted-device revokes requires re-authentication.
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
| Section "Sign-in methods" | rows: Email code ("Always on" chip, no action); Google (Simple Icons google mark tile, "Linked"/"Not linked", "Link"/"Unlink") | list | list | — |
| Section "Passkeys" | header action "Add a passkey" (plus); field "Name for the next passkey (optional)"; rows (key tile, name, "Added {D Mon YYYY}", "Remove" danger) | action top-right of card | action full width under description | — |
| Section "Two-factor authentication" | row: lock tile, "On"/"Off", sub, switch; "Regenerate recovery codes" when on; note | list | list | — |
| Section "Trusted devices" | header action "Revoke all" (when any); rows: device · browser, "Trusted until {D Mon YYYY}", "Revoke" | list | list | — |

## Data display

Primitive: list (section rows)

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | n/a — rows: 40px coloured icon tile (radius 12px) · title (600 15px) + tags · sub (13px muted) · actions/switch right |
| Column widths     | icon 40px; text flex 1; actions auto |
| Sortable          | n/a — fixed order |
| Row height        | min 64px, padding 12px 0, 1px `var(--line2)` divider |
| Row click         | none (buttons/switches only) |
| Row actions       | Google Link/Unlink; passkey Remove; 2FA switch; Regenerate recovery codes; trusted device Revoke / Revoke all |
| Selection         | n/a |
| Mobile behaviour  | actions wrap below the text, full row width |
| Pagination        | n/a |

Switch: `role="switch"` 36×20px track radius 999px (on `var(--switch-on)` #17A566, off `var(--faint)`), 16px white knob at left 2px/18px, background+left transition 150ms; hover brightness 1.05 (assumed); focus ring 2px `var(--pri-deep)` offset 2px (assumed); disabled 50% opacity (assumed).
Buttons: secondary min-height 40px, padding 0 16px, radius 12px, 1.5px `var(--line)` border, 600 13.5px; hover `var(--line2)`; danger variant `var(--danger)` text + danger border, hover `var(--danger-tint)`; focus ring 2px `var(--pri-deep)` (assumed); disabled 50% opacity; loading spinner (assumed — not in prototype).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Passkey name | text 48px | "Name for the next passkey (optional)" | "e.g. Work laptop" | "Leave it empty to use the device type." | no | trimmed; empty → device type name (e.g. "iPhone 15, Face ID"); max 40 chars (assumed — not in prototype); cleared after add |
| 2 | Two-factor | switch | "On"/"Off" | — | "You'll be asked for a 6-digit code on new devices." / "Recommended if you manage more than one account." | no | default Off; on → re-auth → recovery codes dialog; off → confirm → re-auth |

- Error display: toasts; re-auth failure assumed toast "That code didn't work. Try again" (not in prototype).
- Submit: per-action buttons; no Save button.
- Loading: assumed spinner on the triggering button while the server confirms (not in prototype).
- Success: toasts "Google linked. You can sign in with it now." · "Google unlinked" · "Passkey added" · "Passkey removed" · "Two-factor is off" · "{device} is no longer trusted" · "All trusted devices revoked".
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

Page dialogs (all shared confirm alertdialog):
- Unlink Google: "Unlink Google?" / "You won't be able to sign in with Google until you link it again. Your email code still works." / "Keep linked" · "Unlink" (danger) → re-auth.
- Remove passkey: "Remove this passkey?" / "{name} will no longer be able to sign in to your account." / "Cancel" · "Remove passkey" (danger) → re-auth ("remove a passkey").
- Turn off 2FA: "Turn off two-factor?" / "Your account will only be protected by your sign-in method." / "Turn off" (danger) → re-auth ("turn off two-factor").
- Recovery codes (after turning on, or regenerate): title "Save your recovery codes" / "Your new recovery codes"; body "Two-factor is on. Here are your 10 recovery codes. Each works once, and this is the only time they're shown." / "Each code works once. This is the only time they're shown, so save them now."; code block DM Mono 13.5px, 10 lines `XXXX-XXXX-XXXX` (alphabet A–Z minus I, L, O plus 2–9), bg `var(--line2)`, radius 14px; single button "I've saved them" (no Cancel; assumed: add Copy and Download buttons).
- Regenerate: "Regenerate recovery codes?" / "You get 10 new codes. Your old codes stop working straight away." / "Regenerate" → re-auth → codes dialog.
- Revoke all: "Revoke all trusted devices?" / "Every device will ask for a two-factor code at its next sign-in." / "Revoke all" (danger).

Re-authentication dialog (used before sensitive actions): title "Confirm it's you" (shield icon); body with passkeys: "Use a passkey, or a 6-digit code we email to {email}, before you {action}." primary "Use a passkey", alt "Email me a code"; without passkeys: "Enter the 6-digit code we email to {email} before you {action}." primary "Email me a code". Success toasts "Passkey checked" / "Code checked." (prototype appends "Prototype: no email was sent." — prototype-only).

## Multi-step flow

- Steps (ordered): e.g. Turn on 2FA → re-auth → recovery codes; Turn off → confirm → re-auth.
- **Sequence varies by input?** yes — Link Google: direct (assumed OAuth redirect in production); Unlink: confirm → re-auth. Add passkey: re-auth → device prompt (assumed WebAuthn) → row added. 2FA on: re-auth → codes; 2FA off: confirm → re-auth. Regenerate: confirm → re-auth → codes. Revoke: no re-auth. Re-auth variant depends on having passkeys (passkey primary + email alt) vs none (email code only).
- Progress indicator: none
- Navigation: Cancel at any step aborts with no change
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
| Email code / Google / passkey / 2FA rows | mail / google (Simple Icons) / key-round / lock | 19 | no |
| Add a passkey | plus | 16 | no |
| Linked chip | check | 12 | no |
| Trusted device | monitor / smartphone | 19 | no |
| Confirm sticker | shield | 22 | no |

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
| Passkeys | — | "No passkeys yet. Add one to skip the email code." | re-auth failure toast (assumed) |
| Trusted devices | — | "No trusted devices. You'll be asked for a code at every new sign-in." ("Revoke all" hidden) | — |
| Recovery codes | — | hidden row when 2FA off | — |

## Copy

| Key | Exact string |
| --- | ------------ |
| settings.title | "Settings" |
| settings.search | "Search settings" |
| settings.close | "Close settings" |
| title | "Security" |
| desc | "How you sign in, and the extra checks that protect your account." |
| signin | "Sign-in methods" · "magnozy never uses passwords. Sign in with an email code, Google or a passkey." · "Email code" · "A 6-digit code sent to {email}" · "Always on" · "Google" · "Linked to {email}" / "Not linked" · "Linked" · "Link" / "Unlink" |
| passkeys | "Passkeys" · "Sign in with your fingerprint, face or device PIN. Name each one so you can tell them apart." · "Add a passkey" · "Added {D Mon YYYY}" · "Remove" |
| twofa | "Two-factor authentication" · "Ask for a code from your authenticator app after you sign in." · "On" / "Off" · "Regenerate recovery codes" · "Recovery codes are shown once. Lost them? Regenerate a new set." |
| trusted | "Trusted devices" · "Devices where you ticked “Trust this device for 30 days”. They skip the two-factor code until the date shown." · "Revoke all" · "{device} · {browser}" · "Trusted until {D Mon YYYY}" · "Revoke" |

Notes: Dates `D Mon YYYY` (en, e.g. "12 Oct 2026"), workspace tz Asia/Kolkata (assumed). Seed: Google linked, 2FA off, 1 passkey "MacBook Pro, Touch ID", trusted "MacBook Pro · Chrome" until 12 Dec 2026 and "iPhone 15 · Safari" until 3 Dec 2026. Keyboard: Tab order = sidebar search → nav items → panel close → panel controls top to bottom; focus trapped in the Settings dialog; Esc closes the topmost confirm, then Settings; Enter in a single text field submits its section where noted.
