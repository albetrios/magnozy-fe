# KICKOFF — fix-lane-fifteen-edge-cases-2026-12-23-ayen

## 1. Header

- **Iteration:** fix-lane-fifteen-edge-cases-2026-12-23-ayen · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `dd72a7cc65a0`)
- **Sources:** `intake-files/BRIEF.md`; the Round 3 page (https://claude.ai/artifact/LMdKDznpbMUZNWhQjJL7fq); contract C1 owned by magnozy-be's sibling iteration — see [`plans/backend-requests.md`](plans/backend-requests.md).
- **Date:** 2026-12-23 · **Branch:** `fix/lane-fifteen-edge-cases` (from `main` `57580ae`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration — fe-routing-tenancy (rows 1, 2), fe-i18n-constants (rows 4–6), fe-e2e-testids and fe-test-generation everywhere.

## 2. Locked decisions

1. Brief from scratch; magnozy-be owns C1; full process; branch, commits, one push; #24 already fixed — [D1–D4](plans/decisions.md).
2. #27 a second switch to the same workspace joins the first — [D5](plans/decisions.md).
3. #30 compare with the team's saved name — [D6](plans/decisions.md).
4. #26 one shared search-box hook — [D7](plans/decisions.md).
5. #25, #32 the stop is a problem like the others; the top line counts what answers — [D8, D9](plans/decisions.md).
6. #29 reasons in a few groups, each with its next step — [D10](plans/decisions.md).
7. #31, #33 the card comes back from the You menu, per account — [D11, D12](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token changes. **Shell:** one item in the You menu. **Icons:** none new.
- **Stores:** one small shared store for the hidden "Getting started" choice, per account, over the storage key in use.
- **Shared pieces:** the search-box hook (new, replaces three copies); the workspace switch (changed).

## 4. Route / island map

n/a — no new route, page or dialog. Touched islands: `onboarding`, `automations`, `automations/$automationId/edit`, and the search boxes of `audience`, `broadcasts`, `inbox`.

## 5. State management map

| Area             | Server state                               | Client state                                       | URL state      | Form state |
| ---------------- | ------------------------------------------ | -------------------------------------------------- | -------------- | ---------- |
| Onboarding       | me/context, my organizations (existing)    | the wizard store (existing)                        | —              | —          |
| Automations list | the rows, the health problems (existing)   | the typed search text; the hidden card per account | `q` (existing) | —          |
| Builder          | the detail, the health problems (existing) | —                                                  | —              | —          |

## 6. Per-screen build notes

- **Connect (row 1), workspace (row 2):** no visual change.
- **Search (row 3):** the box keeps what is typed; the URL keeps the trimmed text; a change from outside (Show all, Back) is adopted.
- **Stopped (row 4):** the pill, a plain reason line, "Edit message" in the strip and the editor's card; the top line's stopped wording.
- **Problems card (row 5):** the reasons as short lines with counts, the next step, and its button where one helps.
- **Getting started (row 6):** "Show Getting started" under "Help and shortcuts" while hidden; it opens Automations with the card back.

Every new string is an i18n key in all eleven locales. 375px and 1440px: the reason lines wrap, nothing moves.

## 7. Deviations

- **From the brief, planned:** none. **Project rules over the source:** none beyond the usual. **Baseline Standing deviations:** n/a — Baseline none.

## 8. Verification

- The BRIEF acceptance criteria one by one (`plans/acceptance.md` at Close), each with a test that fails before the row.
- `pnpm test:select --run` per row; `pnpm type-check`, lint and Biome; `validate:i18n`, `validate:testids`, `validate:tokens`, `validate:theme-axis`, `validate:structure`.
- Close: the static design gates, the colocated tests, the visual baseline set as CI runs it, `AS-BUILT.md`, `plans/test-report.md`, done → frozen, `pnpm iteration:freeze-check`.

## 9. The route — ordered ledger

| #   | Work item                                                                   | Kind      | Depends on   | Skill/driver                 | Acceptance    | Assignee | Status |
| --- | --------------------------------------------------------------------------- | --------- | ------------ | ---------------------------- | ------------- | -------- | ------ |
| 1   | #27 — the first connect waits for the one switch                            | behaviour | —            | fe-routing-tenancy           | BRIEF AC 1    | Claude   | done   |
| 2   | #30 — the chosen workspace name is saved                                    | behaviour | 1 (one hook) | fe-routing-tenancy           | BRIEF AC 2    | Claude   | done   |
| 3   | #26 — search boxes keep spaces                                              | behaviour | —            | fe-kickoff-iteration         | BRIEF AC 3    | Claude   | done   |
| 4   | #25, #32 — Stopped shows as Stopped, with why and "Edit message"            | behaviour | BR1 (C1)     | fe-i18n-constants            | BRIEF AC 4, 5 | Claude   | open   |
| 5   | #29 — the Problems card says why                                            | behaviour | 4, BR2 (C1)  | fe-i18n-constants            | BRIEF AC 6    | Claude   | open   |
| 6   | #31, #33 — "Getting started" comes back, per account                        | behaviour | 4 (one page) | fe-i18n-constants            | BRIEF AC 7    | Claude   | open   |
| 7   | Acceptance: `plans/acceptance.md`, the test report, the close (#24 checked) | verify    | 1–6          | fe-kickoff-iteration › Close | BRIEF AC 1–8  | Claude   | open   |
