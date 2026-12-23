# Steps 1–3 — what arrived, the delta, the evidence

## Coverage

| File                    | Read fully? | Kind                | Facts it owns                 | In plan at         |
| ----------------------- | ----------- | ------------------- | ----------------------------- | ------------------ |
| `intake-files/BRIEF.md` | yes         | brief, from scratch | ten bugs, the rules, AC1–AC13 | KICKOFF §§ 2, 6, 9 |

Delta: n/a — initial. No prototype arrived, so the brief is reconciled against today's code and the running website (`main` `85642cd`).

## Reconciliation

| #   | Brief says  | Code says (file:line under `src/pages/organization/$organizationSlug/broadcasts/`)                                                     | Verdict |
| --- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 16  | BRIEF.md:7  | `shared/hooks/useBroadcastEditor/useBroadcastEditor.ts:144` cancels before it saves                                                    | present |
| 17  | BRIEF.md:8  | `shared/hooks/useBroadcasts/useBroadcasts.ts:158` reads again only while `sending`; `useBroadcastEditor.ts:145` cancels without asking | present |
| 18  | BRIEF.md:9  | `shared/hooks/useBroadcasts/useBroadcasts.ts:131` leaves `cancelled` out                                                               | present |
| 19  | BRIEF.md:10 | the disconnect texts of `src/locales/en/settings.json` name automations only                                                           | present |
| 21  | BRIEF.md:11 | `shared/broadcast-status.ts:73`, `components/BroadcastCard/BroadcastCard.tsx:329`                                                      | present |
| 22  | BRIEF.md:12 | `$broadcastId/components/FunnelTiles/funnel-tiles.ts:41` has no word for them                                                          | present |
| 23  | BRIEF.md:13 | `funnel-tiles.ts:71`, "Tapped link"                                                                                                    | present |
| 24  | BRIEF.md:14 | `funnel-tiles.ts:54`, one fixed sentence                                                                                               | present |
| 25  | BRIEF.md:15 | `shared/components/BroadcastEditor/SendConfirm.tsx:89`                                                                                 | present |
| 26  | BRIEF.md:16 | `BroadcastsLayout.tsx:180` knows only the pause                                                                                        | present |
