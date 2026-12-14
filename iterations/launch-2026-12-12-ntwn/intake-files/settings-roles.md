# Screen: Settings · Roles

- Route: /organization/:organizationSlug/settings/roles
- Purpose: Explain the four fixed roles: pick a role to see which of 10 permissions it has, who holds it, and jump to Members to change it.
- Entry points: Settings side menu "Roles" (group "Workspace", icon crown, value "4"); You menu → Profile then side menu.
- Exit points: CTA → settings-members (with filter/invite role preset); other side-menu items; close (x / Esc / overlay); mobile back → settings list.
- Access: All roles can view (read-only page; nothing editable here). CTA: Owner/Admin → goes to Members; Editor/Viewer → prototype shows the same CTA (ungated); assumed — hide the CTA for Editor/Viewer since they cannot manage members.
- Layout shell: settings dialog over the current app page (desktop centered dialog with side menu; phone full-screen pushed page)
- Breakpoints: desktop ≥1001px (4 role cards in a row) · tablet 768–1000px (2×2 role cards; ≤899px settings shows list OR page) · mobile ≤767px (full screen; ≤560px permission role-dots hidden)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Settings frame + header | eyebrow "Workspace settings · {Workspace}", H1 "Roles", desc | same frame as settings-members.md (dialog 1080px max, height min(90vh, 820px), radius 30px; panel padding 32px 36px 40px; H1 clamp(32px,4.2vw,50px)) | full screen; sticky 56px bar back/title/close; H1 32px | desc "Four roles, from full control to look-only. Pick one to see what it allows." |
| Role cards | 4 toggle cards (`role="group"` aria "Roles") Owner, Admin, Editor, Viewer | grid 4 cols, gap 12px, margin-top 24px | 2 cols (≤1000px) | default selected "Editor" |
| Permission matrix | H2 "What {an Editor} can do", summary "{N} of 10 permissions" + 10 pips; 3 groups of permission rows | section card, 1px `var(--line)`, radius 24px, padding 24px | padding 16px, radius 20px; role-dots column hidden ≤560px; check/lock mark 28×28 radius 9px | — |
| Who has it | H2 "{N} {editors}" / "1 editor", empty line, CTA button, member chips, footnote | section card same style | CTA wraps below title | footnote "These four roles come with every workspace. Custom roles aren't part of this prototype." (prototype-only wording, see Notes) |

## Data display

Primitive: cards (role picker) + list (permission rows)

| Field      | Value |
| ---------- | ----- |
| Grid       | role cards: `repeat(4, minmax(0,1fr))` gap 12px ≥1001px; `repeat(2, …)` ≤1000px |
| Anatomy    | card (button, aria-pressed): padding 16px, radius 22px, 1.5px border; sticker 48×48 radius 16px rotate −6°/+5° alternating, role colour, icon 22px · name Bricolage 800 20px lh 1.1 margin-top 14px · tagline 13px lh 1.4 opacity .78 min-height 36px · footer: up to 3 member faces 24px circles (−6px overlap, 2px border `var(--card)`; `var(--ink)` when selected) + count "1 member"/"{N} members" DM Mono 11.5px opacity .78 |
| Meta line  | "{N} members" / "1 member" / "0 members" |
| Truncation | tagline wraps (min-height 36px keeps cards aligned); names in "who" chips do not truncate (wrap to next line) |
| Actions    | click card → select role (instant). Selected card: bg `var(--ink)`, text `var(--paper)`, border `var(--ink)`, hard shadow `3px 4px 0 {role colour}`, cursor default. Unselected: bg `var(--card)`, border `var(--line)`; hover translateY(−2px) 160ms |
| Mobile     | 2 columns; same anatomy |

Role colours: Owner `#FFE58A`/`#5C4300` crown · Admin `#CDBDFF`/`#2E1F73` shield · Editor `#B4EBCB`/`#0B4A2E` tag · Viewer `#BFD9FF`/`#1B3F8C` eye.

Permission matrix (exact; O=Owner A=Admin E=Editor V=Viewer):

| Group | Permission | O | A | E | V |
| ----- | ---------- | - | - | - | - |
| Automations | See automations and their stats | ✓ | ✓ | ✓ | ✓ |
| Automations | Build and edit automations | ✓ | ✓ | ✓ | — |
| Automations | Go live and pause automations | ✓ | ✓ | ✓ | — |
| Audience | See the audience and tags | ✓ | ✓ | ✓ | ✓ |
| Audience | Manage the audience and tags | ✓ | ✓ | ✓ | — |
| Audience | Export the audience | ✓ | ✓ | — | — |
| Workspace | Connect Instagram accounts | ✓ | ✓ | — | — |
| Workspace | Invite and remove members | ✓ | ✓ | — | — |
| Workspace | Change plan and billing | ✓ | ✓ | — | — |
| Workspace | Delete the workspace | ✓ | — | — | — |

Totals: Owner 10 of 10, Admin 9 of 10, Editor 5 of 10, Viewer 2 of 10. This matrix is the source of truth for gating elsewhere (billing nav hidden for Editor/Viewer via canBill = Owner|Admin).

