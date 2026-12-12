# Screen: Workspace invitation

- Route: /invite/:inviteToken
- Purpose: Lets an invited person accept or decline joining a workspace with a given role, and explains every invalid-invite case.
- Entry points: Invitation email link; identity menu "1 invitation" (in-app invites are accepted inline there instead).
- Exit points: Accept → ORG/automations of the joined workspace with toast. Decline → /login with toast "Invitation declined". Accepted → workspace. Expired / revoked → /login. Wrong account → sign out then /login. Signed out → /login, then back to this invite.
- Access: Public link; accepting requires a signed-in user whose email matches the invite.
- Layout shell: Public shell (see sign-in-error.md: gradient page, logo + theme toggle bar, centred content).
- Breakpoints: desktop ≥ 768px · tablet same as desktop · mobile ≤ 767px

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Top bar | Logo, theme toggle | padding 20px 24px 0 | Same | — |
| Invite card | Visual (avatars or state icon), h1, body, role chip, buttons | Centred, width 100% max 440px; bg var(--card), border 1px var(--line), radius 30px, padding 32px 28px 28px, centred text, shadow 0 24px 60px var(--shadow) | Full width minus 40px | `fw-rise` 350ms |

Visual row (min-height 74px, centred):
- Valid: inviter avatar 64×64 circle, bg var(--lilac), text #2E1F73, Bricolage 800 26px "J", 3px var(--card) border, rotate −5deg; overlapped (−14px) by workspace tile 66×66 radius 20px, bg var(--butter), #1E1730, Bricolage 800 22px "SC", rotate 6deg.
- Other states: tile 66×66, radius 20px, rotate −5deg, Lucide icon 28px, colours per state (table below).

## Data display

Primitive: none — n/a, single invitation record rendered as a card.

| Field shown | Format |
| ----------- | ------ |
| Inviter | Instagram-style handle with "@" (e.g. "@jane_doe") |
| Workspace | Name (e.g. "Studio Collective") |
| Role | Chip "{Role} role": inline-flex, gap 5px, 12px/700, padding 4px 12px, radius 20px; Editor = bg #FFE58A text #5C4300 with Lucide `tag` 12px. Role colours elsewhere: Owner `crown` #CDBDFF/#2E1F73, Editor `tag` #FFE58A/#5C4300, Viewer `target` #B4EBCB/#0B4A2E, Admin `shield` (assumed) |

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| — | n/a — no inputs, only actions | — | — | — | — | — | — |

- Error display: the card itself switches to the matching state.
- Submit: Primary button full width, min-height 52px, radius 16px, 15px/700. Valid state: bg #0E7A4B, text #fff ("Accept invitation"). All other states: bg var(--pri), text var(--on-pri). Secondary "Decline" (valid only): full width, min-height 48px, border 1.5px var(--line), transparent, var(--muted) 14.5px/600, radius 16px. Gap 8px, margin-top 24px.
- Loading: Accept → label "Joining…" for the request (~900ms); repeat clicks ignored.
- Success: ORG/automations of the joined workspace + toast "You joined Studio Collective as an Editor".
- Dirty-state guard: n/a.

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| Primary | as above | filter brightness(1.1) | 2px var(--pri-deep) ring, offset 2px | brightness(1.1) | n/a — hidden instead of disabled | "Joining…" (valid) |
| Decline | outline | bg var(--line2) | ring | — | disabled while joining (assumed) | n/a |

### States (one card, seven contents)

| invState | Visual | Title | Body | Primary → action |
| -------- | ------ | ----- | ---- | ---------------- |
| loading | 46px spinner (4px var(--line), top var(--pri-deep), 800ms linear) | — | "Loading your invitation…" (15px var(--muted), margin-top 20px), `role="status"` | none |
| valid | avatars | "You're invited" | "@jane_doe invited you to join Studio Collective as an Editor." + chip "Editor role" | "Accept invitation" → join; "Decline" → /login + toast "Invitation declined" |
| accepted | Lucide `check`, #B4EBCB / #0B4A2E | "Already accepted" | "You've already joined Studio Collective. Head to your workspace." | "Go to workspace" → ORG/automations + toast "Opened Studio Collective" |
| expired | Lucide `clock`, #FFE58A / #5C4300 | "This invitation expired" | "Ask @jane_doe to send you a fresh invite to Studio Collective." | "Back to sign in" |
| revoked | Lucide `x`, #FFC2D4 / #7A1639 | "Invitation revoked" | "This invite was withdrawn. Reach out to the workspace owner if you think this is a mistake." | "Back to sign in" |
| wrong | Lucide `arrow-left-right`, #BFD9FF / #1B3F8C | "Wrong account" | "This invite was sent to a different email. Switch accounts to accept it." | "Switch account" → sign out → /login |
| signedout | Lucide `arrow-right`, #CDBDFF / #2E1F73 | "Sign in to continue" | "You'll need to sign in first, then we'll bring you right back to this invite." | "Sign in" → /login?next=/invite/:inviteToken |

Title: Bricolage 800 30px, line-height 1.06, letter-spacing −.04em, margin-top 20px. Body: 15px/1.55 var(--muted), max-width 330px, centred, margin-top 10px. Role chip margin-top 14px.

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

- Steps (ordered): loading → one resolved state.
- **Sequence varies by input?** Yes, by token status: valid → accept/decline; accepted → open workspace; expired/revoked → sign in; wrong email → switch account; no session → sign in then return here.
- Progress indicator: none.
- Navigation: single primary action per state.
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
| Role chip | Lucide `tag` | 12px | no |
| Accepted | Lucide `check` | 28px | no |
| Expired | Lucide `clock` | 28px | no |
| Revoked | Lucide `x` | 28px | no |
| Wrong account | Lucide `arrow-left-right` | 28px | no |
| Signed out | Lucide `arrow-right` | 28px | no |

Library: Lucide · Weight: 2px stroke

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Card | `fw-rise` | 350ms | ease |
| Spinner | rotate | 800ms infinite | linear |

Reduced-motion: rise removed; spinner slowed to a single frame (0.01ms rule) — show static ring.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Invite card | Spinner + "Loading your invitation…" (prototype ~1000ms) | n/a — a token always resolves to a state | Unknown/invalid token → treat as "revoked" copy (assumed); network error → "Something went wrong" screen /error (assumed) |

## Keyboard + focus

- Initial focus: primary button once loaded (assumed — not in prototype).
- Tab order: theme toggle → primary → Decline.
- Enter activates focused button.

## Copy

| Key | Exact string |
| --- | ------------ |
| loading | Loading your invitation… |
| validTitle | You're invited |
| validBody | @jane_doe invited you to join Studio Collective as an Editor. |
| role | Editor role |
| accept | Accept invitation |
| joining | Joining… |
| decline | Decline |
| toastJoined | You joined Studio Collective as an Editor |
| toastDeclined | Invitation declined |
| toastOpened | Opened Studio Collective |
| (state strings) | see States table above, verbatim |

## Notes

- Prototype-only: dashed box "Prototype: preview each invitation state" with chips Loading / Valid / Accepted / Expired / Revoked / Wrong account / Signed out — exclude.
- Names in copy (@jane_doe, Studio Collective, Editor) are data placeholders: {inviterHandle}, {workspaceName}, {role}.
