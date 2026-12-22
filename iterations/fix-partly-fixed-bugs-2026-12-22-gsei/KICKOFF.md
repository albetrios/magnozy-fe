# KICKOFF — fix-partly-fixed-bugs-2026-12-22-gsei

## 1. Header

- **Iteration:** fix-partly-fixed-bugs-2026-12-22-gsei · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `dacdfb9ef778`) · **Process:** full · **Both:** yes
- **Sources:** `intake-files/BRIEF.md` (bugs 20, 35, 62, 65 and 70 of QA round 2, partly fixed). The contract is magnozy-be's plan (C1 the list row's post scope, C2 no hidden hello, C3 `q` checked once) — `../magnozy-be/iterations/fix-partly-fixed-bugs-2026-12-22-gsei/plans/routes-final.md`, Route review final 2026-12-22.
- **Date:** 2026-12-22 · **Branch:** `fix/r2-partly` at `main` `5cf099f`
- **Evidence notation:** `A/` = `src/pages/organization/$organizationSlug/automations/`; `E/` = `A/$automationId/edit/`; `I/` = `src/pages/organization/$organizationSlug/inbox/`; `B/` = `src/pages/organization/$organizationSlug/broadcasts/`.
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration (fe-i18n-constants and fe-locale-formatting for bug 20, react-best-practices for the queries, fe-test-generation for colocated tests).

### Coverage matrix (Step 1)

| File                    | Read fully? | Kind  | Screens/facts it owns                                                                                                                             | In plan at      |
| ----------------------- | ----------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `intake-files/BRIEF.md` | yes         | brief | Automations list post scope (20); hidden hello (35); inbox counts (62); inbox `@` search (65); broadcast page settles (70); 9 acceptance criteria | §6, §9 rows 1–6 |

Delta (Step 2): n/a — initial; `BRIEF.md` is the whole change list, read against the current code.

### Reconciliation — BRIEF ↔ current code (Step 3)

| #   | Fact                        | BRIEF says                          | Code says (file:line)                                                                                                                                                                                                  | Winner | Action           |
| --- | --------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---------------- |
| 1   | The list row's "where"      | names next post / date range        | `whereKeyOf` knows only "has a post" (`A/components/AutomationRow/AutomationRow.tsx:93-97`); the wire row has no scope (`A/shared/automation-contracts.ts:67`)                                                         | BRIEF  | Row 1 (after C1) |
| 2   | Hidden hello in the builder | never shown or saved                | `hasHelloStep` gates the rail and the save (`A/shared/trigger-catalog.ts:84-87`, `E/edit.mapping.ts` `toWriteBody`)                                                                                                    | —      | Row 2: test only |
| 3   | Counts on opening the Inbox | read again                          | the changes poll starts at "now" (`I/shared/hooks/useInbox/useInbox.ts:51`), so an earlier DM is no change; the counts' poll is paused there (`src/shared/hooks/useConversationCounts/useConversationCounts.ts:35-40`) | BRIEF  | Row 3            |
| 4   | When `q` is sent            | 2 letters after `@`                 | 2 characters as typed (`I/shared/inbox-api.ts:26,56`); Audience counts after the `@` (`src/pages/organization/$organizationSlug/audience/shared/audience-filters.ts:385`)                                              | BRIEF  | Row 4            |
| 5   | After a broadcast settles   | summary, counts and card read again | the live check stops polling the others when nothing is live (`B/shared/hooks/useBroadcasts/useBroadcasts.ts:50-65`), so their last read (before the end) stays                                                        | BRIEF  | Row 5            |

Rebuild-forcing facts (popup shape, mobile behaviour, step sequence, table↔card): unchanged on every touched screen — no RED question.

## 2. Locked decisions

1. fix · full · both · `fix/r2-partly` · Baseline none · brief — [D1](plans/decisions.md), sides [D2](plans/decisions.md).
2. Commit per green row naming the bug; push once after the freeze; one pull request after the owner sees it, no merge — [D3](plans/decisions.md).
3. Bug 20 texts per scope, today's text without a scope, translated in every locale, two `formatDate` calls — [D4](plans/decisions.md)–[D6](plans/decisions.md).
4. Bug 35 needs a test only on this side — [D7](plans/decisions.md).
5. Bug 62 counts read on open and on every list change, no new poll — [D8](plans/decisions.md).
6. Bug 65 `q` sent once 2 characters follow the `@` — [D9](plans/decisions.md).
7. Bug 70 the account's broadcast family read again when one settles — [D10](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token change.
- **Shell:** the Inbox nav badge reads the same counts entry (unchanged).
- **Stores:** none new.
- **Icons:** none new.

