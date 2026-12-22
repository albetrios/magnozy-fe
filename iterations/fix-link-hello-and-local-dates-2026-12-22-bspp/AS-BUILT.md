# fix-link-hello-and-local-dates-2026-12-22-bspp — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-22.

## Rows

| #   | Ledger row             | Planned                                                                | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Difference                                              | Why                                                                     | Decision                                                                       | Commit            | Reviewed                 |
| --- | ---------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------- | ------------------------ |
| #1  | 1 — Bug 35 hello       | `HELLO_TRIGGERS` for the seed, the rail and the save (D4)              | `hasHelloStep` in `trigger-catalog.ts` decides the rail step and the saved switch (`toWriteBody`); go live from the builder first saves a draft whose stored hello no step shows (`hasHiddenHello`). Tests: `edit.mapping.test.ts` +2 (every start), `BuilderSheet.test.tsx` +1; `pnpm test:select --run` 154 files / 1356 tests: 1355 green, the one red was the new test's own start (it needs no words), fixed and green. Running app: a new Story reply stores the hello off (was on)                                                                              | The picker's seed keeps its switch; go live saves first | D12, D13                                                                | [D4](plans/decisions.md), [D12](plans/decisions.md), [D13](plans/decisions.md) | this row's commit | 2026-12-22 · user prompt |
| #2  | 2 — Bug 40 link and QR | The saved link, Copy and a QR code; "save to get" before that (D6, D7) | As planned: `link_url` → `AutomationDetail.linkUrl`; `RefCodeSection` shows it for the saved name only. Keys `refCode.saveFirst`, `copy`, `copied`, `qrAria` in 11 locales; test ids `builder-ref-link`, `-copy`, `-qr`. Tests: `RefCodeSection.test.tsx` +5, `edit.mapping.test.ts` +1; `pnpm test:select --run` (whole suite, a locale changed) 959 files / 7437 tests: one red, the theme-axis gate on the two new cards, fixed and green. Running app at 375 px and 1440 px: Copy gives exactly the server's link, and the QR code decodes to it in light and dark | The QR code is dark on light in dark mode too           | A light-on-dark code failed a scanner that reads only the standard form | [D6](plans/decisions.md), [D7](plans/decisions.md), [D14](plans/decisions.md)  | this row's commit | 2026-12-22 · user prompt |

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
