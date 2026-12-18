# KICKOFF — fix-lane-three-and-five-edge-cases-2026-12-17-oqfe

## 1. Header

- **Iteration:** fix-lane-three-and-five-edge-cases-2026-12-17-oqfe · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `50b7001ea724`)
- **Sources:** `intake-files/BRIEF.md`; the contract is magnozy-be's sibling iteration (same name) `plans/routes-final.md` (Route review final) — see [`plans/backend-requests.md`](plans/backend-requests.md).
- **Date:** 2026-12-17 · **Branch:** `claude/affectionate-cori-hbxeie` (from `main` `0d2ce09`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration (fe-http-forms-errors for row 1, fe-i18n-constants for rows 1–3, fe-resilient-interactions and fe-rtl-logical-css for row 3, fe-test-generation everywhere).

## 2. Locked decisions

1. Brief from scratch, the backend plan as the contract — [D1](plans/decisions.md).
2. Full process — [D2](plans/decisions.md).
3. Session branch; push once after the freeze; merge on all green; no wait for Lane 1 — [D3](plans/decisions.md).
4. Parallel rows, at most 3 workers — [D4](plans/decisions.md).
5. Row 3 (Lane 5) waits for magnozy-be R3 (Lane 3) — [D5](plans/decisions.md).
6. #48 is a text change — [D6](plans/decisions.md).
7. #5: "That code didn't match", stay signed in, no retry — [D7](plans/decisions.md).
8. #55: UTF-8 bytes, 1,000, room left from 100 — [D8](plans/decisions.md); invisible-only is empty — [D9](plans/decisions.md).
9. #54: wrap anywhere, `min-w-0`, `minmax(0,1fr)` — [D10](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token changes.
- **Shell:** n/a — unchanged.
- **Stores:** none.
- **Icons:** none new.
- **Shared pieces changed:** `src/shared/components/ui/textarea.tsx` only if the wrap belongs to every textarea (decided in row 3; otherwise the composer's class).

## 4. Route / island map

n/a — no new route or screen. Touched: Settings → Security (2FA), the email-change dialog, the automations pause action, the inbox (`InboxLayout`, `Composer`, `inbox-contracts`).

## 5. State management map

| Area                 | Server state                                                | Client state           | URL state | Form state                           |
| -------------------- | ----------------------------------------------------------- | ---------------------- | --------- | ------------------------------------ |
| 2FA set-up / removal | `useConfirmMfaEnrollment`, `useDisableMfa` (unchanged keys) | —                      | —         | the code box (existing)              |
| Email change         | `confirmEmailChange` (unchanged)                            | dialog step (existing) | —         | the code box (existing)              |
| Reply box            | `useSendReply` (unchanged)                                  | —                      | —         | RHF + `replyFormSchema` (byte check) |

## 6. Per-screen build notes

- **2FA and email change (row 1):** a 400 on the confirm shows "That code didn't match" in the code box's error slot; the dialog stays open, the session stays; a 404 on remove refreshes the 2FA status and says it is already off. No 4xx retry. Skill: fe-http-forms-errors.
- **Pause text (row 2):** `toast.pausedKeep` and any pause-dialog "keep" copy in every locale.
- **Reply box (row 3):** byte count, room left from 100 bytes left, Send held back over 1,000 with a clear message, invisible-only = empty; long words wrap; the chat column never pushes the list.

## 7. Deviations

None planned.

## 8. Verification

- The BRIEF acceptance criteria one by one (`plans/acceptance.md` at Close), browser-checked for row 3 at 375 and 1280 px.
- Colocated Vitest per changed unit; the byte limit pinned by a test.
- Static gates: `pnpm health` (type-check, lint, biome, tokens, theme axis, structure, testids, i18n, tests, docs), SonarQube (`pnpm quality`).
- Close: `AS-BUILT.md` with the Standing deviations, the test report, `pnpm iteration:status <iteration> done`, then `frozen` in the last commit before merge.

## 9. The route — ordered ledger

| #   | Work item                                                                                                                                                     | Kind      | Depends on                                           | Skill/driver                                     | Acceptance   | Assignee | Status |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------- | ------------------------------------------------ | ------------ | -------- | ------ |
| 1   | Lane 3 #5 — a wrong 2FA / email-change code shows "That code didn't match" and keeps the person signed in; a gone 2FA method says it is already off; no retry | behaviour | magnozy-be R5 contract (routes-final § 5, final)     | fe-kickoff-iteration + fe-http-forms-errors      | BRIEF AC 1–2 | Claude   | done   |
| 2   | Lane 3 #48 — pause "keep" toast and dialog text: waiting messages wait until on again                                                                         | copy      | magnozy-be R7 text (routes-final § 2 AU4)            | fe-i18n-constants                                | BRIEF AC 3   | Claude   | done   |
| 3   | Lane 5 #54 #55 — reply box wraps long text, chat list keeps its width; counts UTF-8 bytes (1,000), room left near the limit, Send held back over it           | behaviour | magnozy-be R3 (#40) merged into its iteration branch | fe-kickoff-iteration + fe-resilient-interactions | BRIEF AC 4–5 | Claude   | done   |
| 4   | Acceptance: `plans/acceptance.md`, the relevant tests across rows 1–3                                                                                         | close     | 1, 2, 3                                              | fe-kickoff-iteration › Close                     | BRIEF AC 1–5 | Claude   | done   |
