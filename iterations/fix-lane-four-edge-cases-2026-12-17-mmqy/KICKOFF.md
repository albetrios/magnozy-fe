# KICKOFF — fix-lane-four-edge-cases-2026-12-17-mmqy

## 1. Header

- **Iteration:** fix-lane-four-edge-cases-2026-12-17-mmqy · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `ced4c12410cf`) · **Process:** full
- **Sources:** `intake-files/BRIEF.md` (the website side of Lane 4: #16 and #15). The server side is the sibling magnozy-be iteration of the same name; its route review is final (`plans/routes-final.md` there) and changes no route this plan uses.
- **Date:** 2026-12-17 · **Branch:** `claude/confident-lovelace-nirtsw`
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md) (`E` = the builder's edit folder, `B:` = magnozy-be, `L:` = `src/locales/en/`).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration, row by row through fe-http-forms-errors (error states and the save conflict), fe-i18n-constants (copy), fe-e2e-testids (test ids), fe-test-generation (colocated tests) and fe-lint-guard (after each row).

## 2. Locked decisions

1. Push once after the freeze; the coordinator opens the PR and merges on green — [D1](plans/decisions.md).
2. Fix · full process · website only · decisions taken with the recommended option — [D2](plans/decisions.md).
3. Branch `claude/confident-lovelace-nirtsw` — [D3](plans/decisions.md).
4. Baseline none · brief — [D4](plans/decisions.md).
5. Each repository's `BRIEF.md` covers its own side — [D5](plans/decisions.md).
6. #15 behaviour: unanswered save per tab, re-read, three branches, at most one re-save — [D6](plans/decisions.md) (RED, owner).
7. "No answer" is status 0 — [D7](plans/decisions.md) (AMBER).
8. The unanswered save is kept per tab in a module-level map — [D8](plans/decisions.md) (AMBER).
9. Re-read fails → today's conflict toast — [D9](plans/decisions.md) (AMBER).
10. A refused re-save is reported, never re-tried — [D10](plans/decisions.md) (AMBER).
11. The re-save writes back the fresh record's `steps` — [D11](plans/decisions.md) (AMBER).
12. #16 look: `EmptyState` compact in the section's tone and icon, existing "Back to automations" copy — [D12](plans/decisions.md) (AMBER).
13. New copy in every locale (English text, parity by key) — [D13](plans/decisions.md) (AMBER).
14. `updated_by_user_id` is `z.string().nullable()` — [D14](plans/decisions.md) (AMBER).
15. The signed-in id from the auth store at the conflict — [D15](plans/decisions.md) (AMBER).
16. No `iteration:test-report` in magnozy-fe — [D16](plans/decisions.md).
17. E2E, visual baselines and SonarQube not run locally — [D17](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token changes.
- **Shell:** n/a — unchanged.
- **Stores:** none new (the auth store is read, not changed).
- **Icons:** existing exports only (`@/shared/icons/index.ts`): `ArrowLeft`; `Zap` through `APP_SECTION_ICONS.automations`.
- **Shared pieces:** none added or changed — `EmptyState`, `EmptyStateAction`, `isNotFound`, `apiErrorReasonOf`, `SECTION_TONES`, `APP_SECTION_ICONS` are reused as they are.

## 4. Route / island map

No route, island or registration changes. Both rows stay inside the existing island
`src/pages/organization/$organizationSlug/automations/$automationId/edit/` (org-scoped, `automation:read`; kind: URL-driven dialog over the list).

## 5. State management map

| Screen                      | Server state                                                                                                                                    | Client state                                                                                                  | URL state                   | Form state                                                              |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------- | ----------------------------------------------------------------------- |
| Builder loading sheet (#16) | `useAppQuery` `automationKeys.one(id)` → `getAutomation` (unchanged; a 404 is not retried by the app's query rule)                              | none                                                                                                          | `$automationId` (unchanged) | none                                                                    |
| Builder Save (#15)          | `getAutomation` for the re-read; `queryClient.setQueryData(automationKeys.one(id), fresh)` only on this tab's own lost save; `updateAutomation` | the unanswered-save map (module scope, per tab — a write bookkeeping fact, not server data, never in Zustand) | none                        | react-hook-form values (unchanged; the re-save sends the form's values) |

Nothing tempts a rule violation: API data stays in TanStack Query; the map holds only an automation id and the `updated_at` a write was sent with.

## 6. Per-screen build notes

### Row 1 — #16 builder loading sheet: not-found state (fe-http-forms-errors, fe-i18n-constants, fe-e2e-testids, fe-test-generation)

- `EditPage`: `missing = query.isError && isNotFound(query.error)`; passed to `LoadingSheet` as a third state beside `failed` and loading.
- `LoadingSheet`: `missing` → `EmptyState variant="compact"` with `tone={SECTION_TONES.automations}`, `icon` from `APP_SECTION_ICONS.automations`, title `t(KEYS.load.missing)`, `testId` `builder-missing`, action `EmptyStateAction` (`ArrowLeft`, `data-testid` `builder-missing-back`, `onClick={onClose}`) labelled `errors:status.backToAutomations`. No `RetryError`, no skeleton. Any other error → today's `RetryError` ("Couldn't load this automation." + "Try again").
- Copy: new key `load.missing` = "This automation was deleted or is not in this team." in every locale.
- Timings: unchanged (the skeleton's 200 ms delay is the shared `useShowAfter`).
- Tests (`EditPage.missing.test.tsx`): a 404 → the not-found state, no "Try again", the back button navigates to the list, `getAutomation` called once; a 500 → "Couldn't load this automation." with "Try again".

### Row 2 — #15 builder Save: a lost save is not blamed on someone else (fe-http-forms-errors, fe-i18n-constants, fe-test-generation)

- Contract: `automationDetailWire` gains `updated_by_user_id: z.string().nullable()`; `AutomationDetail.updatedByUserId: string | null`; `detailFromWire` maps it. Fixtures in `edit.mapping.test.ts` and `EditPage.saved.test.tsx` gain the field.
- `useBuilderSave`:
  - `isRecordChanged` reads the reason through `apiErrorReasonOf`; new pure `gotNoAnswer(error)` (status 0) and `conflictKindOf({ updatedByUserId, signedInUserId, hadUnansweredSave })` → `'ownLostSave' | 'ownElsewhere' | 'someoneElse'`.
  - A module-level `Map<automationId, updatedAt>` of unanswered saves: set when an update gets no answer (with the `updated_at` it was sent with), deleted on the automation's next successful save.
  - On `409 record_changed` of an update: re-read with `getAutomation`; `ownLostSave` (the signed-in id matches and the map holds the `updated_at` this Save was sent with) → `setQueryData(automationKeys.one(id), fresh)`, one `updateAutomation` with `fresh.updatedAt` and the fresh `steps`, then the normal saved path; `ownElsewhere` → `t(KEYS.toast.conflictOwn)`; `someoneElse` or a failed re-read → `t(KEYS.toast.conflict)` (unchanged).
  - The re-save's own failure goes through the ordinary failure handling, never back into the conflict path (at most one automatic re-save).
- Copy: new key `toast.conflictOwn` = "You saved this automation in another tab or device. Reload to see the latest." in every locale.
- Tests (`useBuilderSave.test.ts`): the three branches, the at-most-once rule, a failed re-read, a 409 with another reason → `notifyError`, the pure helpers; `edit.mapping.test.ts`: `updatedByUserId` mapped.

## 7. Deviations

- **Brief over code:** R1 (a 404 is no longer a "failed" load) and R8 (a conflict is no longer always "someone else") — the brief wins, as planned.
- **Project rules over the source:** copy through i18n keys in every locale (D13); icons from `@/shared/icons/index.ts`; semantic tokens only (the `EmptyState` tone classes); existing "Back to automations" copy reused (R4).
- **Baseline Standing deviations:** none — from scratch.
- **Out of scope (BRIEF.md):** the server-side bugs (sibling magnozy-be iteration), other lanes, #3 / #4 / #18, other screens' not-found and conflict handling.

## 8. Verification

- **Brief acceptance criteria:** [`plans/acceptance.md`](plans/acceptance.md) A1–A10, each proved by a colocated test.
- **Static gates:** `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`, plus `pnpm biome:check`, `pnpm sync:check`, `pnpm validate:i18n`, `pnpm validate:i18n-parity`, `pnpm validate:logical`, `pnpm tsdoc:check`, `pnpm build`.
- **Tests:** each row's colocated tests (`pnpm test:select --run`), then the tests the whole change reaches.
- **Not local:** Playwright E2E, the visual baseline set and SonarQube — CI and the coordinator ([D17](plans/decisions.md)); no 375 / 1440 px side-by-side (a brief has no design source).
- **Close:** the pre-merge review (`fe-pre-merge-review`, read-only parts), `plans/acceptance.md` filled, `AS-BUILT.md` summary with Standing deviations, `pnpm iteration:status <iteration> done`, then `frozen` in the last commit; `pnpm iteration:freeze-check`.

## 9. The route — ordered ledger

| #   | Work item                                                       | Kind   | Depends on | Skill/driver                                                                               | Acceptance                                                                     | Assignee | Status |
| --- | --------------------------------------------------------------- | ------ | ---------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | -------- | ------ |
| 1   | #16 — not-found state in the builder's loading sheet (§6 Row 1) | screen | —          | fe-http-forms-errors, fe-i18n-constants, fe-e2e-testids, fe-test-generation, fe-lint-guard | A1–A4 green; `validate:i18n`, `validate:i18n-parity`, `validate:testids` green | Claude   | open   |
| 2   | #15 — lost-save conflict on the builder's Save (§6 Row 2)       | screen | —          | fe-http-forms-errors, fe-i18n-constants, fe-test-generation, fe-lint-guard                 | A5–A10 green; `type-check` green                                               | Claude   | open   |
| 3   | Gates and the pre-merge review                                  | gate   | 1, 2       | fe-validate, fe-pre-merge-review                                                           | every §8 gate green; every critical / major / minor finding fixed              | Claude   | open   |
| 4   | Close — acceptance, AS-BUILT summary, done, frozen              | verify | 3          | fe-kickoff-iteration › Close                                                               | `plans/acceptance.md` all ✓; Status `frozen`; `iteration:freeze-check` green   | Claude   | open   |
