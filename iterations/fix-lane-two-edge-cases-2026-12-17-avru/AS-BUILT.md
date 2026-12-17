# fix-lane-two-edge-cases-2026-12-17-avru — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-17.

## Rows

| #   | Ledger row                  | Planned                                                                                | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Difference | Why | Decision                                                                                               | Commit                                                                              | Reviewed                                                          |
| --- | --------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| #1  | 1 — #1 first-account copy   | Keys in every locale, IntroStage branch on a known zero, ConnectPage count once loaded | `CONNECT_KEYS.intro.{titleFirst,leadFirst,boxTitleFirst,countNone}` and the four strings in all 11 `src/locales/*/connect.json` (English, D8); `IntroStage` reads the first-account title, lead, box title and "No accounts connected yet" when `connectedCount === 0`, today's copy for 1+, and hides the count line while the count is unknown (prop default of 0 removed, also in `ConnectStages`); `ConnectPage` passes `undefined` while `useChannelAccounts().isLoading`. Tests: `IntroStage.test.tsx` (0 / unknown), `ConnectPage.test.tsx` (0 live, 1 live + 1 revoked, loading) | none       | —   | [D4](plans/decisions.md), [D5](plans/decisions.md), [D7](plans/decisions.md), [D8](plans/decisions.md) | `fix(connect): first-account copy when the workspace has no Instagram account (#1)` | owner's standing go ([D3](plans/decisions.md)); reviewed at Close |
| #2  | 2 — #2 invite preview retry | Drop the hook's own retry; the app default applies                                     | `useInvitationPreview` no longer passes `retry` (its `isHttpError` import is gone); the app's `queryClient` default asks a 4xx once and retries a 5xx or a dropped connection twice. Test: `useInvitationPreview.test.tsx` runs on a client built from the app's default options — 400 and 404 asked once, 503 three times. The file's `beforeEach` returned the mock, which Vitest runs as a teardown; it is a block body now                                                                                                                                                           | none       | —   | [D9](plans/decisions.md)                                                                               | `fix(invite): a broken invite link asks the server once (#2)`                       | owner's standing go ([D3](plans/decisions.md)); reviewed at Close |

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
