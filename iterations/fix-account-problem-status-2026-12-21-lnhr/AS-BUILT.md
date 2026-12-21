# fix-account-problem-status-2026-12-21-lnhr — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-21.

## Rows

| #   | Ledger row                                                                   | Planned                                                                                                   | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Difference                                         | Why                                                                           | Decision                                                                     | Commit  | Reviewed                                       |
| --- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------- | ---------------------------------------------- |
| 1   | 1 — Bug 11: Automations reads the account's and its business's open problems | One open-problems read filtered on the website; key names the connection; builder card keeps account rows | `listHealthProblems({ accountId, connectionId })` reads `GET /app/health/problems?state=open` and keeps the account's rows plus account-less rows on its connection; `automationKeys.problems(account, connection)`; `AutomationsHome` passes `account.connectionId`, `ProblemsCard` passes `null`. Tests: `automation-api.test.ts` (+2: business rows kept, other connection or account dropped; no connection → account rows only); `pnpm test:select --run` 107 files / 1195 tests green; type-check and eslint clean                                                                                                                                                                                | none                                               | —                                                                             | [D4](plans/decisions.md), [D5](plans/decisions.md)                           | 369de06 | 2026-12-21 · owner (prompt approval) · 369de06 |
| 2   | 2 — Bug 12: account page shows Needs attention during a sending stop         | Title and tag "Needs attention", butter tone, reason line by `active_stop.reason`, keys in every locale   | `getAccount` parses `is_suspended`, `plan_stop_reason`, `active_stop` into `hasSendingStop` + `stopReason` (the server's `has_sending_stop` rule); `useStatusLook` after error and paused → title "Needs attention", tag "Sending stopped", tone 3 + alert icon, sub line `stopAccessOff` / `stopReconnect` (login_expired, wrong_permission, account_not_shared) / `stopOther`; 5 keys in `settings.constants.ts` and all 11 `settings.json`. Tests: `ConnectedAccountDetail.test.tsx` (+7: access_off, each reason, paused and error first), `connected-accounts-api.test.ts` (+5 stop mappings); `pnpm test:select --run` 949 files / 7149 tests green; i18n keys + parity, type-check, eslint clean | Tag reads "Sending stopped", not "Needs attention" | the title already says "Needs attention"; repeating it in the tag reads twice | [D6](plans/decisions.md), [D7](plans/decisions.md), [D9](plans/decisions.md) | 75ef295 | 2026-12-21 · owner (prompt approval) · 75ef295 |

## Revisions to upcoming rows

| #   | Ledger row | Revised row | Decision |
| --- | ---------- | ----------- | -------- |

## Summary

- **Planned, not built** (deferred, user OK): —
- **Built, not planned:** —
- **Follow-ups for the next iteration:** —

## Standing deviations

| Item | Design says | Built as | Since iteration | Decision |
| ---- | ----------- | -------- | --------------- | -------- |
