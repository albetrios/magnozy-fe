# Steps 1–3 review — fix-lane-four-edge-cases-2026-12-17-mmqy

Planning review of record for Steps 1–3 (fe-iteration-planning), taken under the owner's standing
instruction (no stop, every decision taken with the recommended option — [D2](decisions.md)).

Evidence notation: `E` = `src/pages/organization/$organizationSlug/automations/$automationId/edit/`;
`B:` = magnozy-be (read only); `L:` = `src/locales/en/`.

## Step 1 — Coverage matrix

| File                    | Read fully? | Kind                    | Screens/facts it owns                                                                        | In plan at              |
| ----------------------- | ----------- | ----------------------- | -------------------------------------------------------------------------------------------- | ----------------------- |
| `intake-files/BRIEF.md` | yes         | brief (the change list) | builder loading sheet: 404 → not-found state (#16); builder Save: `409 record_changed` (#15) | KICKOFF §6, §9 rows 1–2 |

- Brief from scratch: `BRIEF.md` is the whole snapshot (no `_index.md`, no prototype, no screen
  specs). No intake warnings (the gate printed none).
- Every BRIEF section is owned: What changes 1 → row 1; What changes 2 → row 2; Rules → §6 and
  [D6](decisions.md)–[D15](decisions.md); Acceptance criteria → [`acceptance.md`](acceptance.md)
  (ten lines, each mapped to a test); Out of scope → §7.

## Step 2 — Delta

`n/a — initial` (Baseline none). The brief is the whole change list, read against the current
code below.

## Step 3 — Reconciliation (brief ↔ current code)

| #   | Fact                               | Brief says                                             | Code says (file:line)                                                                                                                                                                                                   | Winner | Action                                                                                     |
| --- | ---------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------ |
| R1  | What a 404 on the automation shows | not-found copy + "Back to automations", no "Try again" | `E/EditPage.tsx:82-90` renders `LoadingSheet failed={query.isError}`; `:137` `RetryError` with "Try again" for every error                                                                                              | brief  | `LoadingSheet` gains a `missing` state for `isNotFound(query.error)` (row 1)               |
| R2  | Whether a 404 is retried           | never retried                                          | `src/core/http/queryClient.ts:94` — `isClientRefusal(error)` → no retry (4xx); the edit query sets no `retry` of its own (`E/EditPage.tsx:56-61`)                                                                       | code ✓ | keep; pin with a test (fetched once)                                                       |
| R3  | 404 helper                         | reuse                                                  | `src/shared/errors/HttpError.ts:79` `isNotFound`; precedent `broadcasts/$broadcastId/edit/EditPage.tsx:65`                                                                                                              | code   | reuse `isNotFound`                                                                         |
| R4  | "Back to automations" copy         | that wording                                           | `L:errors.json:194` `status.backToAutomations` = "Back to automations"                                                                                                                                                  | code   | reuse the key (no second copy)                                                             |
| R5  | Where "back" goes                  | the automations list                                   | `E/EditPage.tsx:67` `backToList` → `automationHrefs.list(base)`                                                                                                                                                         | code   | the button calls `backToList`                                                              |
| R6  | Not-found look                     | (unspecified)                                          | `src/shared/components/EmptyState/EmptyState.tsx` (compact variant, tone + icon); `src/shared/app/app-tones.ts:5` automations → lavender; `src/shared/app/app-section-icons.ts:15` automations → `Zap`                  | code   | `EmptyState` compact in the section's tone and icon ([D12](decisions.md))                  |
| R7  | Who saved last                     | the detail names it (`updated_by_user_id`)             | `B:src/domains/app/sub-domains/automation/automation.serializer.ts:230` sends it; `src/core/http/openapi-types.d.ts` GET type has `updated_by_user_id?: string \| null`; `E/edit.contracts.ts:154-193` does not read it | brief  | add it to `automationDetailWire` (nullable) and `AutomationDetail.updatedByUserId` (row 2) |
| R8  | What a conflict does today         | three branches                                         | `E/hooks/useBuilderSave/useBuilderSave.ts:80` — every `record_changed` → `toast.conflict` ("Someone else changed…", `L:automationBuilder.json:57`)                                                                      | brief  | re-read + three branches (row 2)                                                           |
| R9  | "No HTTP answer"                   | connection dropped or timed out                        | `src/core/http/fetch-client.ts:528` — a dropped or timed-out request (after the client's own retries) throws `HttpError` status 0                                                                                       | code   | status 0 is "no answer" ([D7](decisions.md))                                               |
| R10 | The version this tab holds         | `expected_updated_at` it was sent with                 | `E/hooks/useBuilderSave/useBuilderSave.ts:72` sends `detail.updatedAt`; `E/edit.api.ts:63`                                                                                                                              | code   | the unanswered save is kept with that `updated_at` ([D8](decisions.md))                    |
| R11 | Re-read helper and key             | reuse                                                  | `E/edit.api.ts` `getAutomation`; `automations/shared/automation-api.ts:37` `automationKeys.one`                                                                                                                         | code   | reuse both                                                                                 |
| R12 | Signed-in user's id                | reuse the auth store                                   | `src/shared/store/useAuthStore/useAuthStore.ts` `user.id` (`me/context` public id, `src/shared/auth/service.ts:691`); precedent `src/shared/hooks/useMyMembership/useMyMembership.ts:19`                                | code   | `useAuthStore.getState().user?.id` at the conflict ([D15](decisions.md))                   |
| R13 | Reading `error.reason`             | —                                                      | `src/shared/errors/HttpError.ts` `apiErrorReasonOf` is "the one reader"; `isRecordChanged` (`useBuilderSave.ts:16-20`) parses the body itself                                                                           | code   | `isRecordChanged` reads the reason through `apiErrorReasonOf` (reuse, same PR)             |

## Questions for Step 4

None open. Every point the brief leaves to the implementer is decided AMBER in
[`decisions.md`](decisions.md) (D7–D15); the one product question (#15's behaviour) is the owner's
standing answer, logged RED ([D6](decisions.md)).
