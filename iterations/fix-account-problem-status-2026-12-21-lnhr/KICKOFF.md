# KICKOFF — fix-account-problem-status-2026-12-21-lnhr

## 1. Header

- **Iteration:** fix-account-problem-status-2026-12-21-lnhr · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `2da152ae59f5`)
- **Sources:** `intake-files/BRIEF.md` (bugs 11 and 12 of QA round 2, 19 Dec 2026). Website only — magnozy-be already serves both fixes ([D2](plans/decisions.md)); the contract read is its `GET /app/health/problems` (`health-problem.dto.ts`) and `GET /app/social/channel-accounts/{channel_account_id}` (`channel-account.serializer.ts`).
- **Date:** 2026-12-21 · **Branch:** `fix/account-problem-status`
- **Evidence notation:** `file:line` in this repository unless named magnozy-be.
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration (fe-i18n-constants for the new keys, fe-test-generation for the colocated tests).

### Coverage matrix (Step 1)

| File                    | Read fully? | Kind  | Screens/facts it owns                                                                                    | In plan at          |
| ----------------------- | ----------- | ----- | -------------------------------------------------------------------------------------------------------- | ------------------- |
| `intake-files/BRIEF.md` | yes         | brief | Automations problems strip + business card (bug 11); account page Status (bug 12); 8 acceptance criteria | §6, §8, §9 rows 1–4 |

Delta (Step 2): n/a — initial; `BRIEF.md` is the whole change list, read against the current code.

### Reconciliation — BRIEF ↔ current code (Step 3)

| #   | Fact                           | BRIEF says                                        | Code says (file:line)                                                                                     | Winner | Action                                     |
| --- | ------------------------------ | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------ |
| 1   | Which problems the page reads  | account's + its business's                        | only `channel_account_id=` (`automation-api.ts:85-92`)                                                    | BRIEF  | Row 1                                      |
| 2   | How a business problem shows   | strip row; signed-out → pink card                 | already built: `problemBadge`/`problemFix` account kinds, `isBusinessSignedOut` (`problem-look.ts:11-53`) | —      | no UI change                               |
| 3   | Builder Problems card          | only its automation's problems                    | filters by automation id (`ProblemsCard.tsx:68-70`)                                                       | —      | keep; key split ([D5](plans/decisions.md)) |
| 4   | Account page status order      | error → paused → stop → healthy                   | error → paused → healthy (`ConnectedAccountDetail.tsx:170-199`)                                           | BRIEF  | Row 2                                      |
| 5   | Stop data on the account read  | `active_stop`, `is_suspended`, `plan_stop_reason` | not parsed (`connected-accounts-api.ts:47-71`)                                                            | BRIEF  | Row 2                                      |
| 6   | List chip for the same account | Needs attention                                   | `accountChip` checks `hasSendingStop` (`connected-accounts-api.ts:317-326`)                               | —      | page now agrees                            |

Rebuild-forcing facts (popup shape, mobile, step sequence, table↔card): unchanged on both screens — no RED question.

## 2. Locked decisions

