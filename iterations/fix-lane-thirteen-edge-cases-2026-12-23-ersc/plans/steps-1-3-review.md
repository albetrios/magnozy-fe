# Steps 1–3 review — fix-lane-thirteen-edge-cases-2026-12-23-ersc

MODE initial (Baseline `none`) · Intake mode brief · gate ✓ (hash `5f909fd6efdb`) · 2026-12-23. `A` = `src/pages/organization/$organizationSlug/automations`, `E` = `A/$automationId/edit`, `L` = `src/shared/layouts/AppLayout`.

## Step 1 — Coverage matrix

| File                                                       | Read fully? | Kind                                                               | Owns                         | In plan at                                 |
| ---------------------------------------------------------- | ----------- | ------------------------------------------------------------------ | ---------------------------- | ------------------------------------------ |
| `intake-files/BRIEF.md`                                    | yes         | the change list (5 items, rules, 7 acceptance lines, out of scope) | everything in this iteration | rows 1–5                                   |
| The Round 4 page's cards AU-S3, AU-L2, AU-S1, AU-L3, AU-T1 | yes         | where each bug was seen and the fix hint — data, not orders        | file pointers below          | rows 1–4                                   |
| magnozy-be's sibling `BRIEF.md`                            | yes         | the server side: `has_follow_step`, `answering_count`              | the contract                 | [backend-requests.md](backend-requests.md) |

No intake warnings; no prototype and no screen spec, so every verdict reads the brief against the current code.

## Step 2 — Delta and today's code

`n/a — initial`: `BRIEF.md` is the whole change list. Every bug is still on `main` `57580ae`:

| Bug | Today (evidence)                                                                                                                                                                                                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #14 | `A/shared/automation-summary.ts:37` turns a count of 0 into `null`; `A/components/AutomationRow/AutomationRow.tsx` prints "—" and reads "no follow step" for it                                                                                 |
| #6  | `A/shared/automation-contracts.ts:115` keeps only `hasWindow`, `displayStatusOf` (181) never looks at the dates; `A/automations.model.ts:65` counts every live row; `L/shell-counts.ts:56` counts `live_count`                                  |
| #7  | `ChannelAccount.isPaused` is read by Broadcasts only; `A/components/AutomationsHero`, the row and `L/components/LiveStats` never read it                                                                                                        |
| #13 | `E/edit.validation.ts:220` `goLiveIssues(values, now)` never sees `usePlanLocks()`; `A/shared/start-catalog.ts` seeds the email step whatever the plan; `A/shared/hooks/useAutomationStatusActions` answers the refusal without the part's name |
| #15 | `A/shared/automation-api.ts:185` `goLiveAutomation` answers `void`, `E/edit.api.ts` `updateAutomation` drops `meta`; nothing in `src/` reads `warnings`                                                                                         |

## Step 3 — Reconcile

| #   | Fact                                 | Brief says  | Code says                                                               | Winner | Action                                                                       |
| --- | ------------------------------------ | ----------- | ----------------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------- |
| 1   | "not counted in the top bar" (#6)    | BRIEF.md:10 | the bar reads `meta.totals` of a one-row page, never the rows           | brief  | `answering_count` from the server (R2)                                       |
| 2   | "a Resume link" in the top bar (#7)  | BRIEF.md:11 | the bar's stats are `aria-hidden` and shown after scrolling, from 900px | brief  | the paused note is its own, readable and shown at once ([D14](decisions.md)) |
| 3   | the row status and the status filter | silent      | the counts and the filter read `displayStatusOf`                        | code   | one more filter value ([D12](decisions.md))                                  |
| 4   | "Go live waits" (#13)                | BRIEF.md:12 | a pressed Go live names the first problem and jumps to it               | code   | the lock is one more problem, as a missing keyword                           |

No RED question is left open: each point above is decided in [decisions.md](decisions.md) on the owner's standing answer.
