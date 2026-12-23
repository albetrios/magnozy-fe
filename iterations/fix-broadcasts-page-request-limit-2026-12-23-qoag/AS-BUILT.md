# fix-broadcasts-page-request-limit-2026-12-23-qoag — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-23.

## Rows

| #   | Ledger row                                  | Planned                                    | Actually built                                                                     | Difference | Why | Decision   | Commit                          | Reviewed                                        |
| --- | ------------------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------- | ---------- | --- | ---------- | ------------------------------- | ----------------------------------------------- |
| 1   | Status counts follow a status change        | Read on a change, and every 20 seconds     | As planned: the live check compares each broadcast's status with its last read     | none       | —   | D1, D3–D6  | `327e0ed5`, times in `103bc71d` | 2026-12-23 · Claude, on the owner's standing go |
| 2   | Bug 18 — the cancelled half of the top line | Read when one leaves, and after 10 seconds | As planned: a cached read, asked again when a broadcast of the last answer is gone | none       | —   | D1, D4, D6 | `327e0ed5`, times in `103bc71d` | 2026-12-23 · Claude, on the owner's standing go |
| 3   | Close                                       | The measurement and the gates              | `plans/acceptance.md`, `plans/test-report.md`                                      | none       | —   | D7         | the close commit                | 2026-12-23 · Claude, on the owner's standing go |

## Revisions to upcoming rows

None.

## Summary

- **Planned, not built** (deferred, user OK): none
- **Built, not planned:** none; the refresh times changed in planning after the review (D6)
- **Follow-ups for the next iteration:** none

## Standing deviations

| Item | Design says | Built as                                                | Since iteration | Decision |
| ---- | ----------- | ------------------------------------------------------- | --------------- | -------- |
| none | —           | a brief with no design drop; the build matches BRIEF.md | —               | —        |
