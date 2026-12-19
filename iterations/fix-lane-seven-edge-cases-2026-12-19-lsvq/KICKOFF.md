# KICKOFF — fix-lane-seven-edge-cases-2026-12-19-lsvq

## 1. Header

- **Iteration:** fix-lane-seven-edge-cases-2026-12-19-lsvq · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `ba9e0c4ade59`)
- **Sources:** `intake-files/BRIEF.md`; the Round 2 page (https://claude.ai/artifact/BjpmwxrdZz5uVqGpwaqVir); the contract C1–C4 owned by magnozy-be's sibling iteration (same name) — see [`plans/backend-requests.md`](plans/backend-requests.md).
- **Date:** 2026-12-19 · **Branch:** `claude/amazing-meitner-howmes` (from `main` `2978f7c`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration — fe-rtl-logical-css (row 1), fe-i18n-constants (rows 2–4, 6–13), fe-guard-authoring (row 2's parity check), fe-routing-tenancy (row 5), fe-resilient-interactions (rows 7, 11–12), fe-http-forms-errors (rows 8, 10–13), fe-locale-formatting (row 9), fe-e2e-testids and fe-test-generation everywhere.

## 2. Locked decisions

1. Brief from scratch; magnozy-be owns the contract — [D1](plans/decisions.md), [D5](plans/decisions.md).
2. Full process — [D2](plans/decisions.md).
3. Session branch kept; local commits; the lead pushes after the freeze — [D3](plans/decisions.md).
4. The name fixed to `lsvq` through the tool — [D4](plans/decisions.md).
5. One row per bug, in this order; tests the change reaches only — [D6](plans/decisions.md), [D7](plans/decisions.md).
6. #1 two units, "too long" per message, the server's line under its message — [D8](plans/decisions.md).
7. #3 `skipped` state for Connect Instagram — [D9](plans/decisions.md).
8. #4 translated pairs; the parity check compares list-item shapes — [D10](plans/decisions.md).
9. #5 Back only over this same page — [D11](plans/decisions.md).
10. #6 `rtl:-scale-x-100` — [D12](plans/decisions.md).
11. #17 mirror the server's `similar` — [D13](plans/decisions.md).
12. #18 Undo goes live again — [D14](plans/decisions.md).
13. #20 "your post / reel" from `postId` — [D15](plans/decisions.md).
14. #21 `replyWindowOf` with the two server windows — [D16](plans/decisions.md).
15. #22 "Expired", no Rotate — [D17](plans/decisions.md).
16. #26 email code without 2FA; no password factor — [D18](plans/decisions.md).
17. #27 `email_code_step_up_required` → email code; no loop — [D19](plans/decisions.md).
18. #29 `can_manage` — [D20](plans/decisions.md).
19. #28 decided at its row from the server's answer — [D21](plans/decisions.md) (AMBER).

## 3. Foundation

- **Theme preset:** n/a — no token changes.
- **Shell:** n/a — unchanged.
- **Stores:** none.
- **Icons:** none new.
- **Shared pieces changed:** `StepUpDialog` + `useStepUpGuard` + `step-up-api.ts` (rows 11–12); `SettingsModal` / `SettingsModalLazy` close (row 5); `StatusLayout` (row 1); the API key wire in `organization-api.ts` (rows 13–14); `tooling/validate/i18n-locale-parity.mjs` (row 2).

## 4. Route / island map

n/a — no new route, page or dialog. Touched islands: `broadcasts/shared` (editor), `onboarding` (setup companion), `automations` (list row, Try it, status actions), `inbox/$conversationId` (composer, thread header); shared: `channel-connect`, `SettingsModal`, `StepUpDialog`, `StatusLayout`.

## 5. State management map

| Area              | Server state                                                  | Client state                                            | URL state              | Form state                                     |
| ----------------- | ------------------------------------------------------------- | ------------------------------------------------------- | ---------------------- | ---------------------------------------------- |
| Broadcast editor  | `useSaveBroadcast` (unchanged)                                | the server's field lines per card (`useState`)          | —                      | RHF values + `editorErrors` (byte check added) |
| Onboarding track  | —                                                             | `useOnboardingStore` (read: `connection`)               | —                      | —                                              |
| Settings close    | —                                                             | a per-tab history-entry record (module, root-mounted)   | the `#settings/*` hash | —                                              |
| Automation undo   | `restoreAutomation` + `goLiveAutomation` (existing)           | the status before delete (closure)                      | —                      | —                                              |
| Reply window line | the conversation's `window` + `last_message` (existing query) | —                                                       | —                      | —                                              |
| API keys          | `useApiKeys` (`can_manage`, `expires_at`)                     | —                                                       | —                      | —                                              |
| Step-up           | `useMfaStatus` (existing); `listAuthMethods` removed          | the pending action + the factor to ask for (`useState`) | —                      | the code box (existing)                        |

## 6. Per-screen build notes

- **Arrows (row 1, #6):** `rtl:-scale-x-100` on `AutomationRow` `ArrowRight`, `ThreadHeader` `ChevronLeft`, `StatusLayout` `ArrowRight`. Skill: fe-rtl-logical-css.
- **Connect reasons (row 2, #4):** 10 locale files to pairs, translated; the parity validator's list-item shape check, proved both ways (fails on the old files, passes on the new). Skills: fe-i18n-constants, fe-guard-authoring.
- **Onboarding (row 3, #3):** `trackStateOf(index, step, { connected })` → `skipped`; `Track` shows the step's icon and "Skipped". Skill: fe-i18n-constants.
- **Automation row (row 4, #20):** `whereLine(row, media)` picks the line; it adds two translation entries (skill fe-i18n-constants).
- **Settings close (row 5, #5):** the root-mounted `SettingsModalLazy` records each history entry's page by `__TSR_index`; `close()` goes Back only when entry − 1 is this page. Skill: fe-routing-tenancy.
- **Try it (row 6, #17):** `try-it.model.ts` mirrors the server's `similar`; `TRY_IT_CLOSE_MATCH_MIN_LETTERS = 5`.
- **Undo (row 7, #18):** `remove(target)` takes the status; after restore, go live when it was live; two toasts. Skill: fe-resilient-interactions.
- **Broadcast (row 8, #1):** `messageTooLong` in the model; `EditorErrors.long`; "Too long — shorten it to save" under the card; the server's `body.messages.N.text` line under its card (stored index → card). Skills: fe-http-forms-errors, fe-i18n-constants.
- **Reply window (row 9, #21):** `reply-window.ts` (`replyWindowOf`), the line and the tooltip. Skill: fe-locale-formatting.
- **Expired keys (row 10, #22):** "Expired", no Rotate, the 409 line. Skill: fe-http-forms-errors.
- **Step-up (row 11, #26):** factor = totp | email; the password path, `allowEmailCode` and their keys removed from code, tests and 11 locales.
- **Step-up (row 12, #27):** the reason read on the 403; `StepUpDialog` `factor` prop; the loop guard.
- **Key rows (row 13, #29):** `can_manage`, the note.
- **Team 2FA rule (row 14, #28):** read `contracts-be.md`; change only a dead end.

Every new string is an i18n key in all 11 locales (the 10 non-English carry English where that namespace is not translated yet, except #4's reasons, which are translated).

## 7. Deviations

- **From the brief, planned:** #20 — a "from this post" automation also reads "Comments on your post" (the list row has no `target_scope`; [D15](plans/decisions.md), BR5).
- **Project rules over the source:** none beyond the usual (i18n keys, semantic tokens, logical classes).
- **Baseline Standing deviations:** n/a — Baseline none.

## 8. Verification

- The BRIEF acceptance criteria one by one (`plans/acceptance.md` at Close), each with its test or gate.
- Colocated Vitest per changed unit, then `vitest related --run <changed sources>` per row; the server limits and windows pinned by tests.
- Static gates per row as the change reaches them: `pnpm type-check`, ESLint / Prettier / Biome on the changed files, `pnpm validate:i18n`, `validate:i18n-parity`, `validate:testids`, `validate:tokens`, `validate:logical`, `validate:theme-axis`, `validate:structure`.
- Close: `AS-BUILT.md` with the Standing deviations, `plans/test-report.md`, `pnpm iteration:status <iteration> done`, then `frozen` in the last commit; `pnpm iteration:freeze-check` passes.

## 9. The route — ordered ledger

| #   | Work item                                                                            | Kind      | Depends on              | Skill/driver                             | Acceptance                                   | Assignee | Status |
| --- | ------------------------------------------------------------------------------------ | --------- | ----------------------- | ---------------------------------------- | -------------------------------------------- | -------- | ------ |
| 1   | #6 — the three arrows mirror in RTL                                                  | styling   | —                       | fe-rtl-logical-css                       | BRIEF AC 5; class tests                      | Claude   | done   |
| 2   | #4 — connect reasons in 11 languages; the parity check compares list-item shapes     | copy      | —                       | fe-i18n-constants + fe-guard-authoring   | BRIEF AC 3; `validate:i18n-parity` both ways | Claude   | done   |
| 3   | #3 — a skipped Connect Instagram step says Skipped                                   | behaviour | —                       | fe-kickoff-iteration + fe-i18n-constants | BRIEF AC 2                                   | Claude   | done   |
| 4   | #20 — one-post comment rows say "your post / reel"                                   | copy      | —                       | fe-i18n-constants                        | BRIEF AC 8                                   | Claude   | done   |
| 5   | #5 — closing Settings stays on its page unless it was opened over it                 | behaviour | —                       | fe-routing-tenancy                       | BRIEF AC 4                                   | Claude   | done   |
| 6   | #17 — Try it matches like the server's `similar`                                     | behaviour | —                       | fe-kickoff-iteration                     | BRIEF AC 6                                   | Claude   | done   |
| 7   | #18 — Undo after delete goes live again when it was live                             | behaviour | —                       | fe-resilient-interactions                | BRIEF AC 7                                   | Claude   | done   |
| 8   | #1 — broadcast messages counted like the server; the server's line under its message | behaviour | —                       | fe-http-forms-errors + fe-i18n-constants | BRIEF AC 1                                   | Claude   | done   |
| 9   | #21 — the reply-window line tells the real window                                    | behaviour | —                       | fe-locale-formatting                     | BRIEF AC 9                                   | Claude   | done   |
| 10  | #22 — expired API keys (C3)                                                          | behaviour | BR3 contract            | fe-http-forms-errors                     | BRIEF AC 10                                  | Claude   | open   |
| 11  | #26 — Confirm it's you: email code without 2FA, no password                          | behaviour | —                       | fe-http-forms-errors + fe-i18n-constants | BRIEF AC 11                                  | Claude   | open   |
| 12  | #27 — `email_code_step_up_required` → the email code; no loop (C1)                   | behaviour | 11; BR1 contract        | fe-resilient-interactions                | BRIEF AC 12                                  | Claude   | open   |
| 13  | #29 — key rows the person cannot manage (C2)                                         | behaviour | 10; BR2 contract        | fe-http-forms-errors                     | BRIEF AC 13                                  | Claude   | open   |
| 14  | #28 — the team 2FA rule checked against the server's answer (C4)                     | verify    | BR4 (`contracts-be.md`) | fe-kickoff-iteration                     | BRIEF AC 14                                  | Claude   | open   |
| 15  | Acceptance: `plans/acceptance.md`, the test report, the close                        | verify    | 1–14                    | fe-kickoff-iteration › Close             | BRIEF AC 1–14                                | Claude   | open   |
