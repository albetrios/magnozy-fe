# KICKOFF — fix-tag-inner-spaces-2026-12-21-givx

## 1. Header

- **Iteration:** fix-tag-inner-spaces-2026-12-21-givx · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `0bf6bd04a5ae`)
- **Sources:** `intake-files/BRIEF.md`; the contract is magnozy-be's plan of the same iteration ([routes-final](../../../magnozy-be/iterations/fix-tag-inner-spaces-2026-12-21-givx/plans/routes-final.md) — "Route review final" 2026-12-21).
- **Date:** 2026-12-21 · **Branch:** `fix/tag-inner-spaces`
- **Evidence notation:** `file:line` in this repository.
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration (fe-test-generation for the colocated test).

## 2. Locked decisions

1. fix · full · both · `fix/tag-inner-spaces` · Baseline none · brief — [D1](plans/decisions.md).
2. Commit per green row; push once after the freeze — [D2](plans/decisions.md).
3. The owner's prompt is the approval — [D3](plans/decisions.md).
4. New names only; on one contact inner spacing is not a second tag — [D4](plans/decisions.md) (RED, the server's D5–D6).
5. Squeeze every whitespace run like the server — [D5](plans/decisions.md) (AMBER).
6. An unedited rename of an old double-space tag tidies it (merges onto an existing name) — [D6](plans/decisions.md) (AMBER).

## 3. Foundation

- **Theme preset:** n/a — no token changes.
- **Shell:** n/a — unchanged.
- **Stores:** none.
- **Icons:** none new.

## 4. Route / island map

n/a — no new route or screen. Touched: `src/pages/organization/$organizationSlug/audience/shared/audience-tags.ts` (the shared tidy-up used by the contact drawer's tags, the table's quick tag, the bulk tag dialog and the Manage tags rename) and its colocated test.

## 5. State management map

| Screen                                                          | Server state                                  | Client state | URL state | Form state                                        |
| --------------------------------------------------------------- | --------------------------------------------- | ------------ | --------- | ------------------------------------------------- |
| Audience (drawer tags, quick tag, bulk tag dialog, Manage tags) | unchanged (the contacts and tag-list queries) | none         | unchanged | the typed tag draft (local `useState`), unchanged |

## 6. Per-screen build notes

- **Audience › every tag input** — `normalizeTag` adds the squeeze after the comma step: comma → space, every whitespace run → one space, trim, lower-case, cut to 50 (BRIEF rules; [D5](plans/decisions.md)). No markup, copy, test id or timing changes. Skill: fe-kickoff-iteration + fe-test-generation.

## 7. Deviations

- None from the brief. Project rules: none touched (no string, token or icon).
- Baseline Standing deviations touched: n/a — Baseline none.

## 8. Verification

`brief` → BRIEF acceptance criterion AC5 ("sale 2026" for "Sale, 2026") by the colocated Vitest test; AC1 shown in the running app at 375px and 1440px (Manage tags lists one "sale 2026 · 2 people" after the before/after steps). Static gates: `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`; the tests `pnpm test:select --run` picks. Close: `AS-BUILT.md` summary with the Standing deviations, `pnpm iteration:status <iteration> done`, `frozen` in the last commit.

## 9. The route — ordered ledger

| #   | Work item                                                                                 | Kind   | Depends on | Skill/driver                              | Acceptance                                                                         | Assignee | Status |
| --- | ----------------------------------------------------------------------------------------- | ------ | ---------- | ----------------------------------------- | ---------------------------------------------------------------------------------- | -------- | ------ |
| 1   | The website's tag tidy-up squeezes inner whitespace (`normalizeTag`) + its colocated test | global | —          | fe-kickoff-iteration · fe-test-generation | `audience-tags.test.ts`: "Sale, 2026" → "sale 2026", tab / no-break space squeezed | Claude   | done   |
| 2   | Static gates and the selected tests                                                       | gate   | 1          | fe-kickoff-iteration                      | all green                                                                          | Claude   | done   |
| 3   | Acceptance against BRIEF.md at 375px and 1440px, AS-BUILT summary, done                   | verify | 2          | fe-kickoff-iteration                      | AC1 and AC5 shown; screenshots                                                     | Claude   | open   |
