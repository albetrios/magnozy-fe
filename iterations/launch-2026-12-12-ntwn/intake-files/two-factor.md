# Screen: Two-factor authentication

- Route: /login/two-factor
- Purpose: Second sign-in step for accounts with an authenticator app: enter a 6-digit TOTP code or a recovery code.
- Entry points: After a successful first factor on /login for an account with 2FA turned on (Settings › Security).
- Exit points: Success → ORG/automations with toast. "Back to sign in" → /login.
- Access: Public, but only reachable with a pending first-factor session (assumed — the prototype opens it from the screen gallery).
- Layout shell: Auth shell (same as Sign in: brand panel ≥ 900px + form column). The brand panel shows the Sign-in carousel.
- Breakpoints: desktop ≥ 900px · tablet 768–899px (form only) · mobile ≤ 767px (form only)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Brand panel | Identical to Sign in (headline, 4-scene carousel, features, trust line) | Left 46%, max 720px | Hidden < 900px | See sign-in.md |
| Top bar | Logo (hidden ≥ 900px), theme toggle | padding 20px 24px 0 | Logo visible | — |
| Form column | Back link, icon tile, title, subtitle, code boxes or recovery input, message, trust switch, Verify button, mode switch link | Centered, max-width 410px | Full width, 24px side padding | Content animates in with `fw-rise` 350ms |

## Data display

Primitive: none — n/a, no records shown.

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Back to sign in | text button | "Back to sign in" (Lucide `arrow-left`) | — | — | — | n/a |
| 2a | code[0..5] (mode "code", default) | 6 × numeric inputs, group aria-label "6-digit code", each "Digit N of 6", autocomplete one-time-code | none | — | "Enter the 6-digit code from your authenticator app." | yes | On submit: < 6 digits → "Enter all 6 digits." Wrong → "That code isn't right. Try again." (boxes cleared, focus box 1). 3rd wrong try and later → "Too many tries. Use a recovery code or wait." Digits only |
| 2b | recovery (mode "recovery") | text, autocomplete off, aria-label "Recovery code" | none | "XXXX-XXXX-XXXX" | "Enter one of your saved recovery codes." | yes | On input: uppercased, non A–Z/0–9 stripped, max 12 characters, auto-grouped in 4s with "-". On submit: < 12 characters → "Enter the full recovery code." Wrong → "That recovery code isn't right. Try another." (field cleared) |
| 3 | trust | switch (`role="switch"`, aria-checked) | "Trust this device for 30 days" | — | — | no | Default off |
| 4 | Verify & continue | primary button | "Verify & continue" | — | — | — | — |
| 5 | Mode switch | link button | "Use a recovery code instead" / "Use authenticator code instead" | — | — | — | Switching clears the input and any message; focus moves to box 1 or the recovery input |

