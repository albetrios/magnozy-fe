# fix-lane-fifteen-edge-cases-2026-12-23-ayen — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-23.

## Rows

| #   | Ledger row | Planned                                                         | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Difference                                                                                                   | Why                                | Decision | Commit    | Reviewed |
| --- | ---------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------- | -------- | --------- | -------- |
| #1  | 1          | #27: the first connect waits for the one switch                 | A call to `switchToOrganization` for the organization the latest open switch is moving to gets that switch's answer: one POST, one analytics event. `switch.test.ts` (3 new), `useOnboardingWizard.workspace.test.ts` › "goes on to the connect only once…" (failed before: the connect started at once)                                                                                                                                                                                                 | none                                                                                                         | —                                  | D5       | `ff6eea8` | —        |
| #2  | 2          | #30: the chosen workspace name is saved                         | Continue compares the card's name with the name the server has (me/context, else the organization list) and renames when they differ, renamed by hand or not; the new name is in me/context at once and both reads are refreshed. `useOnboardingWizard.workspace.test.ts` (5 cases, all failed before)                                                                                                                                                                                                   | The wizard test of row 1 is in this commit: it shares the file                                               | One file for the created workspace | D6       | `14f4cf0` | —        |
| #3  | 3          | #26: search boxes keep spaces                                   | New shared hook `useSearchDraft`: the box holds what is typed, the URL holds it trimmed, and the URL's own late answer is never written back over the text; a change from elsewhere is adopted. Used by the automations, audience, broadcasts and inbox search boxes. `useSearchDraft.test.ts` (6), `ControlRail.test.tsx` › "keeps the space…" (failed before)                                                                                                                                          | A search equal to the one in force is no longer sent again                                                   | A space alone changes nothing      | D7       | `6ac06d4` | —        |
| #4  | 4          | #25, #32: Stopped shows as Stopped, with why and "Edit message" | `displayStatusOf` reads the automatic stop too, so the pill, filter, counts, hero and the builder's header agree. The row says why in plain words. `withTextRefusals` makes a `text_refused` problem for the strip and the builder's card and drops that automation's delivery problems. The hero counts what answers and says how many are stopped. Tests: `automation-contracts.test.ts`, `automations.model.test.ts`, `AutomationsHero.test.tsx`, `AutomationsHome.test.tsx`, `ProblemsCard.test.tsx` | The first-live celebration and the getting-started step still count a stopped automation as having been live | It has been live                   | D8, D9   | HASH4     | —        |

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
