# Screen: Settings · Audit log

- Route: /organization/:organizationSlug/settings/audit-log
- Purpose: Show who changed what in the workspace (kept for a year); on Free/Creator, show a Studio upsell with a 3-row preview.
- Entry points: Settings side menu "Audit log" (group "Workspace", icon scroll-text; on Free/Creator the item carries a "Studio" plan badge instead of a value); You menu → Profile then side menu.
- Exit points: "Compare plans" → settings-billing (Owner/Admin); other settings items; close; mobile back → settings list.
- Access: Plan gate — Studio: full log. Free and Creator: upsell + preview. Role — prototype shows the page to all roles. "Compare plans" for Editor/Viewer does not open billing; it shows toast "Only owners and admins can see billing for {Workspace}.". Build: Owner/Admin see the log; Editor/Viewer see it read-only too (assumed — not in prototype; no role gate exists in code). Assumed: hide "Compare plans" for Editor/Viewer and show "Ask an owner or admin to upgrade." instead.
- Layout shell: settings dialog over the current app page (desktop centered dialog with side menu; phone full-screen pushed page)
- Breakpoints: desktop ≥900px · tablet 768–899px (list OR page) · mobile ≤767px (full screen)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Side-menu item | "Audit log" + plan badge (non-Studio) | badge: 20px tall, padding 0 8px 0 6px, radius 999px, 1px rgba(30,23,48,.16), bg linear-gradient(120deg, #CDBDFF 0%, #FFC2D4 100%), `#1E1730` 11px/800 ls .01em, crown 12px + "Studio", pushed right (margin-left auto); `role="img"` aria "Studio plan feature", item aria "Audit log, Studio plan feature" | list row 56px; badge sits before the chevron (margin-left 0) | Studio plan: no badge, no value |
| Settings header | eyebrow "Workspace settings · {Workspace}", H1 "Audit log", desc | as settings-members.md | sticky 56px bar; H1 32px | desc "Who changed what in {Workspace}, kept for a year." |
| Studio: Recent changes | section H2 "Recent changes" + event rows | card `var(--card)`, 1px `var(--line)`, radius 24px, padding 24px, margin-top 22px | padding 16px, radius 20px | — |
| Non-Studio: Upsell | section H2 "The audit log is on Studio" + desc + "Compare plans" button (right of title) | action button 40px, padding 0 16px, radius 12px, 600 13.5px, `var(--pri)` fill, crown 16px, gap 7px | button full width under text | — |
| Non-Studio: Preview | section H2 "Preview" + desc + first 3 sample rows | same card | same | rows are illustrative, not the workspace's data |

## Data display

Primitive: list

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | tile 44×44 radius 14px (colour by event type, rotate −5°/+4° alternating, icon 19px) · title (700 15px) · sub (13px muted) "{actor or account} · {when}" |
| Column widths     | text flex 1 1 210px |
| Sortable          | no — newest first |
| Row height        | padding 14px 0 (≈72px); 1px `var(--line2)` top border between rows |
| Row click         | none (assumed: no detail view) |
| Row actions       | none |
| Selection         | none |
| Mobile behaviour  | collapse; tile 40px; text wraps |
| Pagination        | none in prototype (5 sample rows). Assumed: 50 per page with "Load more" at the bottom; retention 365 days. |

Event types (sample rows, tile colour): put live — zap, mint `#B4EBCB`/`#0B4A2E`; member joined — users, lilac `#CDBDFF`/`#2E1F73`; API key created — key, butter `#FFE58A`/`#5C4300`; plan changed — credit-card, pink `#FFC2D4`/`#7A1639`; account connected — plus, sky `#BFD9FF`/`#1B3F8C`.
Time format: < 1 day relative ("10m ago", "2h ago"; fwAgo: "Just now" / "{N}m ago" / "{N}h ago"); older → "D Mon" ("3 Nov"); older than current year → "D Mon YYYY" (assumed). Timezone: workspace (assumed Asia/Kolkata).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| — | n/a | — | — | — | — | — | n/a — no inputs (no filter/search in prototype) |

- Error display: n/a — no form.
- Submit: n/a.
- Loading: n/a.
- Success: n/a.
- Dirty-state guard: n/a.

"Compare plans" states: default `var(--pri)` / `var(--on-pri)` 1.5px `var(--pri)` border; hover none specified (assumed brightness 1.06); focus 2px `var(--pri-deep)` outline offset 2px; active none; disabled n/a; loading n/a (opens billing instantly, panel scrolls to top).

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | n/a — no popup on this page |
| Shape (mobile)  | n/a |
| Trigger         | n/a |
| Size            | n/a |
| Dismiss         | n/a |
| Header          | n/a |
| Footer          | n/a |
| Multi-step      | no |
| Initial focus   | n/a |

## Multi-step flow

- Steps (ordered): n/a — single page
- **Sequence varies by input?** no — content varies by plan only: studio → "Recent changes"; free/creator → upsell + preview
- Progress indicator: none
- Navigation: n/a
- Per-step validation: n/a
- Edit mode: n/a

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | 1 static preview list (non-Studio) |
| Switching              | none — determined by plan |
| Surface per input type | Studio → real log; Free/Creator → first 3 sample events |
| Frame sequence         | n/a — static |
| Frame durations        | n/a |
| Progressive reveal     | n/a |
| Static fallback        | the preview itself is static |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Side-menu item | scroll-text | 17px | no |
| Plan badge / Compare plans | crown | 12px / 16px | no (badge has aria-label) |
| Event: put live | zap | 19px | no |
| Event: member joined | users | 19px | no |
| Event: API key | key | 19px | no |
| Event: plan | credit-card | 19px | no |
| Event: account connected | plus | 19px | no |

Library: Lucide · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Settings dialog / mobile push | as settings-members.md | 220ms / 320ms | ease / cubic-bezier(.2,.8,.2,1) |

Reduced-motion: n/a — no page-specific motion.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Recent changes (Studio) | assumed 5 skeleton rows | assumed dashed box "No changes yet. Edits to automations, members, keys and billing show up here." (not in prototype) | assumed "Couldn't load the audit log." + "Try again" |
| Upsell (Free/Creator) | n/a | n/a | n/a |
| Preview | n/a — static | n/a | n/a |
| Permission | — | — | Editor/Viewer "Compare plans" → toast "Only owners and admins can see billing for {Workspace}." |

## Copy

| Key | Exact string |
| --- | ------------ |
| nav.label | Audit log |
| nav.badge | Studio |
| nav.aria.gated | Audit log, Studio plan feature |
| badge.aria | Studio plan feature |
| title | Audit log |
| desc | Who changed what in {Workspace}, kept for a year. |
| studio.section | Recent changes |
| upsell.title | The audit log is on Studio |
| upsell.desc | See every change your team makes: automations, members, keys and billing. |
| upsell.cta | Compare plans |
| preview.title | Preview |
| preview.desc | This is what it looks like. Your own history starts the day you move to Studio. |
| ev.1 | Nora put “Welcome new DMs” live — @nora.atelier · 10m ago |
| ev.2 | Jane Doe joined as Editor — Invitation accepted · 2h ago |
| ev.3 | API key “Zapier” created — By Nora · 3 Nov |
| ev.4 | Plan changed to Creator — By Nora · 1 Nov |
| ev.5 | @nora.studio connected — By Nora · 28 Oct |
| ev.pattern | {Actor} put “{automation}” live · {Name} joined as {Role} · API key “{name}” created · Plan changed to {Plan} · {@handle} connected; sub "By {Actor} · {when}" or "{@handle} · {when}" or "Invitation accepted · {when}" |

Notes: The five events are sample data (prototype-only); the preview shows ev.1–ev.3. Curly quotes “ ” are used around names. Keyboard: Tab reaches "Compare plans" (non-Studio) only; Esc closes settings.
