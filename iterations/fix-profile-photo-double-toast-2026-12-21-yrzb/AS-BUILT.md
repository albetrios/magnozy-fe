# fix-profile-photo-double-toast-2026-12-21-yrzb — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-21.

## Rows

| #   | Ledger row | Planned                                                                                                                                                        | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Difference                                                   | Why                                                                            | Decision                                           | Commit                 | Reviewed                                        |
| --- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------ | -------------------------------------------------- | ---------------------- | ----------------------------------------------- |
| #1  | R1         | Avatar hooks stop showing their own success toast; orphaned keys `avatarUpdated` / `avatarRemoved` removed from `errors.constants.ts` and all 10 `errors.json` | `useUserAvatar.ts`: `successMessage` dropped from both hooks (and the two imports it used); keys removed from `src/lib/i18n/errors.constants.ts` and 11 `src/locales/*/errors.json`. Test run: `useUserAvatar.test.tsx` two new "shows no success toast of its own" tests failed on the old code (2 failed / 6 passed), pass after; `pnpm test:select --run` (escalated to all — a locale file is on the escalation list): 944 files / 7014 tests passed; `validate:i18n` + `validate:i18n-parity` OK; no "Avatar updated." / "Avatar removed." left in `src`, `tests`, `docs`              | 11 locale files, not 10 (Arabic was not counted in the plan) | the plan's count was wrong; the rule (every locale moves together) is the same | [D3](plans/decisions.md), [D4](plans/decisions.md) | 01abe42                | 2026-12-21 · user (prompt approval) · 01abe42   |
| #2  | R2         | Prove the screen shows exactly one toast per action                                                                                                            | `AccountProfilePanel.test.tsx`: two tests — after remove and after upload, `notify.success` is called once, with "Photo removed. Your initial shows instead." / "Photo updated" (15/15 pass). Running app, demo user, after the fix: upload → ["Photo updated"], remove → ["Photo removed. Your initial shows instead."] at 1440px and at 375px (before the fix on main: two each). Type/size errors: existing tests "refuses an SVG…" and "refuses a file over the 2 MB ceiling" pass (error toast, no upload). `pnpm test:select --run` (escalated to all): 944 files / 7016 tests passed | none                                                         | —                                                                              | [D2](plans/decisions.md)                           | this row's commit (R2) | 2026-12-21 · user (prompt approval) · R2 commit |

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
