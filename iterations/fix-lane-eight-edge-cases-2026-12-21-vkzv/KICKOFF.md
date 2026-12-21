# KICKOFF — fix-lane-eight-edge-cases-2026-12-21-vkzv

## 1. Header

- **Iteration:** fix-lane-eight-edge-cases-2026-12-21-vkzv · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `569f444e41cd`)
- **Sources:** `intake-files/BRIEF.md`; the Round 2 page (https://claude.ai/artifact/BjpmwxrdZz5uVqGpwaqVir); the contract C1 owned by magnozy-be's sibling iteration (same name) — see [`plans/backend-requests.md`](plans/backend-requests.md).
- **Date:** 2026-12-21 · **Branch:** `fix/lane-eight-edge-cases` (from `main` `16e5374`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration — fe-http-forms-errors (rows 1, 3, 4), fe-resilient-interactions (row 3), fe-routing-tenancy (row 5), fe-i18n-constants where copy changes, fe-e2e-testids and fe-test-generation everywhere.

## 2. Locked decisions

1. Brief from scratch; magnozy-be owns the contract — [D1](plans/decisions.md).
2. Full process, decisions taken and recorded — [D2](plans/decisions.md).
3. `fix/lane-eight-edge-cases`; local commits; push after the freeze; merge after magnozy-be — [D3](plans/decisions.md).
4. The folder `vkzv`, opened with `--both` — [D4](plans/decisions.md).
5. One row per bug; two workers on separate files; tests the change reaches — [D5](plans/decisions.md).
6. All seven present on `main` — [D6](plans/decisions.md).
7. #30 open the server's team links — [D7](plans/decisions.md).
8. #32 mark read, close, open the page; bare paths mapped — [D8](plans/decisions.md).
9. #34 the account's theme on session start, System per device — [D9](plans/decisions.md).
10. #37 `once_a_day` by default — [D10](plans/decisions.md).
11. #38 the guard lets the first-save navigation through; later saves update — [D11](plans/decisions.md).
12. #42 the server's field errors under their fields — [D12](plans/decisions.md).
13. #48 Change clears what the new start cannot use — [D13](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token changes.
- **Shell:** the bell (`NotificationCenter`) opens links (row 5).
- **Stores:** `useThemeStore` gains the account read-back (row 6).
- **Icons:** none new.
- **Shared pieces changed:** `NotificationCenter` (+ a pure link-to-route helper), `useThemeStore` / `user-settings-api.ts`, possibly `useUnsavedChangesGuard` (row 3).

## 4. Route / island map

n/a — no new route, page or dialog. Touched islands: `automations/$automationId/edit` (mapping, TriggerSection, BuilderSheet / EditPage, useBuilderSave); shared: `NotificationCenter`, `useThemeStore`, `SettingsModal/account/appearance`.

## 5. State management map

| Area         | Server state                                           | Client state                         | URL state                                     | Form state                                      |
| ------------ | ------------------------------------------------------ | ------------------------------------ | --------------------------------------------- | ----------------------------------------------- |
| Bell         | `useNotifications` (existing; `href`)                  | the popover's open state             | the target page's URL + `#settings` hash      | —                                               |
| Theme        | `GET /users/me/settings` (read once per session start) | `useThemeStore` (`theme-preference`) | —                                             | —                                               |
| Builder save | `useBuilderSave` (create, then update)                 | the saved draft's id                 | `/automations/<id>/edit` after the first save | RHF values; server field errors on their fields |
| Change start | —                                                      | —                                    | —                                             | the trigger and what it uses, cleared together  |

## 6. Per-screen build notes

- **Catch-all (row 1, #37):** `toWriteBody` adds `default_reply_mode` for `default_reply` (`once_a_day` unless the loaded detail has one); the detail → form mapping keeps a loaded mode. Skill: fe-http-forms-errors.
- **Change start (row 2, #48):** on pick in switch mode, clear the target scope / ids / keywords the new start cannot use (from the start catalog / rail rules already in the island). Hello untouched (#35).
- **First save (row 3, #38):** the navigation after the first create passes the guard; the next save is an update of the saved draft. Skill: fe-resilient-interactions.
- **Field errors (row 4, #42):** `report()` maps `errors[].field` (`body.ref_code` …) to the form through `mapValidationErrors`; the toast only when no field. Skill: fe-http-forms-errors.
- **Bell (row 5, #32 #30):** a pure helper turns a notice's `href` into an in-app target (D8); the click marks read, closes the popover and navigates. Skill: fe-routing-tenancy.
- **Theme (row 6, #34):** read `is_dark_mode_enabled` when a signed-in session starts; apply unless System.

Every new string is an i18n key in all locales.

## 7. Deviations

- **From the brief, planned:** none.
- **Project rules over the source:** none beyond the usual (i18n keys, semantic tokens, logical classes).
- **Baseline Standing deviations:** n/a — Baseline none.

## 8. Verification

- The BRIEF acceptance criteria one by one (`plans/acceptance.md` at Close), each with its test or gate.
- Colocated Vitest per changed unit, then `vitest related --run <changed sources>` per row.
- Static gates per row as the change reaches them: `pnpm type-check`, ESLint / Prettier / Biome on the changed files, `pnpm validate:i18n`, `validate:testids`, `validate:tokens`, `validate:structure`.
- Close: `AS-BUILT.md` with the Standing deviations, `plans/test-report.md`, `pnpm iteration:status <iteration> done`, then `frozen` in the last commit; `pnpm iteration:freeze-check` passes.

## 9. The route — ordered ledger

| #   | Work item                                                     | Kind      | Depends on    | Skill/driver                 | Acceptance   | Assignee | Status |
| --- | ------------------------------------------------------------- | --------- | ------------- | ---------------------------- | ------------ | -------- | ------ |
| 1   | #37 — the catch-all carries its reply mode and goes live      | behaviour | —             | fe-http-forms-errors         | BRIEF AC 3   | Claude   | open   |
| 2   | #48 — Change clears what the new start cannot use             | behaviour | —             | fe-kickoff-iteration         | BRIEF AC 6   | Claude   | open   |
| 3   | #38 — the first Save opens the draft; later saves update it   | behaviour | —             | fe-resilient-interactions    | BRIEF AC 4   | Claude   | open   |
| 4   | #42 — the server's field errors under their fields            | behaviour | 3 (same hook) | fe-http-forms-errors         | BRIEF AC 5   | Claude   | open   |
| 5   | #32 #30 — a bell notice opens its page                        | behaviour | BR1 (C1)      | fe-routing-tenancy           | BRIEF AC 1   | Claude   | open   |
| 6   | #34 — the theme follows the account                           | behaviour | —             | fe-kickoff-iteration         | BRIEF AC 2   | Claude   | open   |
| 7   | Acceptance: `plans/acceptance.md`, the test report, the close | verify    | 1–6           | fe-kickoff-iteration › Close | BRIEF AC 1–6 | Claude   | open   |
