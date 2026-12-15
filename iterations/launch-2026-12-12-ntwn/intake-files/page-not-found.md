# Screen: Page not found

- Route: /404 (and any unmatched path)
- Purpose: Tells the person the URL does not exist and gives one way home.
- Entry points: Any unknown route; deleted automation/broadcast/contact links; mistyped URLs.
- Exit points: "Back to automations" → ORG/automations (or /login if signed out — assumed).
- Access: Public (works signed in or out).
- Layout shell: Public shell (full-bleed gradient page, logo + theme toggle bar, no app nav). One shared "status" layout with four moods: 404, 403, 500, paused.
- Breakpoints: desktop ≥ 768px · tablet same as desktop · mobile ≤ 767px

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Page | Fixed full-viewport layer (z-index 100), vertical scroll | Background radial-gradient(700px 420px at 100% 0%, rgba(180,235,203,.5), transparent 62%), radial-gradient(640px 420px at 0% 100%, rgba(255,194,212,.42), transparent 60%), var(--paper) | Same | — |
| Top bar | Logo tile 34×34 + "magnozy" 21px left; Light/Dark toggle right | padding 20px 24px 0 | Same | Toggle: see sign-in.md |
| Status block | Ghost code, "You asked" bubble, "magnozy replies" card, actions | Centred both axes; padding 28px 20px 56px; block width 100% max 540px | Full width minus 40px | `fw-rise` 350ms on mount |
| Ghost code | "404" | Absolutely positioned right −8px, top −96px, z-index 0; Bricolage 800, clamp(120px, 26vw, 230px), line-height .8, transparent fill, 2px var(--line) text stroke; aria-hidden, not selectable | Same clamp (≈120px) | Decorative |
| "You asked" bubble | Eyebrow "You asked" (DM Mono 10px caps, opacity .72) + "“take me to that page”" (Bricolage 600 19px, line-height 1.2) | Left-aligned, max-width 80%, bg #CDBDFF, text #2E1F73, padding 12px 16px, radius 20px 20px 20px 6px | Same | — |
| Reply card | Icon tile + eyebrow "magnozy replies", h1, body | Right-aligned (align-self flex-end), max-width 92%, bg var(--ink), text var(--paper), padding 20px, radius 24px 24px 8px 24px, shadow 0 18px 44px var(--shadow) | Same | Gap 12px between bubble, card, actions |
| Actions | "Back to automations" (primary) | Right-aligned row, gap 10px, wrap, margin-top 8px | Wraps; buttons stay auto width | — |

Card internals: icon tile 32×32 radius 10px bg #CDBDFF color #2E1F73 with Lucide `compass` 17px; eyebrow DM Mono 10px caps opacity .7; h1 margin-top 14px Bricolage 800 clamp(26px, 4.4vw, 34px) line-height 1.06 letter-spacing −.04em; body 15px/1.5 opacity .82 margin-top 10px.

## Data display

Primitive: none — n/a, message screen.

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| — | n/a — no inputs | — | — | — | — | — | — |

- Error display: n/a.
- Submit: Primary "Back to automations": min-height 52px, padding 0 20px, auto width, radius 16px, bg var(--pri), text var(--on-pri), 15px/700, Lucide `arrow-right` 17px after the label. No secondary action.
- Loading: n/a.
- Success: navigation as in Exit points.
- Dirty-state guard: n/a.

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| Primary | var(--pri) | filter brightness(1.15) | 2px solid var(--pri-deep) outline, offset 2px | brightness(1.15) (assumed) | n/a — always enabled | n/a |
| Secondary | n/a — no secondary on this screen | n/a | ring | — | n/a | n/a |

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
- Navigation: buttons only.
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
| Reply card tile | Lucide `compass` | 17px | no |
| Primary button | Lucide `arrow-right` | 17px | no |
| Logo | Lucide `zap` | 18px | no |
| Theme toggle | Lucide `sun` / `moon` | 15px | yes |

Library: Lucide · Weight: 2px stroke

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Status block | `fw-rise` (opacity 0→1, translateY 14px→0) | 350ms | ease |

Reduced-motion: no animation.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Page | n/a — static | n/a | n/a — this is the error state |
| Signed out | n/a | n/a | Primary goes to /login instead (assumed — not in prototype) |

## Keyboard + focus

- Initial focus: h1 (tabindex −1) for screen-reader announcement (assumed — not in prototype).
- Tab order: Light → Dark → "Back to automations". Enter/Space activate.

## Copy

| Key | Exact string |
| --- | ------------ |
| ghost | 404 |
| askEyebrow | You asked |
| ask | “take me to that page” |
| replyEyebrow | magnozy replies |
| title | Page not found |
| body | We couldn't find what you're looking for. It may have moved or never existed. |
| primary | Back to automations |

## Notes

- The prototype renders the h1 from a shared key that collides with the Settings dialog title (screenshot shows "Profile"); the intended title is "Page not found".
- Gallery entry is prototype-only.
