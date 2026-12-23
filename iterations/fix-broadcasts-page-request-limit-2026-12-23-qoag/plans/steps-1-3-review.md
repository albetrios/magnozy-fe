# Steps 1–3 — coverage, delta, reconciliation

| File       | Read fully? | Kind  | Facts it owns                         | In plan at   |
| ---------- | ----------- | ----- | ------------------------------------- | ------------ |
| `BRIEF.md` | yes         | brief | The two changes, four acceptance rows | KICKOFF 5, 9 |

Delta: n/a — initial.

| #   | Fact                                     | Brief says              | Code says (`useBroadcasts.ts` at `168c5d62`)                                      | Action              |
| --- | ---------------------------------------- | ----------------------- | --------------------------------------------------------------------------------- | ------------------- |
| 1   | Six counts are read every 5 seconds      | read on a status change | `useStatusCounts`: `refetchInterval: live ? BROADCAST_POLL_MS : false`, six reads | row 1               |
| 2   | The top line reads the cancelled ones    | read when one leaves    | `useBroadcastTotals`: two reads in every `queryFn`                                | row 2               |
| 3   | The live check knows every status change | it triggers the counts  | `useBroadcastsLive` reads id and status of all on their way                       | reused, no new read |
| 4   | A finished broadcast refreshes all reads | stays                   | `useRefreshWhenLiveSettles` invalidates the family                                | kept                |

No screen changes, so the four rebuild-forcing facts do not apply.