1. fix · full · website only · `fix/account-problem-status` · Baseline none · brief — [D1](plans/decisions.md), sides [D2](plans/decisions.md).
2. Commit per green row; push once after the freeze; the owner's prompt is the approval — [D3](plans/decisions.md).
3. One open-problems read, filtered on the website by account or the account's connection — [D4](plans/decisions.md) (AMBER).
4. The problems cache key names the connection; the builder card keeps account rows only — [D5](plans/decisions.md) (AMBER).
5. Sending stop = suspended, plan stop or `active_stop` (the server's own rule) — [D6](plans/decisions.md) (AMBER).
6. "Needs attention" words, tone and the three reason lines — [D7](plans/decisions.md) (AMBER).

## 3. Foundation

- **Theme preset:** n/a — no token changes.
- **Shell:** n/a — unchanged.
- **Stores:** none.
- **Icons:** none new (`AlertCircle`, `Check` already imported in `ConnectedAccountDetail.tsx`).

## 4. Route / island map

n/a — no new route or screen. Touched:

- `src/pages/organization/$organizationSlug/automations/shared/automation-api.ts` (`listHealthProblems`, `automationKeys.problems`), its callers `components/AutomationsHome/AutomationsHome.tsx` and `$automationId/edit/components/ProblemsCard/ProblemsCard.tsx`.
- `src/shared/components/SettingsModal/organization/connected-accounts/connected-accounts-api.ts` (`getAccount`, `AccountDetail`) and `ConnectedAccountDetail.tsx` (`useStatusLook`), with `src/locales/*/settings.json` and the settings key constants.

## 5. State management map

| Screen                  | Server state                                                                                   | Client state | URL state                 | Form state |
| ----------------------- | ---------------------------------------------------------------------------------------------- | ------------ | ------------------------- | ---------- |
| Automations list        | `automationKeys.problems(account, connection)` — open problems of the account and its business | none         | unchanged                 | none       |
| Builder Problems card   | `automationKeys.problems(account, null)` — account rows only                                   | none         | unchanged                 | none       |
| Settings › account page | the account detail query (now with its sending stop)                                           | none         | unchanged (`#settings/…`) | unchanged  |

## 6. Per-screen build notes

- **Automations › problems (bug 11)** — `listHealthProblems({ accountId, connectionId })` reads `GET /app/health/problems?state=open` and keeps a row when `channel_account_id === accountId`, or `channel_account_id === null && connectionId !== null && channel_connection_id === connectionId`. `AutomationsHome` passes `account.connectionId`; `ProblemsCard` passes `null`. No markup, copy, test id or timing change. Skill: fe-kickoff-iteration + fe-test-generation.
- **Settings › account page › Status (bug 12)** — `AccountDetail` gains `hasSendingStop` and `stopReason` (from `is_suspended`, `plan_stop_reason`, `active_stop`). `useStatusLook` after error and paused: a stop → title/tag "Needs attention", tone 3, alert icon, sub line by reason ([D7](plans/decisions.md)). Reconnect and Pause buttons unchanged. Skill: fe-kickoff-iteration + fe-i18n-constants + fe-test-generation.

## 7. Deviations

- None from the brief. Project rules applied: every word a key in every locale; semantic tones only.
- Baseline Standing deviations touched: n/a — Baseline none.

## 8. Verification

`brief` → the BRIEF acceptance criteria: bug 11 criteria 1–4 and bug 12 criteria 5–7 by colocated Vitest tests; criteria 1 and 5 shown in the running app at 375px and 1440px with the same steps as the before capture (seeded team, open `token_expiring`, `access_off` stop). Static gates: `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`; the tests `pnpm test:select --run` picks. Close: `AS-BUILT.md` summary with the Standing deviations, `pnpm iteration:status <iteration> done`, `frozen` in the last commit.

## 9. The route — ordered ledger

| #   | Work item                                                                                                                                             | Kind       | Depends on | Skill/driver                                                  | Acceptance                                                                                                                                      | Assignee | Status |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------ |
| 1   | Bug 11 — Automations reads the account's and its business's open problems (`listHealthProblems`, problems key, both callers) + tests                  | structural | —          | fe-kickoff-iteration · fe-test-generation                     | BRIEF AC 1–4: business `token_expiring` row shows; `token_expired` → business card; other connection / account hidden; builder card unchanged   | Claude   | done   |
| 2   | Bug 12 — account page shows "Needs attention" with reason and fix during a sending stop (`getAccount`, `useStatusLook`, keys in every locale) + tests | copy       | —          | fe-kickoff-iteration · fe-i18n-constants · fe-test-generation | BRIEF AC 5–7: access_off → Needs attention + message-access fix; login stop → reconnect line; other → stopped line; none/paused/error unchanged | Claude   | done   |
| 3   | Static gates and the selected tests                                                                                                                   | gate       | 1, 2       | fe-kickoff-iteration                                          | all green                                                                                                                                       | Claude   | open   |
| 4   | Acceptance against BRIEF.md at 375px and 1440px, AS-BUILT summary, done                                                                               | verify     | 3          | fe-kickoff-iteration                                          | AC 1 and 5 shown in the running app; screenshots                                                                                                | Claude   | open   |
