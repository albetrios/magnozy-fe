# KICKOFF — fix-profile-photo-double-toast-2026-12-21-yrzb

## 1. Header

- **Iteration:** fix-profile-photo-double-toast-2026-12-21-yrzb (type `fix`, Process `full`)
- **Mode:** initial (Baseline `none`, from scratch) · Intake mode `brief` (`intake-files/BRIEF.md`, hash 107ec8019d43)
- **Source:** bug 82 (QA round 2, ACCT-7) — removing or uploading the profile photo shows two success toasts
- **Date:** 2026-12-21 · **Evidence notation:** `path:line`
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration, rows through fe-http-forms-errors, fe-i18n-constants, fe-test-generation; verification per fe-kickoff-iteration's Close
- **Side:** website only — magnozy-be is unchanged (the avatar routes answer once with no message text)

### Coverage matrix (Step 1)

| File                    | Read fully? | Kind                          | Screens/facts it owns                                                                     | In plan at |
| ----------------------- | ----------- | ----------------------------- | ----------------------------------------------------------------------------------------- | ---------- |
| `intake-files/BRIEF.md` | yes         | brief (the whole change list) | settings-profile: one success toast per photo action; error paths unchanged; no dead keys | §2, §6, §9 |

Findings: none — the brief names one screen (`settings-profile`), no entities, no routes.

### Delta (Step 2)

n/a — initial (brief from scratch: `BRIEF.md` is the whole change list, read against the current code below).

### Reconciliation — brief ↔ design spec ↔ current code (Step 3)

| #   | Fact                        | Brief / design says                                                               | Current code says                                                                                                                                                                                        | Winner           | Action                    |
| --- | --------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------- |
| 1   | Upload success toast        | one toast "Photo updated" (`BRIEF.md` Rules; launch `settings-profile.md:31`)     | two: hook `successMessage` "Avatar updated." (`src/shared/hooks/useUserAvatar/useUserAvatar.ts:30`) + screen "Photo updated" (`src/shared/components/SettingsModal/account/AccountProfilePanel.tsx:224`) | brief/design     | R1 drops the hook's toast |
| 2   | Remove success toast        | one toast "Photo removed. Your initial shows instead." (`settings-profile.md:31`) | two: hook "Avatar removed." (`useUserAvatar.ts:39`) + screen (`AccountProfilePanel.tsx:286`)                                                                                                             | brief/design     | R1 drops the hook's toast |
| 3   | Error toasts                | unchanged (`BRIEF.md` Rules)                                                      | type/size checks `AccountProfilePanel.tsx:216-222`; mutation errors via `useAppMutation` `onError`                                                                                                       | code (unchanged) | none — R2 re-proves       |
| 4   | Avatar refresh after change | unchanged                                                                         | `invalidateKeys: [meContextQueryKey]` (`useUserAvatar.ts:14,29,38`)                                                                                                                                      | code (unchanged) | keep; existing tests stay |
| 5   | Unused text left behind     | none (`BRIEF.md` Rules)                                                           | keys `avatarUpdated`/`avatarRemoved` used only by the hook (`errors.constants.ts:163-164`, 10 locale files)                                                                                              | brief            | R1 removes them (D4)      |

Rebuild-forcing facts (popup shape, mobile behaviour, conditional sequence, table-vs-card): unchanged — the toast is the existing `notify` surface; nothing structural.

## 2. Locked decisions

1. 2026-12-21 — Plan this iteration, from scratch ([D1](plans/decisions.md)).
2. 2026-12-21 — The screen's design-copy toast stays; the hook's goes ([D2](plans/decisions.md)).
3. 2026-12-21 — Fix lives in the shared hook, its only caller is the Profile panel ([D3](plans/decisions.md)).
4. 2026-12-21 — The two orphaned error keys are removed from the constants and all 10 locales ([D4](plans/decisions.md)).

No RED questions: the design names the copy, and the change has no shape, sequence or layout unknowns.

## 3. Foundation

n/a — no theme preset, shell, store or icon change.

## 4. Route / island map

n/a — no route or island added or moved; the surface is the `#settings/account/profile` hash modal panel (`src/shared/components/SettingsModal/account/AccountProfilePanel.tsx`), unchanged.

## 5. State management map

| Screen                   | Server state                                                                                                                                           | Client state | URL state                               | Form state                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ | --------------------------------------- | -------------------------------------- |
| settings-profile (photo) | `useUploadUserAvatar` / `useRemoveUserAvatar` (TanStack mutation via `useAppMutation`), invalidating me-context — unchanged except no `successMessage` | none         | `#settings/account/profile` (unchanged) | none for the photo (hidden file input) |

## 6. Per-screen build notes

**settings-profile — identity card photo actions.**

- Upload/replace: on success exactly one `notify.success` with `settings` key `photoUpdated` ("Photo updated").
- Remove: on success exactly one `notify.success` with `photoRemoved` ("Photo removed. Your initial shows instead.").
- Failures: one error toast (from `useAppMutation`'s `onError`), previous photo stays — unchanged.
- Type/size rejections: their error toasts and no upload — unchanged.
- Timings: n/a (toast timing untouched — out of scope).
- Skills: R1 fe-http-forms-errors (mutation success feedback) + fe-i18n-constants (key removal) + fe-test-generation; R2 fe-test-generation + verification per fe-kickoff-iteration.

## 7. Deviations

- None from the design: the fix brings the build back to `settings-profile.md:31`.
- Standing deviations of a Baseline: n/a — Baseline `none`.

## 8. Verification

- `BRIEF.md` acceptance criteria, each checked (unit tests + the running app as the demo user).
- The screen at **375px and 1440px**: Profile panel after upload and after remove, one toast each.
- Static gates: `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`.
- Tests chosen by `pnpm test:select --run` (colocated Vitest for the two touched units).
- Close: `AS-BUILT.md` Summary + Standing deviations + Reviewed cells → `pnpm iteration:status <iteration> done` → `frozen` in the last commit before the merge.

## 9. The route — the ordered ledger

| #   | Work item                                                                                                                                                                          | Kind   | Depends on | Skill/driver                                                  | Acceptance                                                                                                                                                                                                                                                                       | Assignee | Status |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------ |
| R1  | Avatar hooks stop showing their own success toast; remove the orphaned keys `frontend.account.avatarUpdated` / `avatarRemoved` from `errors.constants.ts` and all 10 `errors.json` | copy   | —          | fe-http-forms-errors + fe-i18n-constants + fe-test-generation | `useUserAvatar.test.tsx` asserts no `notify.success` from either hook on success (fails before, passes after); existing invalidation/error tests still pass; `validate:i18n` + `validate:i18n-parity` green; `grep` finds no "Avatar updated." / "Avatar removed."               | —        | done   |
| R2  | Prove the screen shows exactly one toast per action                                                                                                                                | verify | R1         | fe-test-generation + fe-kickoff-iteration verification        | `AccountProfilePanel.test.tsx` asserts the one `notify.success` with "Photo updated" / "Photo removed. Your initial shows instead." on success; running app (demo user) at 375px and 1440px shows one toast on upload and on remove; type/size errors still toast with no upload | —        | done   |
| R3  | Close gates                                                                                                                                                                        | gate   | R2         | fe-kickoff-iteration Close                                    | static gates + `pnpm test:select --run` green; every `BRIEF.md` acceptance box ticked in `AS-BUILT.md`                                                                                                                                                                           | —        | done   |
