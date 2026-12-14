# Screen: Choose a workspace

- Route: /workspaces
- Purpose: Lets a signed-in person who belongs to several workspaces pick which one to open, search them, or create a new one.
- Entry points: After sign-in when the user belongs to 2+ workspaces and has no last-used workspace (assumed); direct URL.
- Exit points: Pick a row → ORG/automations of that workspace + toast "Opened {name}". Create → /onboarding.
- Access: Any signed-in user. Rows show only the workspaces the user is a member of.
- Layout shell: Public shell (gradient page, logo + theme toggle bar, centred content; see sign-in-error.md).
- Breakpoints: desktop ≥ 768px · tablet same · mobile ≤ 767px

> The prototype defines this screen's data, search and empty states (screenVals: `wsRows`, `wsSearch`, `wsEmpty*`, `wsCreate`) but ships **no markup** for it. Visual values below follow the invitation card in the same public shell and are marked (assumed). In-app switching lives in the identity menu (see shell.md).

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Top bar | Logo, theme toggle | padding 20px 24px 0 | Same | — |
| Card (assumed) | Title, search, list of workspace rows, create button | Centred, max-width 440px, bg var(--card), border 1px var(--line), radius 30px, padding 28px, shadow 0 24px 60px var(--shadow) | Full width minus 40px | `fw-rise` 350ms |
| Title (assumed) | h1 "Choose a workspace" Bricolage 800 30px | — | 26px | (assumed — not in prototype) |
| Search | text input with Lucide `search` | height 44px, radius 12px, border 1.5px var(--line) (assumed) | Same | Filters on every keystroke |
| Rows | One button per workspace | Vertical list, gap 8px | Same | — |
| Create | Secondary button | Full width | Same | Opens onboarding |

## Data display

Primitive: list (row buttons, not a table)

| Field | Value |
| ----- | ----- |
| Grid | 1 column at all widths |
| Anatomy | Tile 46×46, radius 15px, Bricolage 800 16px initials, workspace colour bg + ink, rotated −5deg (odd rows) / 4deg (even rows) → name (15px/700, assumed) → meta line → role chip (inline-flex, gap 4px, 11.5px/700, padding 0 8px, line-height 18px, radius 20px, tinted with the role colour) → Lucide `chevron-right` (assumed) |
| Meta line | "{n} automations" (e.g. "5 automations"; singular "1 automation" assumed) |
| Truncation | Name single line, ellipsis (assumed) |
| Actions | Whole row clickable → open workspace |
| Mobile | Same rows, full width, min-height 64px (assumed) |

Sample data (prototype order = membership order; no sort control):

| Name | Initials | Role (icon) | Automations | Tile bg / ink |
| ---- | -------- | ----------- | ----------- | ------------- |
| Nora's Studio | NS | Owner (`crown`) | 5 | #CDBDFF / #2E1F73 |
| Studio Collective | SC | Editor (`tag`) | 12 | #FFE58A / #5C4300 |
| Homegrown Farm | HF | Viewer (`target`) | 3 | #B4EBCB / #0B4A2E |

Default order: as returned (membership order). Page size: all (no pagination; scroll if long).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | wsSearch | search input | "Search workspaces" (aria-label, assumed) | "Search workspaces" (assumed) | — | no | Case-insensitive substring match on name after trim; runs on every change (no debounce). Default "" (reset each time the screen opens). Max 80 chars (assumed) |

- Error display: n/a — no validation errors.
- Submit: n/a — choosing a row is the action.
- Loading: n/a in prototype; recommended row skeletons (3 rows) while fetching (assumed).
- Success: ORG/automations + toast "Opened {workspace name}".
- Dirty-state guard: n/a.

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| Row | bg var(--card), border 1px var(--line), radius 18px (assumed) | bg var(--line2) | 2px var(--pri-deep) ring, offset 2px | bg var(--line2) | n/a | spinner on chosen row (assumed) |
| Create button | outline, min-h 48px, radius 16px (assumed) | bg var(--line2) | ring | — | n/a | n/a |
| Search | border var(--line) | — | border var(--pri-deep) | — | n/a | n/a |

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
- Navigation: n/a.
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
| Owner chip | Lucide `crown` | 11px | no (text beside) |
| Editor chip | Lucide `tag` | 11px | no |
| Viewer chip | Lucide `target` | 11px | no |
| Admin chip | Lucide `shield` (assumed) | 11px | no |
| Search | Lucide `search` | 15px | no |
| Create | Lucide `plus` | 17px | no |

Library: Lucide · Weight: 2px stroke

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Card | `fw-rise` | 350ms | ease |
| Row hover | background | 150ms (assumed) | ease |

Reduced-motion: rise removed.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| List | 3 skeleton rows (assumed) | No query: "No workspaces yet" / "Create one to get started." With query: "No workspaces match" / "Try a different name." | Fetch fails → /error (assumed) |
| One workspace | n/a | Skip this screen and open it directly (assumed) | n/a |

## Keyboard + focus

- Initial focus: search input (assumed).
- Tab order: theme toggle → search → rows (top to bottom) → Create.
- Enter on a row opens it. ArrowUp/ArrowDown move between rows (assumed).

## Copy

| Key | Exact string |
| --- | ------------ |
| emptyTitle | No workspaces yet |
| emptySub | Create one to get started. |
| noMatchTitle | No workspaces match |
| noMatchSub | Try a different name. |
| meta | {n} automations |
| toast | Opened {name} |
| create | Create workspace (identity-menu wording; assumed here) |
| title | Choose a workspace (assumed — not in prototype) |
