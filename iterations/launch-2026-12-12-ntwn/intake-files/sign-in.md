# Screen: Sign in

- Route: /login
- Purpose: Passwordless entry point. A person signs in or signs up with Google, a passkey, or a 6-digit email code.
- Entry points: First visit when signed out; "Sign out" in the identity menu; "Back to sign in" on Two-factor, Sign-in error, Workspace invitation (expired / revoked / wrong / signed out) and Onboarding step 1; "Decline" on an invitation.
- Exit points: New user (email code or Google) → /onboarding. Returning user (passkey) → ORG/automations with toast "Welcome back". Accounts with 2FA → /login/two-factor (assumed — the prototype reaches 2FA only from the screen gallery). Provider error → /auth/callback-error.
- Access: Public (signed-out only). A signed-in visitor is redirected to ORG/automations (assumed — not in prototype).
- Layout shell: Auth shell (split: brand panel + form column). No app header or nav.
- Breakpoints: desktop ≥ 900px (brand panel shown) · tablet 768–899px (form column only) · mobile ≤ 767px (form column only)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Brand panel (`aside`, aria-label "What magnozy does") | Logo, headline, scene carousel, carousel controls, 4 feature rows, trust line | Left. `flex:0 0 46%`, max-width 720px, margin 16px 0 16px 16px, radius 32px, bg #1E1730, text #fff, padding 36px 40px, full height minus 32px | Hidden (`display:none` below 900px) | Logo in the panel; the form column's logo is `visibility:hidden` at ≥ 900px so it is not shown twice |
| Form column top bar | Logo (34×34 tile, radius 11px, gradient #CDBDFF→#FFC2D4, rotate −5deg, Lucide `zap` 18px; wordmark "magnozy" Bricolage 800 21px, letter-spacing −.03em) left; theme toggle right | Padding 20px 24px 0. Logo hidden (panel shows it) | Logo visible | Theme toggle: pill bg var(--line2), border 1px var(--line), radius 20px, padding 4px, gap 2px; two 32×32 buttons (radius 10px). Active: bg var(--card), color var(--ink), shadow 0 1px 3px rgba(0,0,0,.15). Inactive: transparent, color var(--faint). Tooltips "Light mode" / "Dark mode" |
| Form column body | One of three steps: Email, Code, Signing-in | Centered vertically and horizontally, padding 24px 24px 48px, column width 100% max 410px | Same, full width minus 48px | Steps swap in place with `fw-rise` 350ms |
| Legal dialog | Terms or Privacy text | Centered dialog | Bottom sheet | Opens from footer links |

### Brand panel detail (desktop only)

| Element | Spec |
| ------- | ---- |
| Headline (h2) | "Every comment, story and DM, answered." Bricolage 800, clamp(32px, 3.3vw, 48px), line-height 1.06, letter-spacing −.04em, #fff. Words wrapped in highlight marks: "comment" bg #CDBDFF, "story" bg #FFC2D4 rotated 1.2deg, "DM" bg #B4EBCB (mark text #1E1730). |
| Scene stage | `role="group"`, aria-roledescription "carousel", aria-label "What magnozy does". Scenes absolutely stacked. |
| Scene anatomy | Trigger chip (DM Mono caps, Lucide icon 14px + label) → "them" bubble (max-width 78%, padding 8px 16px, radius 20px 20px 20px 6px, Bricolage 600 18px) → "magnozy replies" bubble (right-aligned, max 82%, padding 12px 16px, radius 20px 20px 6px 20px, bg #fff, text #1E1730, 14px/500; eyebrow "magnozy replies"; optional product row; optional button chip bg #FFE58A) → optional "got" chip. |
| Controls | 4 dot buttons (24×24 hit area; inner dot 8×8 rgba(255,255,255,.38); active dot 20×8 #CDBDFF; width/bg transition 250ms) + pause/play icon button. |
| Features (`ul`, 2×2 grid) | Tile 32×32 radius 10px + text 14px/600: clock #CDBDFF "Replies in seconds, 24/7"; mail #FFE58A "Collect emails & phones"; inbox #B4EBCB "Shared team inbox"; heart #FFC2D4 "Feels human: reply like a person". |
| Trust line | Instagram glyph 16px + DM Mono 11px "Official Meta API · magnozy never sees your Instagram password · Disconnect anytime". |

## Data display

Primitive: none — n/a, the screen shows no records.

## Forms

### Step "email" (default)

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Continue with Google | button | "Continue with Google" | — | — | — | n/a — starts OAuth |
| 2 | Continue with a passkey | button | "Continue with a passkey" | — | — | — | n/a — starts WebAuthn |
| 3 | email (`#fw-email`) | input type=email, autocomplete=email | "Email address" | "you@studio.com" | — | yes | On submit (button or Enter): trimmed value must match `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$` else "Enter a valid email address." Error clears on any input. Max length 254 (assumed — not in prototype). Default "" |

### Step "code"

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Change email | text button | "Change email" (Lucide `arrow-left` before) | — | — | — | n/a |
| 2 | code[0..5] | 6 × input type=text, inputmode=numeric, autocomplete=one-time-code; group aria-label "6-digit code"; each aria-label "Digit N of 6" | none visible | — | "We sent a 6-digit code to **{email}**. Enter it below." | yes | Digits only (non-digits stripped on input). On submit: fewer than 6 → "Enter all 6 digits." Server wrong → "That code isn't right. Try again." (boxes cleared, focus box 1). Server expired → "This code expired. Resend a new one." (boxes cleared, resend enabled immediately). |
| 3 | Verify & continue | button | "Verify & continue" | — | — | — | — |
| 4 | Resend | link button | "Didn't get it? Resend code" | — | Cooldown text "Resend available in {n}s" | — | 30s cooldown, counts down every 1000ms; on resend shows green message "A new code is on its way." and restarts 30s |

Code box behaviour: typing a digit advances focus; Backspace on an empty box clears and focuses the previous; ArrowLeft/ArrowRight move; Enter submits; pasting ≥ 2 digits fills from box 1 (max 6); typing 6+ digits into one box distributes them.

Code box style: flex 1, height 60px, radius 15px, Bricolage 800 26px, centred. Empty: border 1.5px var(--line), bg var(--card). Filled: border var(--pri-deep), bg var(--pri-soft). Error: border var(--danger). Focus: border var(--pri-deep), bg var(--card). Transition border/bg 150ms. Gap 8px.

- Error display: Below field, `role="alert"`, 13px/500, color var(--danger) (email error margin-top 7px; code message margin-top 10px). Info messages (e.g. resend) use var(--live).
- Submit: Email step "Continue" (Lucide `arrow-right` after), full width, height 52px, radius 16px, bg var(--pri), text var(--on-pri), 15px/700, margin-top 12px. Code step "Verify & continue", same style, margin-top 18px. Never disabled; double submits are ignored while busy.
- Loading: Email → label becomes "Sending code…" for ~800ms, then the Code step appears and focus goes to box 1. Code → label "Verifying…" (~900ms). Provider → whole column becomes the "Signing in…" state (~1200ms).
- Success: New user → /onboarding (first name derived from the email local part, letters only, capitalised; fallback "there"). Passkey → ORG/automations + toast "Welcome back".
- Dirty-state guard: n/a — nothing to lose; leaving the code step via "Change email" keeps the typed email.

### Button states

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| Provider buttons | h52, radius 16px, border 1.5px var(--line), bg var(--card), 15px/600; 28×28 mark tile (Google: white with 1px line border; passkey: #FFE58A with Lucide `fingerprint`) | border var(--ink), bg var(--line2) | 2px solid var(--pri-deep) outline, offset 2px | same as hover (assumed) | n/a — never disabled | Column switches to "Signing in…" |
| Primary (Continue / Verify) | bg var(--pri) | `filter:brightness(1.15)` | 2px var(--pri-deep) ring, offset 2px | brightness(1.15) (assumed) | n/a — never disabled | Label swaps to "Sending code…" / "Verifying…" |
| Email input | h52, padding 12px 16px, border 1.5px var(--line), radius 12px, 16px | — | border var(--pri-deep) (150ms) | — | — | — |
| Email input error | aria-invalid="true"; border unchanged in prototype (assumed: border var(--danger)) | | | | | |
| Change email / text buttons | transparent, var(--muted) 13.5px/600, min-h 40px, radius 12px | bg var(--line2) | focus ring | — | — | — |
| Links (Terms, Privacy, Resend) | color var(--fw-link) (#3D2A8C light, #E4DAFF dark), underline 1.5px offset 3px | color var(--fw-link-hover), underline 2px | ring | — | — | — |

## Popups

| Field | Value |
| ----- | ----- |
| Shape (desktop) | Centered dialog (Terms / Privacy policy) |
| Shape (mobile) | Bottom sheet with grab handle |
| Trigger | "Terms" or "Privacy policy" link in the footer line |
| Size | Width 100%, max 520px; max-height min(640px, 100dvh − 48px); padding 24px; radius 28px; scrolls inside |
| Dismiss | Overlay click, Esc, close button (Lucide `x` 18px; 44×44 on mobile) |
| Header | Title "Terms of service" or "Privacy policy"; sub "Last updated 1 December 2026"; close top-right |
| Footer | n/a — content only |
| Multi-step | no |
| Initial focus | Close button; Tab is trapped between first and last focusable; focus returns to the link on close |

Terms body: "Using magnozy." You use magnozy to answer comments, story replies and DMs on Instagram accounts you manage. / "Your content." Messages and contacts stay yours. You can export or delete them at any time. / "Fair use." Follow Instagram's rules. We may pause automations that send spam.
Privacy body: "What we keep." Your email, your workspace, and the conversations your automations handle. / "What we never see." Your Instagram or Meta password. You log in with Meta directly. / "Your choice." Disconnect an account or delete your data from Settings whenever you like.

## Multi-step flow

- Steps (ordered): 1 Email (or provider) → 2 Code → (Signing in… for providers) → destination.
- **Sequence varies by input?** Yes:
  - Email + valid code → Code step → /onboarding (new account) or ORG/automations (existing account, assumed) → /login/two-factor if 2FA is on (assumed).
  - "Continue with Google" → "Signing in…" → /onboarding (prototype) ; provider error → /auth/callback-error.
  - "Continue with a passkey" → "Signing in…" → ORG/automations + toast "Welcome back".
- Progress indicator: none.
- Navigation: "Change email" returns to the Email step (resend timer cleared, email kept, focus to email input after 60ms).
- Per-step validation: blocks next (see Forms).
- Edit mode: n/a — not editable content.

## Preview / animated panels

| Field | Value |
| ----- | ----- |
| Surfaces | 4 scenes in the brand panel carousel |
| Switching | Automatic every 4000ms, plus dot buttons (manual) and pause/play |
| Surface per input type | 1 "Comment on your reel" (Lucide `clapperboard`/reel mark): them "link please" (#CDBDFF on #2E1F73) → "Here's the link you asked for!" + button "Get the guide" (Lucide `link`). 2 "Story reply" (`camera`): them "price?" (#FFC2D4 / #7A1639) → "Here it is. Tap to shop:" + product "Linen tote" "$48" + button "Shop now" (`tag`). 3 "New follower" (`user-plus`): reply first "Welcome! Want 10% off your first order?" + button "Get my email list" (`mail`), then them "nora@studio.co" in DM Mono 14px (#B4EBCB / #0B4A2E), then got chip "Email collected" (`check`). 4 "Comment during your Live" (`radio`): them "how do I join?" (#FFE58A / #5C4300) → "Here's your spot, sent while you're still live." + button "Join the waitlist" (`zap`) |
| Frame sequence | Scene in: opacity 0→1, translateY 8px→0 (450ms ease). Bubbles in the active scene animate `fw-bubble` 400ms with delays: data-b2 250ms, data-b3 900ms, data-b4 1500ms |
| Frame durations | 4000ms per scene, loops 1→4→1 |
| Progressive reveal | them bubble at 250ms, reply at 900ms (or reply at 250ms then them at 900ms for scene 3), got chip at 1500ms |
| Static fallback | Rotation does not run when: `prefers-reduced-motion: reduce` (starts paused), tab hidden, viewport < 900px, or user pressed pause. Reduced motion removes transitions. Pause label "Pause the scenes" / "Play the scenes"; dot aria "Show scene N of 4: {trigger}"; slide aria "N of 4: {trigger}" |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Logo tile | Lucide `zap` | 18px | no (wordmark beside) |
| Theme toggle | Lucide `sun` / `moon` | 15px | yes (aria-label) |
| Google | Simple Icons `google` | 17px | no |
| Passkey | Lucide `fingerprint` | 17px | no |
| Continue | Lucide `arrow-right` | 17px | no |
| Change email | Lucide `arrow-left` | 16px | no |
| Code step tile (58×58, radius 18px, #CDBDFF, rotate −6deg) | Lucide `mail` | 26px | no |
| Carousel pause/play | Lucide `pause` / `play` | 14px | yes |
| Features | Lucide `clock`, `mail`, `inbox`, `heart` | 16px | no |
| Trust line | Simple Icons `instagram` | 16px | no |

Library: Lucide (stroke 2) + Simple Icons for brands · Weight: 2px stroke

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Step content | `fw-rise` opacity 0→1, translateY 14px→0 | 350ms | ease |
| Carousel scene | opacity, transform | 450ms | ease |
| Scene bubbles | `fw-bubble` (translateY 8px, scale .96 → 1) | 400ms | ease |
| Carousel dot | width, background | 250ms | ease |
| Signing-in spinner (46px, 4px border, top var(--pri-deep)) | rotate 360 | 800ms linear infinite | linear |
| Input focus | border-color | 150ms | ease |

Reduced-motion: carousel starts paused; all animations and transitions shortened to 0.01ms.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Email step | Button "Sending code…" | Empty email on submit → "Enter a valid email address." | Invalid format → same string |
| Code step | Button "Verifying…" | Submit with < 6 digits → "Enter all 6 digits." | Wrong → "That code isn't right. Try again."; expired → "This code expired. Resend a new one." |
| Provider return | Spinner + "Signing you in…" / "Finishing up with your provider. Just a moment." (`role="status"`) | n/a | → /auth/callback-error |
| Offline | Toast "You're offline. Check your connection and try again." (assumed — not in prototype) | n/a | n/a |

## Keyboard + focus

- Initial focus: email input (focused 60ms after the screen opens).
- Tab order: theme Light → Dark → Google → Passkey → Email → Continue → Terms → Privacy. Brand panel controls (dots, pause) come first in DOM order on desktop.
- Enter in email submits. In code boxes Enter verifies; arrows/backspace as above.
- On entering the Code step focus goes to box 1.

## Copy

| Key | Exact string |
| --- | ------------ |
| title | Welcome to magnozy |
| subtitle | Sign in, or create your account in a minute. No password needed. |
| google | Continue with Google |
| passkey | Continue with a passkey |
| divider | or with email (DM Mono 10.5px, uppercase, letter-spacing .08em) |
| emailLabel | Email address |
| emailPlaceholder | you@studio.com |
| continue | Continue |
| sending | Sending code… |
| emailError | Enter a valid email address. |
| legal | By continuing you agree to our Terms and Privacy policy. |
| changeEmail | Change email |
| codeTitle | Check your email |
| codeBody | We sent a 6-digit code to {email}. Enter it below. |
| verify | Verify & continue |
| verifying | Verifying… |
| resend | Didn't get it? Resend code |
| resendWait | Resend available in {n}s |
| resent | A new code is on its way. |
| codeShort | Enter all 6 digits. |
| codeWrong | That code isn't right. Try again. |
| codeExpired | This code expired. Resend a new one. |
| signingTitle | Signing you in… |
| signingBody | Finishing up with your provider. Just a moment. |
| welcomeToast | Welcome back |

## Notes

- Prototype-only: the dashed note "Prototype: any 6 digits work. 000000 and 111111 show the two error states." is not part of the product.
- Email title clamp(30px, 4vw, 40px); code title clamp(30px, 4.6vw, 38px); both Bricolage 800, letter-spacing −.04em, line-height 1.05.
