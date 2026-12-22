# fix-link-hello-and-local-dates-2026-12-22-bspp — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-22.

## Rows

| #   | Ledger row       | Planned                                                   | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Difference                                              | Why      | Decision                                                                       | Commit            | Reviewed                 |
| --- | ---------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | -------- | ------------------------------------------------------------------------------ | ----------------- | ------------------------ |
| #1  | 1 — Bug 35 hello | `HELLO_TRIGGERS` for the seed, the rail and the save (D4) | `hasHelloStep` in `trigger-catalog.ts` decides the rail step and the saved switch (`toWriteBody`); go live from the builder first saves a draft whose stored hello no step shows (`hasHiddenHello`). Tests: `edit.mapping.test.ts` +2 (every start), `BuilderSheet.test.tsx` +1; `pnpm test:select --run` 154 files / 1356 tests: 1355 green, the one red was the new test's own start (it needs no words), fixed and green. Running app: a new Story reply stores the hello off (was on) | The picker's seed keeps its switch; go live saves first | D12, D13 | [D4](plans/decisions.md), [D12](plans/decisions.md), [D13](plans/decisions.md) | this row's commit | 2026-12-22 · user prompt |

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
