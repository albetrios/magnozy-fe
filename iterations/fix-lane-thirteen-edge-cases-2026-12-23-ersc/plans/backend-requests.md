# Backend requests — fix-lane-thirteen-edge-cases-2026-12-23-ersc

The contract is owned by magnozy-be's sibling iteration of the same name (one shared plan under `--both`): [its `plans/routes-final.md`](../../../../magnozy-be/iterations/fix-lane-thirteen-edge-cases-2026-12-23-ersc/plans/routes-final.md). This plan links to it and copies no rule. No route is added, removed or renamed.

| #   | Server item (magnozy-be)                                                                            | What the website does with it                                                     | Website row |
| --- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------- |
| R1  | `GET /app/automations`: each row's `summary.has_follow_step` (the follow step is on)                | tells "0 followers so far" from "no follow step"; optional on the wire            | 1           |
| R2  | `GET /app/automations`: `meta.totals.answering_count` (live automations whose dates hold now)       | the top bar's "N live" and the Automations badge; absent → `live_count`, as today | 2           |
| R3  | `window_state`, `active_starts_at`, `active_ends_at`, the account's `is_paused` — already on `main` | the row, the top line and the top bar                                             | 2           |
| R4  | `GET …/capabilities` (`plan_lacks_feature`) — already on `main`                                     | the builder's go-live check and the recipe tile                                   | 3           |
| R5  | `meta.warnings` of go-live, save and restore — already on `main`, `detail` translated by the server | shown after the success message                                                   | 4           |
