# KICKOFF — fix-lane-thirteen-edge-cases-2026-12-23-ersc

## 1. Header

- **Iteration:** fix-lane-thirteen-edge-cases-2026-12-23-ersc · **Process:** full · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `5f909fd6efdb`)
- **Sources:** `intake-files/BRIEF.md`; the Round 4 page (https://claude.ai/artifact/Qc9CLzVE4BFRZ56DNbF5G1), cards AU-S3, AU-L2, AU-S1, AU-L3, AU-T1; the contract owned by magnozy-be's sibling iteration, see [`plans/backend-requests.md`](plans/backend-requests.md).
- **Date:** 2026-12-23 · **Branch:** `fix/lane-thirteen-edge-cases` (from `main` `57580ae`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md) (`A`, `E`, `L`).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration — fe-i18n-constants (every row), fe-http-forms-errors (rows 3, 4), fe-component-promotion (row 3), fe-e2e-testids (row 2), fe-test-generation and fe-lint-guard after every row.

## 2. Locked decisions

1. Push policy: local commits after every green row; the lead pushes after the freeze, the server first — [D1](plans/decisions.md).
2. fix · full · `--both` · `fix/lane-thirteen-edge-cases` · Baseline none · brief · `ersc` — [D2](plans/decisions.md).
3. Ledger order, no stops, every recommended option taken — [D3, D4](plans/decisions.md).
4. All five bugs present, none skipped; bug 4 and Lane 14 out — [D5, D6](plans/decisions.md).
5. Real translations in all eleven locales — [D7](plans/decisions.md).
6. The two new server fields are optional on the wire — [D8](plans/decisions.md).
7. #14: 0 with a follow step, "—" only without one — [D9](plans/decisions.md).
8. #6, #7: one rule, `displayStatusOf`; the dates against the clock; one more filter value — [D10–D12](plans/decisions.md).
9. #7: Resume is a link to the account's settings page; the top bar says paused at once — [D13, D14](plans/decisions.md).
10. #13: the plan locks join `goLiveIssues`; the tile names the plan — [D15, D16](plans/decisions.md).
11. #15: one warning toast per server warning — [D17](plans/decisions.md).
12. Only the tests the changes reach — [D18](plans/decisions.md).

## 3. Foundation

- **Theme preset, shell, stores:** n/a — unchanged. **Icons:** none new (`Pause` exists in `@/shared/icons/index.ts`).
- **Shared pieces changed:** `src/shared/api/automation-totals-api.ts`, `L/shell-counts.ts`, `L/components/LiveStats`, `L/AppLayoutTopBar.tsx`, `layout.json` (row 2).
- **Promoted inside the family:** `usePlanLocks` from `E/hooks` to `A/shared/hooks` (row 3).

## 4. Route / island map

n/a — no new route, page or dialog. Touched: `ORG/automations` (list), `ORG/automations/create` (the start picker), `ORG/automations/$automationId/edit` (the builder) and the shell's top bar. `?status=` takes one more value.

## 5. State management map

| Area                  | Server state                                                    | Client state         | URL state              | Form state                         |
| --------------------- | --------------------------------------------------------------- | -------------------- | ---------------------- | ---------------------------------- |
| List, top line (1, 2) | the automations list and the channel accounts (unchanged reads) | the clock (`useNow`) | `?status=notAnswering` | —                                  |
| Top bar (2)           | `useAutomationTotals`, `useChannelAccounts`                     | —                    | —                      | —                                  |
| Go live, picker (3)   | `usePlanLocks` (the capabilities read)                          | —                    | —                      | the builder's RHF form (unchanged) |
| Warnings (4)          | the go-live, save and restore writes                            | —                    | —                      | —                                  |

## 6. Per-screen build notes

- **Row 1 — #14:** `has_follow_step` on the row wire (optional) → `AutomationRow.hasFollowStep`; `automationSummaryOf.followersGained` is the count when the step is on or the count is above zero, else `null`; the row prints `0` without a sign. Tests: `automation-summary.test.ts`, `AutomationRow.test.tsx`.
- **Row 2 — #6, #7:** `DisplayStatus` gains `accountPaused`, `datesEnded`, `notStarted`; `displayStatusOf(row, { accountPaused, now })`; `statusFilterOf` maps the three to `notAnswering` for the counts and the filter; `heroNumbers` answers `{ live, answering, runs }`; the hero says the pause and offers Resume, and says "No automations are answering right now" when live ones exist but none answers; the pill's new looks; `AutomationTotals.answeringCount`; the top bar's paused note; the builder's pill. Tests: model, contracts, pill, row, hero, home, rail, totals, shell counts, live stats, top bar, builder sheet.
- **Row 3 — #13:** `planLockIssues(values, locks)` inside `goLiveIssues(values, now, locks)`, one `issue.*` key per part; the tile's "Creator plan" pill from the option's seed; the refusal toast names the part from `features.<part>`. Tests: validation, sheet, picker row, status actions.
- **Row 4 — #15:** `automationWarningsOf(meta)` in `A/shared`, tolerant of an absent or unknown shape; `goLiveAutomation` and `restoreAutomation` answer the warnings, `updateAutomation` answers `{ detail, warnings }`; `notifyWarnings`. Tests: api, status actions, save hook.

## 7. Deviations

- **From the brief:** below 900px the top bar has no room for the live stats today and none for the pause note; there the Automations page's top line says it ([D14](plans/decisions.md)).
- **Baseline Standing deviations:** n/a — Baseline none.

## 8. Verification

The BRIEF acceptance criteria one by one ([`plans/acceptance.md`](plans/acceptance.md)), colocated Vitest per unit, `pnpm test:select --run`, and the static gates (`pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`, the i18n and logical gates). Then `AS-BUILT.md`, `plans/test-report.md`, Status `done`; the lead's independent review; `frozen` in the last commit before the push.

## 9. The route — ordered ledger

| #   | Work item                                                                                    | Kind       | Depends on                    | Skill/driver                               | Acceptance   | Assignee | Status |
| --- | -------------------------------------------------------------------------------------------- | ---------- | ----------------------------- | ------------------------------------------ | ------------ | -------- | ------ |
| 1   | #14 — a follow step nobody used yet shows 0                                                  | copy       | — (R1's shape)                | fe-i18n-constants                          | BRIEF AC 1   | Claude   | done   |
| 2   | #6, #7 — one rule for "is it really answering": row, top line, filter, builder pill, top bar | structural | 1 (the row and its contracts) | fe-i18n-constants + fe-e2e-testids         | BRIEF AC 2–4 | Claude   | done   |
| 3   | #13 — a switched-on step the plan lacks stops "Ready"; the tile names the plan               | structural | —                             | fe-component-promotion + fe-i18n-constants | BRIEF AC 5–6 | Claude   | done   |
| 4   | #15 — the server's warnings after Go live and Save                                           | structural | 3 (the go-live path)          | fe-http-forms-errors                       | BRIEF AC 7   | Claude   | open   |
| 5   | Acceptance, test report, AS-BUILT summary and Standing deviations, status `done`             | verify     | 1–4                           | fe-kickoff-iteration › Close               | BRIEF AC 1–7 | Claude   | open   |
