# fix-lane-nine-edge-cases-2026-12-21-xshh — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-21.

## Rows

| #   | Ledger row | Planned                                                                                               | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Difference | Why | Decision | Commit  | Reviewed                             |
| --- | ---------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | --- | -------- | ------- | ------------------------------------ |
| #1  | F1 · #50   | The Segments menu counts saved segments with the list count; the island's audience-count copy removed | `SegmentMenu` counts All, the current rules and every saved segment's rules through the one `useRuleCounts` (segment _i_ at `counts[i + 2]`; `distinctByQueryKey` asks each distinct rule set once), so a segment's number is the list it opens. Removed the island's copy: `useSegmentCounts`, `COUNT_RETRY_MS`, `countAudienceSegment`, `audienceCountSchema`/`AudienceCount` (broadcasts keep theirs). Tests: new `SegmentMenu.test.tsx` (menu = list count), `useAudienceSegments.test.tsx`, `audience-segments.test.ts` — 4 files, 17 tests green | none       | —   | D13      | cec8ba2 | 2026-12-21 · lead (Claude) · cec8ba2 |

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
