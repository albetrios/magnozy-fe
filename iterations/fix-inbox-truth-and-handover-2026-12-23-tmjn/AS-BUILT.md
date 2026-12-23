# fix-inbox-truth-and-handover-2026-12-23-tmjn — as built

What was actually built, ledger row by ledger row, against the approved plan in [`KICKOFF.md`](KICKOFF.md). Started 2026-12-23.

## Rows

| #   | Ledger row | Planned                                | Actually built                                                                                                                                                                                                                                                                                                                      | Difference | Why | Decision                 | Commit                                     | Reviewed            |
| --- | ---------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --- | ------------------------ | ------------------------------------------ | ------------------- |
| #1  | 1          | Bug 2: the list says "Message removed" | `previewText` reads `last_message.is_unsent` first and says the chat's own `message.removed`; the contract takes the field as optional                                                                                                                                                                                              | —          | —   | [D3](plans/decisions.md) | `e3b4c08`                                  | 2026-12-23 · Claude |
| #2  | 2          | Bug 3: a sent photo shows at once      | `useInbox` reads the message log again after a saved reply that carried a file; a text reply does not. After the review: a sent file stays visible while the next one waits ([D5](plans/decisions.md)), and the API types know `is_unsent`; a photo that would not load is tried again with a fresh link ([D6](plans/decisions.md)) | —          | —   | [D4](plans/decisions.md) | `e3b4c08`, `8c31c42`, `f32fe85`, `018c3e8` | 2026-12-23 · Claude |
| #3  | 3          | Review, acceptance, test report, gates | See [`plans/acceptance.md`](plans/acceptance.md) and [`plans/test-report.md`](plans/test-report.md)                                                                                                                                                                                                                                 | —          | —   | —                        | —                                          | 2026-12-23 · Claude |

## Revisions to upcoming rows

None.

## Summary

- **Planned, not built** (deferred, user OK): none
- **Built, not planned:** none
- **Follow-ups for the next iteration:** none

## Standing deviations

| Item | Design says | Built as                                                | Since iteration | Decision |
| ---- | ----------- | ------------------------------------------------------- | --------------- | -------- |
| none | —           | a brief with no design drop; the build matches BRIEF.md | —               | —        |
