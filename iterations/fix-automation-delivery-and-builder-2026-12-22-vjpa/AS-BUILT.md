# fix-automation-delivery-and-builder-2026-12-22-vjpa — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-22.

## Rows

| #   | Ledger row | Planned                                     | Actually built                                                                                                                        | Difference                                                                                                                                                                                                           | Why                                                                                         | Decision      | Commit               | Reviewed                                              |
| --- | ---------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------- | -------------------- | ----------------------------------------------------- |
| 1   | 1          | #17: only the target its scope uses is sent | `targetOf` in `edit.mapping.ts`; `toWriteBody` takes the stored values, so a linked next post is sent back unchanged                  | Dates also go out only for a date range                                                                                                                                                                              | The same leak: they went out with every scope                                               | D6            | `5d52ac4`            | diff read by the main agent; full review at the Close |
| 2   | 2          | #20: a pasted ID is cleaned and checked     | `MediaIdField` for the post and the story box; trims, says what to paste, blocks Save and Go live, focuses the box                    | The picker and the preview read a wrong ID as not picked                                                                                                                                                             | They showed it as a picked post                                                             | D7, D8        | `ac8ca86`            | diff read by the main agent; full review at the Close |
| 3   | 3          | #37: no hidden comment option stays on      | `hasPublicReplyStep`, `hasHideCommentSwitch`; `shownSwitches` at save; `hasHiddenOption` saves an old draft before it goes live       | Live comments and @mentions no longer show the public reply section                                                                                                                                                  | magnozy-be refuses that option there: the same dead end                                     | D9, D16       | `4f21e73`            | diff read by the main agent; full review at the Close |
| 4   | 4          | #16: the starter message needs its link     | `starter-message.ts`; the builder names the message and opens its link box; the list's Go live and Resume refuse with the same reason | A second message for a comment start with the hello off; Resume is checked too; onboarding offers "Add your link" for the goals that promise one; turning the hello on fills in the starter hello when there is none | No link fits there; a paused automation and onboarding's first automation have the same gap | D10, D11, D17 | `d04d102`, `93cded5` | diff read by the main agent; full review at the Close |
| 5   | 5          | #18: commas separate trigger words          | `splitWords` on `ChipInput`, `addWords`; Enter, leaving the box, paste and AI suggestions                                             | Pasted lines are parted as well; a word that is too long or over the limit stays in the box with a message                                                                                                           | A one-line box joins pasted lines into one word                                             | D12           | `031134b`            | diff read by the main agent; full review at the Close |
| 6   | 6          | #19: the help line is true                  | One help line per match mode                                                                                                          | Three lines instead of one; none while any message is answered                                                                                                                                                       | Only one of the modes forgives a spelling                                                   | D14, D18      | `e480328`            | diff read by the main agent; full review at the Close |

## Revisions to upcoming rows

| #   | Ledger row | Revised row | Decision |
| --- | ---------- | ----------- | -------- |

## Summary

—

## Standing deviations

| Item | Design says | Built as | Since iteration | Decision |
| ---- | ----------- | -------- | --------------- | -------- |
