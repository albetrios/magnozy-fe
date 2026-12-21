# fix-tag-inner-spaces-2026-12-21-givx — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-21.

## Rows

| #   | Ledger row | Planned                                                       | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Difference | Why | Decision                 | Commit      | Reviewed                                                  |
| --- | ---------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --- | ------------------------ | ----------- | --------------------------------------------------------- |
| #1  | 1          | `normalizeTag` squeezes inner whitespace + its colocated test | Comma → space, every whitespace run → one space, trim, lower-case, cut to 50; `audience-tags.test.ts` now expects "vip gold" (was the bug's "vip gold") and adds "Sale, 2026" / two spaces / tab + no-break space → "sale 2026". `pnpm test:select --run`: 98 files, 1098 tests green                                                                                                                                                                                                                                                    | none       | —   | [D5](plans/decisions.md) | this commit | 2026-12-21 · owner (the bug-run prompt is the row review) |
| #2  | 2          | Static gates and the selected tests                           | `validate:tokens`, `validate:theme-axis`, `validate:structure`, `validate:testids`, `type-check`, `lint` — all exit 0 (lint warnings only, in files this fix does not touch); the selected tests: row 1's run (98 files, 1098 tests) on the same tree                                                                                                                                                                                                                                                                                    | none       | —   | —                        | this commit | 2026-12-21 · owner (the bug-run prompt is the row review) |
| #3  | 3          | Acceptance against BRIEF.md at 375px and 1440px               | AC5 by `audience-tags.test.ts` ("Sale, 2026" → "sale 2026"); AC1 in the running app with magnozy-be's fix: one contact tagged "Sale, 2026", another "Sale 2026" → Manage tags lists one "Sale 2026 · 2 people" at 1440px and at 375px (screenshots on the bug tracker). Visual baseline set (`pnpm test:visual`, against :5173): 26 passed, 2 failed — sign-in light and dark, which also fail with `main`'s `audience-tags.ts` (the stored shots show the Google button this machine's environment does not enable), so not this change | none       | —   | —                        | this commit | 2026-12-21 · owner (the bug-run prompt is the row review) |

## Revisions to upcoming rows

| #   | Ledger row | Revised row | Decision |
| --- | ---------- | ----------- | -------- |

## Summary

- **Planned, not built** (deferred, user OK): none
- **Built, not planned:** none
- **Follow-ups for the next iteration:** none from this fix. Noted, out of scope: the sign-in visual baselines include the Google button, so `pnpm test:visual` fails on a machine without Google sign-in configured.

## Standing deviations

| Item | Design says | Built as                                                | Since iteration | Decision |
| ---- | ----------- | ------------------------------------------------------- | --------------- | -------- |
| none | —           | a brief with no design drop; the build matches BRIEF.md | —               | —        |
