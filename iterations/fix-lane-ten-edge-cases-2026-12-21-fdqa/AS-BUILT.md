# fix-lane-ten-edge-cases-2026-12-21-fdqa — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-21.

## Rows

| #   | Ledger row                      | Planned                                                                                                                              | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                | Difference                                                                                                                 | Why                                           | Decision                  | Commit  | Reviewed |
| --- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------- | ------- | -------- |
| #1  | 9 — #69 a stale save is refused | `expected_updated_at` on every draft update; base from the opened draft, then each save's answer; 409 → existing `api.recordChanged` | `updateBroadcast(id, draft, expectedUpdatedAt)` like `updateAutomation`; the save hook keeps `{ id, updatedAt }`, replaced only by a successful create or update (a 409 leaves it). Tests: broadcasts-api.test.ts, useBroadcastEditor.test.tsx (4 new, each fails on the old code); vitest related 9 files / 75 tests, type-check, eslint, prettier green                                                                                     | Keeps `apiClient.patch` like the rest of broadcasts-api.ts                                                                 | Consistency within the file                   | [D10](plans/decisions.md) | c32c6d6 | —        |
| #2  | 10 — #70 the page stays current | `isLive(row, now)`; list, totals, counts poll at `BROADCAST_POLL_MS` while a row is live                                             | `isLive` exported from `useBroadcasts`; the totals read moved into `useHeroRead`, `useHeroLive` checks it against `useNow()`; the list, `useBroadcastTotals` and `useStatusCounts` poll while live. `BROADCASTS.OVERVIEW.md` polling line updated. Tests: `isLive` table (+59/+60/+61 s, past, null), live → re-reads then stops, none live → no re-read; vitest related 9 files / 78 tests, type-check, eslint, prettier, markdownlint green | "Any loaded row" = the hero's rows (every broadcast on its way) plus the list's own rows, so a filtered list refreshes too | The counts' one-row pages can't tell liveness | [D11](plans/decisions.md) | edf94ae | —        |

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
