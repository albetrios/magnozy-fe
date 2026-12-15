# Screen: Sign-in failed

- Route: /auth/callback-error
- Purpose: Shown when Google (or another identity provider) returns to magnozy cancelled or with an error.
- Entry points: OAuth callback with `error` param, user cancelled on the provider's consent screen, or state mismatch.
- Exit points: "Back to sign in" → /login.
- Access: Public.
- Layout shell: Public shell (full-bleed page: logo + theme toggle top bar, centred content, no app nav).
- Breakpoints: desktop ≥ 768px · tablet 768–1023px (same as desktop) · mobile ≤ 767px

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Page background | Fixed full-viewport layer, z-index 100, scrolls vertically | radial-gradient(700px 420px at 100% 0%, rgba(180,235,203,.5), transparent 62%), radial-gradient(640px 420px at 0% 100%, rgba(255,194,212,.42), transparent 60%), var(--paper) | Same | — |
| Top bar | Logo (34px tile + "magnozy" 21px) left; Light/Dark toggle right | padding 20px 24px 0 | Same | Toggle spec in sign-in.md |
| Content | Icon tile, h1, body, button | Centred both axes, padding 28px 20px 56px; column max-width 400px, text-align center | Full width minus 40px | `fw-rise` 350ms on mount |

Content anatomy: tile 62×62, radius 20px, bg var(--blush) #FFC2D4, rotate −6deg, glyph "!" Bricolage 800 30px #7A1639 → h1 margin-top 22px, Bricolage 800 30px, line-height 1.06, letter-spacing −.04em → body 15px/1.5 var(--muted), margin-top 10px → primary button margin-top 24px.

## Data display

Primitive: none — n/a, a message screen.

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| — | n/a — no inputs | — | — | — | — | — | — |

- Error display: n/a — the page itself is the error.
- Submit: "Back to sign in" button: full width, min-height 52px, radius 16px, var(--pri) bg, var(--on-pri) text, 15px/700, Lucide `arrow-left` 17px before label.
- Loading: n/a.
- Success: navigates to /login with the email field focused.
- Dirty-state guard: n/a.

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| Back to sign in | var(--pri) | filter brightness(1.15) | 2px solid var(--pri-deep) outline, offset 2px | brightness(1.15) (assumed) | n/a — always enabled | n/a — instant navigation |
| Theme buttons | see sign-in.md | | | | | |

## Popups

| Field | Value |
| ----- | ----- |
| Shape (desktop) | n/a — no popup |
| Shape (mobile) | n/a |
| Trigger | n/a |
| Size | n/a |
| Dismiss | n/a |
| Header | n/a |
| Footer | n/a |
| Multi-step | n/a |
| Initial focus | n/a |

## Multi-step flow

- Steps (ordered): n/a — single screen.
- **Sequence varies by input?** no.
- Progress indicator: none.
- Navigation: one button back to /login.
- Per-step validation: n/a.
- Edit mode: n/a.

## Preview / animated panels

| Field | Value |
| ----- | ----- |
| Surfaces | n/a — no preview |
| Switching | n/a |
| Surface per input type | n/a |
| Frame sequence | n/a |
| Frame durations | n/a |
| Progressive reveal | n/a |
| Static fallback | n/a |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Logo | Lucide `zap` | 18px | no |
| Error tile | text glyph "!" (not an icon) | 30px | no — h1 carries meaning |
| Button | Lucide `arrow-left` | 17px | no |
| Theme toggle | Lucide `sun` / `moon` | 15px | yes |

Library: Lucide · Weight: 2px stroke

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Content | `fw-rise` opacity 0→1, translateY 14px→0 | 350ms | ease |

Reduced-motion: rise animation reduced to 0.01ms.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Page | n/a — static | n/a | This page is the error state |

## Keyboard + focus

- Initial focus: h1 (tabindex −1) so screen readers announce it (assumed — not in prototype).
- Tab order: Light → Dark → Back to sign in. Enter/Space activates.

## Copy

| Key | Exact string |
| --- | ------------ |
| title | Couldn't complete sign-in |
| body | The provider cancelled or returned an error. You can try again. |
| button | Back to sign in |

## Notes

- Gallery label (prototype-only): "Sign-in failed — Returning from Google with an error".
