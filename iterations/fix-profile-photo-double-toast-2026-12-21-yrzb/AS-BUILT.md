# fix-profile-photo-double-toast-2026-12-21-yrzb — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-21.

## Rows

| #   | Ledger row | Planned                                                                                                                                                        | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Difference                                                   | Why                                                                              | Decision                                           | Commit                 | Reviewed                                           |
| --- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------- | -------------------------------------------------- |
| #1  | R1         | Avatar hooks stop showing their own success toast; orphaned keys `avatarUpdated` / `avatarRemoved` removed from `errors.constants.ts` and all 10 `errors.json` | `useUserAvatar.ts`: `successMessage` dropped from both hooks (and the two imports it used); keys removed from `src/lib/i18n/errors.constants.ts` and 11 `src/locales/*/errors.json`. Test run: `useUserAvatar.test.tsx` two new "shows no success toast of its own" tests failed on the old code (2 failed / 6 passed), pass after; `pnpm test:select --run` (escalated to all — a locale file is on the escalation list): 944 files / 7014 tests passed; `validate:i18n` + `validate:i18n-parity` OK; no "Avatar updated." / "Avatar removed." left in `src`, `tests`, `docs`              | 11 locale files, not 10 (Arabic was not counted in the plan) | the plan's count was wrong; the rule (every locale moves together) is the same   | [D3](plans/decisions.md), [D4](plans/decisions.md) | 01abe42                | 2026-12-21 · user (prompt approval) · 01abe42      |
| #2  | R2         | Prove the screen shows exactly one toast per action                                                                                                            | `AccountProfilePanel.test.tsx`: two tests — after remove and after upload, `notify.success` is called once, with "Photo removed. Your initial shows instead." / "Photo updated" (15/15 pass). Running app, demo user, after the fix: upload → ["Photo updated"], remove → ["Photo removed. Your initial shows instead."] at 1440px and at 375px (before the fix on main: two each). Type/size errors: existing tests "refuses an SVG…" and "refuses a file over the 2 MB ceiling" pass (error toast, no upload). `pnpm test:select --run` (escalated to all): 944 files / 7016 tests passed | none                                                         | —                                                                                | [D2](plans/decisions.md)                           | b3ec182                | 2026-12-21 · user (prompt approval) · b3ec182      |
| #3  | R3         | Close gates                                                                                                                                                    | `pnpm validate:tokens`, `validate:theme-axis`, `validate:structure`, `validate:testids`, `type-check`, `lint`: all pass. Colocated tests: `pnpm test:select --run` 944 files / 7016 tests pass (R2). Visual baseline set (`E2E_BASE_URL=http://localhost:5173 pnpm test:visual`): 26 passed, 2 failed — `sign-in-light` / `sign-in-dark`; the same 2 fail on unchanged `main` against this machine's dev server (it renders a "Continue with Google" button the baselines do not have), so not caused by this change. Every `BRIEF.md` acceptance criterion met (see #1, #2)                | the sign-in visual pair is red locally on main too           | local sign-in configuration differs from the baseline's; sign-in is out of scope | [D5](plans/decisions.md)                           | this row's commit (R3) | 2026-12-21 · user (prompt approval) · close commit |

## Revisions to upcoming rows

| #   | Ledger row | Revised row | Decision |
| --- | ---------- | ----------- | -------- |

## Summary

- **Planned, not built** (deferred, user OK): —
- **Built, not planned:** — (R1 removed the keys from 11 locale files where the plan counted 10; same rule)
- **Follow-ups for the next iteration:** none for this fix. Noted, not acted on: the local `sign-in-light` / `sign-in-dark` visual baselines differ from this machine's dev server on `main` too (D5).

### Acceptance criteria (`BRIEF.md`)

- [x] Removing the profile photo shows exactly one toast — #2 (test + app at 1440/375)
- [x] Uploading or replacing shows exactly one toast, "Photo updated" — #2
- [x] "Avatar removed." / "Avatar updated." appear nowhere — #1 (keys removed, grep empty)
- [x] Wrong type / oversized file still errors with no upload — #2 (existing tests)
- [x] Avatar updates without a reload — #1 (me-context invalidation tests) and #2 (app: preview changed after upload/remove)
- [x] Automated tests cover the single toast — #1, #2

## Standing deviations

| Item | Design says | Built as | Since iteration | Decision |
| ---- | ----------- | -------- | --------------- | -------- |
