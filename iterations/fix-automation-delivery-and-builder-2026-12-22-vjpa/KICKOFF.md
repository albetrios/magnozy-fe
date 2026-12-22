# KICKOFF — fix-automation-delivery-and-builder-2026-12-22-vjpa

## 1. Header

- **Iteration:** fix-automation-delivery-and-builder-2026-12-22-vjpa · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `fe875635788d`)
- **Sources:** `intake-files/BRIEF.md`; the Round 3 page (https://claude.ai/artifact/LMdKDznpbMUZNWhQjJL7fq); contract C1 owned by magnozy-be's sibling iteration — see [`plans/backend-requests.md`](plans/backend-requests.md).
- **Date:** 2026-12-22 · **Branch:** `fix/automation-delivery-and-builder` (from `main` `28cc254`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration — fe-http-forms-errors (rows 1–4), fe-i18n-constants (rows 2, 4, 6), fe-e2e-testids and fe-test-generation everywhere.

## 2. Locked decisions

1. Brief from scratch; magnozy-be owns C1; full process; branch, commits, one push; all six present; the owner's order — [D1–D5](plans/decisions.md).
2. #17 the pick stays on screen and is not sent — [D6](plans/decisions.md).
3. #20 spaces dropped; anything but a number ID is explained under the box and blocks Save and Go live — [D7, D8](plans/decisions.md).
4. #37 a hidden comment option is stored off, the choice kept in the form — [D9](plans/decisions.md).
5. #16 the starter's button sentence needs a link, in the builder and from the list — [D10, D11](plans/decisions.md).
6. #18 commas split trigger words only — [D12, D13](plans/decisions.md).
7. #19 the help says what is true — [D14](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token changes. **Shell:** n/a. **Stores:** none. **Icons:** none new.
- **Shared pieces changed:** none under `src/shared/`; `ChipInput` is the automations island's own.

## 4. Route / island map

n/a — no new route, page or dialog. Touched islands: `automations/$automationId/edit`, the `automations` list.

## 5. State management map

| Area         | Server state                                        | Client state                   | URL state | Form state                                                   |
| ------------ | --------------------------------------------------- | ------------------------------ | --------- | ------------------------------------------------------------ |
| Builder      | the automation detail; create and update (existing) | the open link box              | —         | RHF values; what is hidden stays in the form and is not sent |
| List go-live | the row (existing)                                  | the pending confirm (existing) | —         | —                                                            |

## 6. Per-screen build notes

- **Where (rows 1, 2):** the write body sends a post only for "One post" (and the stored one of "Next post"), a story only for one story, dates only for a date range. ID boxes: spaces dropped, an error line under the box, an issue in the footer.
- **Comment options (row 3):** public reply and hide are stored on only when their step shows; a stored hidden one counts as something to save before go-live.
- **Messages (row 4):** a go-live issue while message 1 keeps the starter's button sentence and has no link; a press opens the link box; the list's Go live says the same in "can't go live yet".
- **Words (rows 5, 6):** commas split into chips; the help line reworded in every language.

Every new string is an i18n key in all eleven locales. 375px and 1440px: the error line and the footer wrap, nothing moves.

## 7. Deviations

- **From the brief, planned:** none.
- **Project rules over the source:** none beyond the usual (i18n keys, semantic tokens, logical classes).
- **Baseline Standing deviations:** n/a — Baseline none.

## 8. Verification

- The BRIEF acceptance criteria one by one (`plans/acceptance.md` at Close), each with a test that fails before the row.
- `pnpm test:select --run` per row; `pnpm type-check`, lint and Biome; `validate:i18n`, `validate:testids`, `validate:tokens`, `validate:theme-axis`, `validate:structure`.
- Close: the static design gates, the colocated tests, the visual baseline set as CI runs it, `AS-BUILT.md`, `plans/test-report.md`, done → frozen, `pnpm iteration:freeze-check`.

## 9. The route — ordered ledger

| #   | Work item                                                     | Kind      | Depends on       | Skill/driver                 | Acceptance   | Assignee | Status      |
| --- | ------------------------------------------------------------- | --------- | ---------------- | ---------------------------- | ------------ | -------- | ----------- |
| 1   | #17 — the builder saves only the target its scope uses        | behaviour | BR1 (C1)         | fe-http-forms-errors         | BRIEF AC 1   | Claude   | done        |
| 2   | #20 — a pasted post or story ID is cleaned and checked        | behaviour | 1 (same mapping) | fe-http-forms-errors         | BRIEF AC 2   | Claude   | done        |
| 3   | #37 — Change leaves no hidden comment option on               | behaviour | 1, 2             | fe-http-forms-errors         | BRIEF AC 3   | Claude   | done        |
| 4   | #16 — the starter message needs its link button               | behaviour | 3                | fe-http-forms-errors         | BRIEF AC 4   | Claude   | done        |
| 5   | #18 — commas separate trigger words                           | behaviour | —                | fe-kickoff-iteration         | BRIEF AC 5   | Claude   | done        |
| 6   | #19 — the words' help line is true                            | copy      | 5                | fe-i18n-constants            | BRIEF AC 6   | Claude   | done        |
| 7   | Acceptance: `plans/acceptance.md`, the test report, the close | verify    | 1–6              | fe-kickoff-iteration › Close | BRIEF AC 1–6 | Claude   | in progress |