Permission row: flex, gap 12px, padding 12px 0 (mobile 4px 0), 1px `var(--line2)` top border between rows · mark 32×32 radius 11px: allowed = `#B4EBCB` bg, `#0B4A2E` check 15px; not allowed = `var(--line2)` bg, `var(--faint)` lock 15px · label 600 14.5px (allowed ink; not allowed muted + line-through, decoration colour faint) · state line 12.5px muted "Allowed" / "Not allowed for {Editor}s" · role dots (aria-label "Allowed for Owner, Admin, Editor"): 4 squares 24×24 radius 8px, icon 12px; has = role colour solid, no = transparent + 1px dashed `var(--line)`, opacity .55; selected role's dot outlined 2px `var(--ink)` offset 1px; title tooltip "{Role}: allowed" / "{Role}: not allowed".
Group caption: DM Mono 10.5px/500 uppercase .08em muted, margin-top 20px ("Automations", "Audience", "Workspace").
Pips: 10 bars 7×14px radius 4px gap 3px; allowed = role colour, else `var(--line)`.
Who chips: pill padding 4px 12px, 1px `var(--line)`, radius 24px, 600 14px, avatar 32px; your own row reads "{Name} (you)".

| Field (table template) | Value |
| ---------------------- | ----- |
| Columns (ordered) | n/a — not a table; see permission row anatomy |
| Column widths | n/a — not a table |
| Sortable | no; fixed order above |
| Row height | ≈57px desktop |
| Row click | none (rows are static) |
| Row actions | none |
| Selection | role selection via cards (single) |
| Mobile behaviour | role dots hidden ≤560px; rows stay single column |
| Pagination | none — 10 fixed rows |

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Role picker | toggle cards (aria-pressed) | card aria "{Role}, {N} members" / "{Role}, 1 member" | — | tagline per card | — | default "Editor"; exactly one selected |

- Error display: n/a — nothing is saved on this page.
- Submit: n/a — CTA navigates only.
- Loading: n/a — static content.
- Success: n/a.
- Dirty-state guard: n/a — no editable data.

CTA button (`data-fw-cta`): 40px, padding 0 16px, radius 12px, 600 13.5px, bg/border `var(--pri)`, text `var(--on-pri)`. Label mapping: selected Owner → "Manage members" (go to Members, filter All); selected role has ≥1 holder → "Change who's {an Admin | an Editor | a Viewer}" (Members, filter = that role, search cleared); 0 holders → "Invite {an Admin | an Editor | a Viewer}" (Members, invite role preset = that role, filter All). Panel scrolls to top.
States (cards + CTA): hover cards lift −2px / CTA none specified (assumed brightness 1.06); focus 2px `var(--pri-deep)` outline offset 2px; active none; disabled n/a; loading n/a.

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | n/a — page opens no popup (tooltips on role dots are native `title`) |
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
- **Sequence varies by input?** no
- Progress indicator: none
- Navigation: n/a
- Per-step validation: n/a
- Edit mode: n/a

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | 1 — permission matrix re-renders for the selected role |
| Switching              | role cards (manual) |
| Surface per input type | Owner/Admin/Editor/Viewer → matrix marks, title, pips, who-list per table above |
| Frame sequence         | n/a — no animation sequence |
| Frame durations        | n/a |
| Progressive reveal     | n/a |
| Static fallback        | n/a — the page is static |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Side-menu item | crown | 17px | no |
| Owner | crown | 22px card / 12px dot | no |
| Admin | shield | 22px / 12px | no |
| Editor | tag | 22px / 12px | no |
| Viewer | eye | 22px / 12px | no |
| Allowed mark | check | 15px | no (state text beside) |
| Not allowed mark | lock | 15px | no |

Library: Lucide · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Role card | transform (hover −2px), box-shadow, background, color | 160ms / 160ms / 200ms / 200ms | ease |
| Settings dialog / mobile push | see settings-members.md (220ms pop; 320ms push) | — | — |

Reduced-motion: no hover lift; colour changes instant (assumed — not in prototype).

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Role cards | n/a — static definitions | role with 0 holders: no faces, "0 members" | n/a |
| Who has it | assumed skeleton chips while members load | "Nobody has this role yet." (14px muted) + CTA "Invite {an Admin}" | assumed "Couldn't load members." |
| Permission matrix | n/a — static | n/a | n/a |

## Copy

| Key | Exact string |
| --- | ------------ |
| nav.label | Roles |
| title | Roles |
| desc | Four roles, from full control to look-only. Pick one to see what it allows. |
| tag.owner | Full control, including billing. |
| tag.admin | Runs the workspace day to day, billing included. |
| tag.editor | Builds and edits automations. |
| tag.viewer | Looks, but can't change anything. |
| card.count | 1 member / {N} members |
| matrix.title | What {an Owner / an Admin / an Editor / a Viewer} can do |
| matrix.summary | {N} of 10 permissions |
| group.1 | Automations |
| group.2 | Audience |
| group.3 | Workspace |
| perm.* | See automations and their stats · Build and edit automations · Go live and pause automations · See the audience and tags · Manage the audience and tags · Export the audience · Connect Instagram accounts · Invite and remove members · Change plan and billing · Delete the workspace |
| state.yes | Allowed |
| state.no | Not allowed for {Role}s |
| dot.title | {Role}: allowed / {Role}: not allowed |
| who.title | 1 {role} / {N} {role}s (lowercase, e.g. "2 editors") |
| who.empty | Nobody has this role yet. |
| who.you | {Name} (you) |
| cta.owner | Manage members |
| cta.change | Change who's {an Admin} |
| cta.invite | Invite {an Admin} |
| footnote | These four roles come with every workspace. Custom roles aren't part of this prototype. |

Notes: Keyboard: Tab through 4 role cards (Enter/Space selects) → CTA; Esc closes settings. Footnote mentions "prototype" — production should read "These four roles come with every workspace." (assumed). Article rule: "an" before Admin/Editor/Owner, "a" before Viewer.
