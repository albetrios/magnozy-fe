# fix-lane-four-edge-cases-2026-12-17-mmqy — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-17.

## Rows

| #   | Ledger row                                           | Planned                                                                                                                                            | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Difference | Why | Decision                                             | Commit  | Reviewed                                                                                  |
| --- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --- | ---------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------- |
| 1   | #16 — not-found state in the builder's loading sheet | A 404 shows "This automation was deleted or is not in this team." with only "Back to automations"; a 500 keeps "Try again"; a 404 is never retried | `EditPage.tsx`: `missing = query.isError && isNotFound(query.error)` → `LoadingSheet` draws the shared `EmptyState` (compact, `SECTION_TONES.automations`, `APP_SECTION_ICONS.automations`) titled `load.missing`, its one `EmptyStateAction` (`ArrowLeft`, `builder-missing-back`) labelled `errors:status.backToAutomations` and calling `backToList`; `RetryError` only when failed and not missing. `edit.constants.ts`: key `load.missing`, test ids `builder-missing`, `builder-missing-back`. Copy in all 11 locales. `EDIT.OVERVIEW.md` updated. Tests: `EditPage.missing.test.tsx` (3: 404 state + back to `/organization/acme/automations`; fetched once under the app's own retry rule; 500 keeps Try again) — the edit folder, `src/lib/i18n/i18n.test.ts`, `tests/ci/i18n-build.policy.test.ts` and `EmptyState`: 62 files, 205 tests passed. `validate:i18n`, `validate:i18n-parity`, `validate:testids`, `type-check`, eslint, biome, `sync:check` green | none       | —   | [D12](plans/decisions.md), [D13](plans/decisions.md) | 2714ac6 | 2026-12-17 · Claude under the owner's standing /goal ([D2](plans/decisions.md)) · 2714ac6 |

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
