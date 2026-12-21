# fix-account-disconnect-readd-2026-12-21-srty — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-21.

## Rows

| #   | Ledger row | Planned                                                    | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Difference                                                 | Why                                           | Decision                 | Commit      | Reviewed                         |
| --- | ---------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------- | ------------------------ | ----------- | -------------------------------- |
| #1  | 1 (bug 7)  | `afterGrant` shows the free accounts even on `reconnected` | Free accounts are checked first (one → Connecting, several → Choose); `reconnected` with none free keeps "Reconnected · n". New case in `connect-model.test.ts` failed on main (1 failed / 3 passed), passes now; `pnpm test:select --run` 112 files / 1190 tests green                                                                                                                                                                                                                                                 | none                                                       | —                                             | [D7](plans/decisions.md) | this commit | 2026-12-21 · owner's prompt (D3) |
| #2  | 2 (bug 7)  | The pick's repeat key carries the Meta login               | `pickAccounts` takes an options object with the login `state` and puts it first in the key; `useConnectFlow` passes it. New case in `connect-api.test.ts` failed on main, passes now; `pnpm type-check` clean; `pnpm test:select --run` 113 files / 1193 tests green                                                                                                                                                                                                                                                    | `pickAccounts` now takes one options object (three values) | the repo's options-object habit for 3+ values | [D8](plans/decisions.md) | this commit | 2026-12-21 · owner's prompt (D3) |
| #3  | 3          | Static gates and the selected tests                        | `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint` exit 0 (24 lint warnings, none from this change; the two in `channel-connect` predate it); `pnpm test:select --run` 113 files / 1193 tests green; visual baseline set (`pnpm test:visual` against the running dev server): 24 passed, 4 failed — sign-in and paused workspace (a sign-in redirect timeout), which fail the same way on `main` and are not touched by this change | 4 visual cases red before and after                        | pre-existing, outside this fix                | [D9](plans/decisions.md) | —           | 2026-12-21 · owner's prompt (D3) |
| #4  | 4          | Acceptance W-AC1, W-AC2, AS-BUILT summary, done            | W-AC1: `connect-model.test.ts` reconnect-with-free-accounts case (failed on `main`, passes); W-AC2: `connect-api.test.ts` pick-key case (failed on `main`, passes); server half: magnozy-be's iteration of the same name (bug 7 R2)                                                                                                                                                                                                                                                                                     | live 375 / 1440 px walk not capturable                     | no fake Meta locally                          | [D9](plans/decisions.md) | this commit | 2026-12-21 · owner's prompt (D3) |

## Revisions to upcoming rows

| #   | Ledger row | Revised row | Decision |
| --- | ---------- | ----------- | -------- |

## Summary

- **Planned, not built** (deferred, user OK): —
- **Built, not planned:** —
- **Not capturable:** a live 375px / 1440px walk of the Connect flow after a re-add — no fake Meta and no Instagram accounts locally ([D9](plans/decisions.md)); the proof is the two colocated tests that fail on `main` and pass now (W-AC1, W-AC2).
- **Follow-ups for the next iteration:** — (the two complexity warnings in `ConnectStages.tsx` and `useConnectFlow.ts`, and the 4 red visual cases on sign-in and the paused workspace, predate this iteration and are not part of bugs 7 and 10).

## Standing deviations

| Item | Design says | Built as | Since iteration | Decision |
| ---- | ----------- | -------- | --------------- | -------- |
