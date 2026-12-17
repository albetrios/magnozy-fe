# fix-design-ditto-2026-12-17-elbe — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-17.

## Rows

| #   | Ledger row    | Planned                                                                                                     | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Difference                                    | Why                                                | Decision | Commit        | Reviewed |
| --- | ------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- | -------------------------------------------------- | -------- | ------------- | -------- |
| 1   | Shared pieces | `LIST_PAGE_SIZE`, `ui/select`, exported pickers, entrance skipped after a placeholder, `OptimizedImage` fix | `LIST_PAGE_SIZE = 20` replaces the 25 default in `src/shared/api/fetch-list-page.ts` (members, API keys, webhooks now ask for 20); `src/shared/components/ui/select.tsx` from shadcn's GitHub source (CLI host blocked), trigger styled like `ui/input`, menu like `dropdown-menu`; `CalendarPicker`, `DatePicker`, `TimePicker` exported from `Picker/index.ts`; `BottomSheetContent` and `ResponsiveDrawerContent` skip the entrance after a placeholder; `OptimizedImage` offers WebP only for our own .png/.jpg and never after an error. Tests: select, OptimizedImage (+2), BottomSheet (+1), fetch-list-page, Picker, ResponsiveDrawer — 18 files, 163 + 1 passed; tokens, theme-axis, structure, testids, type-check green; lint 0 errors (10 earlier warnings in untouched files) | Select added by hand from the official source | `ui.shadcn.com` is not reachable from this session | D5       | (this commit) | —        |

## Revisions to upcoming rows

| #   | Ledger row | Revised row | Decision |
| --- | ---------- | ----------- | -------- |

## Summary

- **Planned, not built** (deferred, user OK): —
- **Built, not planned:** —
- **Follow-ups for the next iteration:** —

## Standing deviations

| Item | Design says | Built as | Since | Decision |
| ---- | ----------- | -------- | ----- | -------- |
