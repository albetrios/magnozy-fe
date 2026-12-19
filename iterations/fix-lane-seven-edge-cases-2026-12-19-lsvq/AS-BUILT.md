# fix-lane-seven-edge-cases-2026-12-19-lsvq — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-19.

## Rows

| #   | Ledger row                      | Planned                                                                                                                                          | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Difference                              | Why                                                                                                                   | Decision                  | Commit  | Reviewed                                                                                                                                                             |
| --- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 1 — #6 the arrows mirror in RTL | `rtl:-scale-x-100` on the `AutomationRow` `ArrowRight`, the `ThreadHeader` Back `ChevronLeft` and the `StatusLayout` primary-button `ArrowRight` | The three flips, plus the broadcast editor preview's Back `ChevronLeft` (`EditorPreview.tsx`), a fourth arrow with the same miss. New guard `src/shared/icons/directional-icons-rtl.test.ts` reads every app `.tsx` and fails on a left/right glyph (`ArrowLeft/Right`, `Chevron(s)Left/Right`, `PanelLeft/Right*`) whose opening tag has no `rtl:` class (the calendar's arrows exempt: the vendored calendar root turns them). Proven: it fails on main with the four sites. Tests: directional-icons-rtl, icons index, StatusLayout, ThreadHeader, AutomationRow, BroadcastEditor, NotFoundPage, RouteErrorBoundary — 13 files, 89 passed | A fourth arrow and a guard, not planned | The page listed three; the scan found the same miss in the broadcast preview, and a guard keeps a fifth from shipping | [D12](plans/decisions.md) | ROW1SHA | 2026-12-19 · Claude under the owner's standing answer · ROW1SHA — self-review (REVIEW.md) + the 13 test files; type-check, eslint, biome, prettier, validate:logical |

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
