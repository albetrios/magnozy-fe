# fix-account-access-mention-2026-12-21-teqy — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-21.

## Rows

| #   | Ledger row                   | Planned                                                                                                            | Actually built                                                                                                                                                                                                                                                                                                                                                                                                     | Difference                                                                         | Why                                                                                              | Decision | Commit        | Reviewed                                                      |
| --- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------- | ------------- | ------------------------------------------------------------- |
| #1  | 1 — Bug 9 disconnect refresh | Add the shell list key (`channelAccountQueryKeys.list`) to `useDisconnectAccount` and `useDisconnectBusiness` (D4) | One helper `useInvalidateAllWithShellList` (every connected-accounts query + the shell list) now used by pause, disconnect-account and disconnect-business. Tests: `useConnectedAccounts.test.tsx` +2 (account, business) — 4/4 green; `pnpm test:select --run` 97 files / 1183 tests green. Live: Admin disconnects the picked account → top bar moves to the other account, menu no longer lists it (1440 + 375) | Pause now reads the keys through the shared helper instead of spelling them inline | Same keys, one place — reuse before create (no behaviour change for pause, its test still green) | D4       | (this commit) | 2026-12-21 · Claude (user's prompt approves every row review) |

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
