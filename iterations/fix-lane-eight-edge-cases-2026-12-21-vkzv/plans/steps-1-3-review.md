# Steps 1–3 review — fix-lane-eight-edge-cases-2026-12-21-vkzv

Evidence notation: `file:line` on `main` `16e5374`.

## Inventory (from BRIEF.md)

| #       | Bug                                               | Where today                                                                                                                                                              | Row |
| ------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --- |
| #37     | catch-all never goes live                         | `automations/$automationId/edit/edit.mapping.ts` › `toWriteBody` (no `default_reply_mode`)                                                                               | 1   |
| #48     | Change keeps hidden scope / story / keywords      | `…/edit/components/TriggerSection/TriggerSection.tsx:101-105`                                                                                                            | 2   |
| #38     | first Save → "Discard changes?", later saves fail | `…/edit/components/BuilderSheet/BuilderSheet.tsx:87-95`, `EditPage.tsx:74-77`, `shared/hooks/useUnsavedChangesGuard`, `…/hooks/useBuilderSave/useBuilderSave.ts:132-141` | 3   |
| #42     | link-name error not shown                         | `…/hooks/useBuilderSave/useBuilderSave.ts:153-163`                                                                                                                       | 4   |
| #32 #30 | bell click opens nothing                          | `shared/components/NotificationCenter/NotificationCenter.tsx:241-247`; `shared/api/notification-contracts.ts:99-100`                                                     | 5   |
| #34     | theme not read back                               | `shared/store/useThemeStore/useThemeStore.ts`, `…/account/appearance/appearance-api.ts`, `shared/api/user-settings-api.ts`                                               | 6   |

## Delta

n/a — Baseline none.

## Reconcile

The one cross-repository point is the notice link (#30): settled as contract C1 with magnozy-be ([backend-requests.md](backend-requests.md) BR1). No other server change is needed by these rows: `default_reply_mode`, `is_dark_mode_enabled` and the `body.ref_code` field error already exist on the server.