## 4. Route / island map

n/a — no new route or screen. Touched:

- `A/shared/automation-contracts.ts`, `A/components/AutomationRow/`, `A/automations.constants.ts`, `src/locales/*/automations.json` (bug 20).
- `E/edit.mapping.test.ts` (bug 35, test only).
- `I/shared/hooks/useInbox/` (bug 62).
- `I/shared/inbox-api.ts` (bug 65).
- `B/shared/hooks/useBroadcasts/` (bug 70).

## 5. State management map

| Screen      | Server state                                                | Client state | URL state | Form state |
| ----------- | ----------------------------------------------------------- | ------------ | --------- | ---------- |
| Automations | list rows + `targetScope`, `targetStartsAt`, `targetEndsAt` | none         | unchanged | none       |
| Inbox       | the list reads the counts entry again on open and on change | none         | unchanged | none       |
| Broadcasts  | the family is invalidated once when a broadcast settles     | none         | unchanged | none       |

## 6. Per-screen build notes

- **Bug 20 (row 1).** The wire row reads `target_scope`, `target_starts_at`, `target_ends_at` (optional — an older server sends none); `AutomationRow` gains `targetScope`, `targetStartsAt`, `targetEndsAt`; `whereKeyOf` → a pure `whereOf` that answers the key and the range; keys `trigger.comment.whereNextPost`, `whereDateRange` (`{{start}}`, `{{end}}`), `whereDates` in 11 locales.
- **Bug 35 (row 2).** A test over the five starts: no hello step in the rail, the save stores it off.
- **Bug 62 (row 3).** `useConversations` reads the counts again when its rows first show and when their signature (id, unread count, assignee, state, newest message time) changes.
- **Bug 65 (row 4).** `listConversations` sends `q` only when 2 characters remain after the leading `@` signs and spaces.
- **Bug 70 (row 5).** `useBroadcastsLive` keeps the ids live at the last read; when one leaves, it invalidates `broadcastsQueryKeys.all`.
- Timings: none new (no motion added).

## 7. Deviations

- None from the brief. Project rules applied: every word a key in every locale; semantic tokens only; no new poll.
- Baseline Standing deviations touched: n/a — Baseline none.

## 8. Verification

`brief` → the BRIEF acceptance criteria (website lines 33, 36, 37, 39, 40): each by a colocated Vitest test that fails before the fix and passes after. Static gates: `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`. Close (owner, [D11](plans/decisions.md)): every test (`pnpm test`), `pnpm build`, `AS-BUILT.md` summary with the Standing deviations, `pnpm iteration:status <iteration> done`, `frozen` in the last commit.

## 9. The route — ordered ledger

| #   | Work item                                                                | Kind       | Depends on    | Skill/driver                                                                         | Acceptance                | Assignee | Status |
| --- | ------------------------------------------------------------------------ | ---------- | ------------- | ------------------------------------------------------------------------------------ | ------------------------- | -------- | ------ |
| 1   | Bug 20 — the list row says next post / date range from C1 + keys + tests | structural | magnozy-be R1 | fe-kickoff-iteration · fe-i18n-constants · fe-locale-formatting · fe-test-generation | BRIEF AC bug 20 (line 33) | Claude   | open   |
| 2   | Bug 35 — test: no hello step shown or saved for the five starts          | verify     | magnozy-be R2 | fe-kickoff-iteration · fe-test-generation                                            | BRIEF AC bug 35 (line 36) | Claude   | open   |
| 3   | Bug 62 — the counts follow the inbox list + tests                        | structural | —             | fe-kickoff-iteration · react-best-practices · fe-test-generation                     | BRIEF AC bug 62 (line 37) | Claude   | open   |
| 4   | Bug 65 — no `q` until 2 characters follow the `@` + tests                | structural | magnozy-be R3 | fe-kickoff-iteration · fe-test-generation                                            | BRIEF AC bug 65 (line 39) | Claude   | open   |
| 5   | Bug 70 — the broadcast family refreshes when one settles + tests         | structural | —             | fe-kickoff-iteration · react-best-practices · fe-test-generation                     | BRIEF AC bug 70 (line 40) | Claude   | open   |
| 6   | Static gates, every test, the build, AS-BUILT summary, done              | verify     | 1–5           | fe-kickoff-iteration                                                                 | all gates green           | Claude   | open   |
