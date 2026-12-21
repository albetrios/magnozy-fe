# fix-lane-eight-edge-cases-2026-12-21-vkzv — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-21.

## Rows

| #   | Ledger row                                                    | Planned                                                                                                            | Actually built                                                                                                                                                                                                                                                                                                                                                                                                      | Difference                                                                                       | Why                                                                      | Decision                                             | Commit    | Reviewed |
| --- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ | ---------------------------------------------------- | --------- | -------- |
| 1   | 1 — #37 the catch-all carries its reply mode and goes live    | `toWriteBody` sends `default_reply_mode`: `once_a_day` for a `default_reply` with none, a loaded mode kept         | `defaultReplyMode` in the form values; `edit.contracts.ts` reads `default_reply_mode`; `edit.mapping.ts` `detailFromWire` keeps a loaded mode and `toWriteBody` sends it — `once_a_day` for a `default_reply` with no mode, `null` for every other start. No new control                                                                                                                                            | none                                                                                             | —                                                                        | [D10](plans/decisions.md)                            | `3cc541e` | —        |
| 2   | 2 — #48 Change clears what the new start cannot use           | On Change: scope → `any` when not allowed, story / post id cleared, keywords cleared when the new start takes none | Pure `components/TriggerSection/change-start.model.ts` (`startBoundValuesFor`, from `railSteps` and `TRIGGER_META.hasKeywords`) applied in the Change `onPick`: the target is kept only when the new start picks it in the same section (posts or story); otherwise scope `any`, post id, story id and the target dates cleared; keywords cleared when it takes none. Name, messages and the hello switch untouched | the target dates (`targetStartsAt` / `targetEndsAt`) are cleared with the target                 | they belong to the target the new start cannot use                       | [D15](plans/decisions.md)                            | `8050294` | —        |
| 3   | 3 — #38 the first Save opens the draft; later saves update it | The navigation to the saved draft passes the guard; once the draft exists every save updates it                    | `BuilderSheet.tsx` flushes the post-save reset (`flushSync`) so the guard judges the navigation on the clean form; `useBuilderSave.ts` remembers the draft its first Save created (`createdRef`) — every later Save is an update (`expected_updated_at`), never a second create with the first key. The shared `useUnsavedChangesGuard` is unchanged                                                                | none                                                                                             | —                                                                        | [D11](plans/decisions.md), [D16](plans/decisions.md) | `445bbf2` | —        |
| 4   | 4 — #42 the server's field errors under their fields          | `report()` maps `errors[].field` through `mapValidationErrors`; the toast only when no field                       | `useBuilderSave` takes `setFieldError` (`form.setError`); `report()` → `showFieldErrors` through `mapValidationErrors` (`body.ref_code` → `refCode`), focusing the first field; `Field.tsx` gains an error line (`role="alert"`, `aria-describedby`); `RefCodeSection` shows it (`builder-ref-code-error`). The toast only when no shown field matched                                                              | only fields the builder shows for the start (`refCode` today, `FIELD_ERROR_STEPS`) take an error | an error on a hidden field would show nothing and block every later Save | [D17](plans/decisions.md)                            | `4e4ad73` | —        |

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
