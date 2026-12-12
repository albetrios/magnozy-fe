# Screen: App loading

- Route: /loading
- Purpose: Full-page placeholder while the app boots (session check, workspace and automations fetch).
- Entry points: App start after sign-in; "Reload" on /error; any hard refresh before data is ready.
- Exit points: Automatically → ORG/automations once data is ready (prototype: after 2600ms). On failure → /error.
- Access: Any visitor with a session.
- Layout shell: Public shell (gradient page, logo + theme toggle bar, centred content).
- Breakpoints: desktop ≥ 768px · tablet same · mobile ≤ 767px (identical layout, centred)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Top bar | Logo, Light/Dark toggle | padding 20px 24px 0 | Same | — |
| Loader (`role="status"`, aria-label "Loading") | Bobbing tile + typing bubble, title, subline | Centred both axes, text centred | Same | — |

Anatomy:
- Row (align flex-end, gap 12px): tile 72×72, radius 22px, bg var(--butter) #FFE58A, rotate −6deg, Lucide `zap` 32px #1E1730, wrapped in `fw-bob` (translateY 5px → −7px, 1100ms ease-in-out infinite alternate) + typing bubble bg var(--ink), padding 16px 24px, radius 22px 22px 22px 7px, margin-bottom 8px, containing three 9×9 dots (bg var(--paper)) animating `fw-dotjump` 1100ms ease-in-out infinite with delays 0 / 160ms / 320ms (rise −6px, opacity .45 → 1 at 30%).
- Title margin-top 26px: Bricolage 800 24px, letter-spacing −.04em.
- Subline margin-top 8px: 14.5px var(--muted).

## Data display

Primitive: none — n/a, a loader.

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| — | n/a — no inputs | — | — | — | — | — | — |

- Error display: n/a.
- Submit: n/a.
- Loading: the whole screen.
- Success: replace with ORG/automations (no toast).
- Dirty-state guard: n/a.

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| Theme buttons (only interactive elements) | see sign-in.md | bg var(--line2) (assumed) | 2px var(--pri-deep) ring | — | n/a | n/a |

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

- Steps (ordered): n/a.
- **Sequence varies by input?** no.
- Progress indicator: indeterminate (dots).
- Navigation: none.
- Per-step validation: n/a.
- Edit mode: n/a.

## Preview / animated panels

| Field | Value |
| ----- | ----- |
| Surfaces | 1 (loader) |
| Switching | n/a — single surface |
| Surface per input type | n/a |
| Frame sequence | dots 1→2→3 loop |
| Frame durations | 1100ms cycle, 160ms stagger |
| Progressive reveal | n/a |
| Static fallback | Reduced motion: tile and dots static |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Tile | Lucide `zap` | 32px | no |
| Theme toggle | Lucide `sun` / `moon` | 15px | yes |

Library: Lucide · Weight: 2px stroke

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Tile | translateY 5px ↔ −7px | 1100ms, infinite alternate | ease-in-out |
| Dots | translateY 0 → −6px, opacity .45 → 1 | 1100ms infinite, delays 0/160/320ms | ease-in-out |

Reduced-motion: all animation durations 0.01ms (static).

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Page | This screen | n/a | Boot fails or takes > 15s → /error (timeout assumed — not in prototype) |
| Slow load | After 8s add subline "Still working… this is taking longer than usual." (assumed — not in prototype) | n/a | n/a |

## Keyboard + focus

- Initial focus: none (status region announced politely). Tab reaches only the theme toggle.

## Copy

| Key | Exact string |
| --- | ------------ |
| title | Getting your automations ready… |
| sub | This usually takes a second. |
| aria | Loading |

## Notes

- Related in-list loader ("Loading, automation list" in the gallery) is specified in automations.md.