Code box behaviour and styling identical to sign-in.md (60px high, radius 15px, Bricolage 800 26px; empty / filled #E9E2FF + var(--pri-deep) border / error var(--danger) border).
Recovery input: width 100%, min-height 60px, padding 12px 16px, border 1.5px var(--line), radius 12px, DM Mono 20px, letter-spacing .12em, centred; focus border var(--pri-deep).
Trust switch: track 36×20, radius 999px, off var(--faint), on var(--switch-on) #17A566; knob 16×16 white, left 2px → 18px, shadow 0 1px 2px rgba(0,0,0,.25); 150ms. Whole row is the button, min-height 48px, 14px/500, gap 12px.

- Error display: Below the input, `role="alert"`, 13px/500, var(--danger), margin-top 10px.
- Submit: "Verify & continue", full width, min-height 52px, radius 16px, var(--pri) / var(--on-pri), 15px/700, margin-top 12px. Enter in any box or the recovery input submits.
- Loading: label "Verifying…" for the request (~900ms); repeat clicks ignored.
- Success: ORG/automations + toast "Welcome back" (trust off) or "Welcome back. This device is trusted for 30 days." (trust on).
- Lockout: after 3 wrong codes the message switches to the lockout string; the code mode stays usable (prototype does not hard-block). Recommended server behaviour: block code attempts for 5 minutes (assumed — not in prototype).
- Dirty-state guard: n/a.

### Interactive states

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| Back to sign in | transparent, var(--muted) 13.5px/600, min-h 40px, radius 12px | bg var(--line2) | 2px var(--pri-deep) ring, offset 2px | — | n/a | n/a |
| Code box | see above | — | border var(--pri-deep), bg var(--card) | — | n/a | locked during verify (assumed) |
| Trust switch | off grey / on green | — | ring | knob slides | n/a | n/a |
| Verify | var(--pri) | brightness 1.15 | ring | — | n/a — never disabled | "Verifying…" |
| Mode link | var(--pri-deep) 13.5px/600 underline offset 3px | link-hover colour | ring | — | n/a | n/a |

## Popups

| Field | Value |
| ----- | ----- |
| Shape (desktop) | n/a — no popup on this screen |
| Shape (mobile) | n/a |
| Trigger | n/a |
| Size | n/a |
| Dismiss | n/a |
| Header | n/a |
| Footer | n/a |
| Multi-step | n/a |
| Initial focus | n/a |

## Multi-step flow

- Steps (ordered): single step with two modes (authenticator code ⇄ recovery code).
- **Sequence varies by input?** Mode link toggles between code and recovery; both end at ORG/automations.
- Progress indicator: none.
- Navigation: "Back to sign in" → /login (clears everything). Not skippable.
- Per-step validation: blocks submit (see Forms).
- Edit mode: n/a.

## Preview / animated panels

| Field | Value |
| ----- | ----- |
| Surfaces | Brand panel carousel — identical to Sign in (4 scenes) |
| Switching | Prototype only auto-rotates when view is Sign in; on this screen the current scene stays static |
| Surface per input type | n/a — not input-driven |
| Frame sequence | See sign-in.md |
| Frame durations | 4000ms (Sign in only) |
| Progressive reveal | See sign-in.md |
| Static fallback | First scene shown; dots and pause still work |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Back | Lucide `arrow-left` | 16px | no |
| Header tile (58×58, radius 18px, #FFE58A, rotate −6deg) | Lucide `lock` | 26px | no |
| Theme toggle | Lucide `sun` / `moon` | 15px | yes |

Library: Lucide · Weight: 2px stroke

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Form content | `fw-rise` | 350ms | ease |
| Switch knob | left | 150ms | ease |
| Code box | border/background | 150ms | ease |

Reduced-motion: animations and transitions reduced to 0.01ms.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Code mode | "Verifying…" | "Enter all 6 digits." | "That code isn't right. Try again." / "Too many tries. Use a recovery code or wait." |
| Recovery mode | "Verifying…" | "Enter the full recovery code." | "That recovery code isn't right. Try another." |
| Session expired | n/a | n/a | Redirect to /login with "Your sign-in timed out. Start again." (assumed — not in prototype) |

## Keyboard + focus

- Initial focus: code box 1 (40ms after open). In recovery mode: the recovery input.
- Tab order: Back to sign in → boxes 1–6 (or recovery input) → Trust switch → Verify → mode link.
- Enter submits; Space toggles the switch; arrows/Backspace navigate code boxes; paste fills from box 1.

## Copy

| Key | Exact string |
| --- | ------------ |
| back | Back to sign in |
| title | Two-factor authentication |
| subCode | Enter the 6-digit code from your authenticator app. |
| subRecovery | Enter one of your saved recovery codes. |
| recPlaceholder | XXXX-XXXX-XXXX |
| trust | Trust this device for 30 days |
| verify | Verify & continue |
| verifying | Verifying… |
| toRecovery | Use a recovery code instead |
| toCode | Use authenticator code instead |
| errShort | Enter all 6 digits. |
| errRecShort | Enter the full recovery code. |
| errWrong | That code isn't right. Try again. |
| errLock | Too many tries. Use a recovery code or wait. |
| errRecWrong | That recovery code isn't right. Try another. |
| toast | Welcome back |
| toastTrusted | Welcome back. This device is trusted for 30 days. |

## Notes

- Prototype-only: dashed note "Prototype: any 6 digits work. 000000 is wrong, and three wrong tries shows the lockout message." — exclude.
- Title clamp(30px, 4.6vw, 38px), Bricolage 800, margin-top 20px.
