# fix-account-disconnect-readd-2026-12-21-srty — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-21.

## Rows

| #   | Ledger row | Planned                                                    | Actually built                                                                                                                                                                                                                                                          | Difference                                                 | Why                                           | Decision                 | Commit      | Reviewed                         |
| --- | ---------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------- | ------------------------ | ----------- | -------------------------------- |
| #1  | 1 (bug 7)  | `afterGrant` shows the free accounts even on `reconnected` | Free accounts are checked first (one → Connecting, several → Choose); `reconnected` with none free keeps "Reconnected · n". New case in `connect-model.test.ts` failed on main (1 failed / 3 passed), passes now; `pnpm test:select --run` 112 files / 1190 tests green | none                                                       | —                                             | [D7](plans/decisions.md) | this commit | 2026-12-21 · owner's prompt (D3) |
| #2  | 2 (bug 7)  | The pick's repeat key carries the Meta login               | `pickAccounts` takes an options object with the login `state` and puts it first in the key; `useConnectFlow` passes it. New case in `connect-api.test.ts` failed on main, passes now; `pnpm type-check` clean; `pnpm test:select --run` 113 files / 1193 tests green    | `pickAccounts` now takes one options object (three values) | the repo's options-object habit for 3+ values | [D8](plans/decisions.md) | this commit | 2026-12-21 · owner's prompt (D3) |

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
