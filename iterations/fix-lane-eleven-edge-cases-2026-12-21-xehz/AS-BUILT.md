# fix-lane-eleven-edge-cases-2026-12-21-xehz — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-21.

## Rows

| #   | Ledger row                                        | Planned                                                                                                      | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Difference | Why | Decision                 | Commit                | Reviewed                          |
| --- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --- | ------------------------ | --------------------- | --------------------------------- |
| 1   | 1 — #23 the DMs box's start day is a calendar day | `addCivilMonths(resets_on, -1)` → `localDateOf` → `formatDate(…, { civilDay: true })`; `periodStart` removed | As planned: `BillingBits.tsx` `periodStartDay` (a local-midnight `Date` of the civil date a month before `resets_on`, the 31st held by `addCivilMonths`) formatted `{ day: 'numeric', month: 'short' }` with `{ civilDay: true }`; the instant-based `periodStart` is gone. Tests: `BillingBits.test.tsx` — "since 1 Dec" for `2027-01-01` in New York, Los Angeles, São Paulo, London and Kolkata (display zone), on a Los Angeles device with the zone on Device (`process.env.TZ`), and `2027-03-31` → "since 28 Feb"; the three Americas cases, the device case and the month-end case failed before the fix. Runs: `vitest run BillingBits.test.tsx` 17/17; `vitest related --run --project unit BillingBits.tsx` 10 files, 175/175; `type-check`, ESLint, Biome, Prettier, `validate:tokens`, `validate:theme-axis`, `validate:logical` green | none       | —   | [D8](plans/decisions.md) | see `git log` (row 1) | — (the lead reviews at Close, D3) |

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
