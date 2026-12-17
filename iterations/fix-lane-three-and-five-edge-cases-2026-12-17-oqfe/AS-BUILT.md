# fix-lane-three-and-five-edge-cases-2026-12-17-oqfe — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-17.

## Rows

| #   | Ledger row                   | Planned                                                           | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Difference | Why | Decision                 | Commit    | Reviewed                                                             |
| --- | ---------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --- | ------------------------ | --------- | -------------------------------------------------------------------- |
| 2   | Lane 3 #48 — pause keep text | Toast and dialog say waiting follow-ups wait until it is on again | `toast.pausedKeep` → "Paused. Follow-ups already on the way wait and go out when it’s on again."; `confirm.pause.keep` (automations) and `pause.keep` (automationBuilder) → "Keep follow-ups already on the way — they wait and go out when it’s on again", in all 11 locales (each still carried the English copy); the doc comments of `StatusConfirm`, `PauseConfirm` and `useGoLive` follow; a test in `useAutomationStatusActions.test.ts` pins the English copy | none       | —   | [D6](plans/decisions.md) | `cd25b42` | self-review + the pinned test (4 passed) and the before-commit guard |

## Standing deviations

Filled at Close.

| Item | Design says | Built as | Since | Decision |
| ---- | ----------- | -------- | ----- | -------- |
