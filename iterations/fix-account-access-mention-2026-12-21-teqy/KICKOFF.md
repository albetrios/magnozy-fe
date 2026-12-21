# KICKOFF — fix-account-access-mention-2026-12-21-teqy

## 1. Header

- **Iteration:** fix-account-access-mention-2026-12-21-teqy · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `7ab8d361350c`) · **Process:** full
- **Sources:** `intake-files/BRIEF.md` (bugs 9, 14 and 49 of QA round 2, 19 Dec 2026). Website only — magnozy-be already answers what every fix needs ([D2](plans/decisions.md)); the contract read is magnozy-be's `GET /app/social/channel-accounts` (shell list), the account and connection DELETE routes (unchanged), `POST /app/automations/{automation_id}/go-live` (its `409 automation_not_ready` item `{ field: 'trigger_type', code: 'feature_not_offered' }`, `automation.service.ts:270-292`) and `APP_UNTESTED_META_TRIGGER_TYPES` (`instagram-sending.constants.ts:83`).
- **Date:** 2026-12-21 · **Branch:** `fix/account-access-mention`
- **Evidence notation:** `file:line` in this repository unless named magnozy-be. `A/` = `src/pages/organization/$organizationSlug/automations/`; `CA/` = `src/shared/components/SettingsModal/organization/connected-accounts/`.
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration (fe-i18n-constants for new keys, fe-test-generation for colocated tests, fe-e2e-testids for new test ids).

### Coverage matrix (Step 1)

| File                    | Read fully? | Kind  | Screens/facts it owns                                                                                                                                   | In plan at          |
| ----------------------- | ----------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `intake-files/BRIEF.md` | yes         | brief | Disconnect refresh (bug 9); Reconnect gate on problems strip, business card, builder card (bug 14); @mention not ready (bug 49); 10 acceptance criteria | §6, §8, §9 rows 1–5 |

Delta (Step 2): n/a — initial; `BRIEF.md` is the whole change list, read against the current code.

### Reconciliation — BRIEF ↔ current code (Step 3)

| #   | Fact                                | BRIEF says                               | Code says (file:line)                                                                                                                                         | Winner | Action       |
| --- | ----------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------ |
| 1   | What a disconnect refreshes         | the shell's account list too             | only `['settings','connected-accounts', org]` (`CA/useConnectedAccounts.ts:90-126`)                                                                           | BRIEF  | Row 1        |
| 2   | Pause refresh                       | unchanged                                | already adds `channelAccountQueryKeys.list` (`CA/useConnectedAccounts.ts:100-107`)                                                                            | —      | keep         |
| 3   | Moving off a gone account           | next usable account                      | `pickCurrentAccount` skips revoked / missing (`useChannelAccounts.ts:20-26`)                                                                                  | —      | no change    |
| 4   | Who sees Reconnect                  | `channel-account:manage` only            | `canFix={access.canWrite}` for every fix (`A/components/AutomationsHome/AutomationsHome.tsx:172`; `ProblemsBanner.tsx:96,165`; builder `ProblemsCard.tsx:98`) | BRIEF  | Row 2        |
| 5   | Permission already read on the page | —                                        | `canConnect = useCan('channel-account:manage')` (`A/AutomationsPage.tsx:51`)                                                                                  | —      | pass it down |
| 6   | @mention in the picker              | "Coming soon", not pickable              | offered like any row (`A/shared/start-catalog.ts:188`, `StartRow.tsx:27-89`)                                                                                  | BRIEF  | Row 3        |
| 7   | `?start=mention` link               | not a way in                             | `startOptionOf` resolves it (`start-catalog.ts:214-216`, `edit.seed.ts:28-31`)                                                                                | BRIEF  | Row 3        |
| 8   | Existing @mention builder           | notice, no "Ready", Go live points at it | `goLiveIssues` has no trigger check (`A/$automationId/edit/edit.validation.ts:172-180`)                                                                       | BRIEF  | Row 4        |
| 9   | Server refusal wording              | the website's own sentence               | `plan_lacks_feature` mapped, `feature_not_offered` shown raw (`useAutomationStatusActions.ts:104-111`)                                                        | BRIEF  | Row 4        |

Rebuild-forcing facts (popup shape, mobile behaviour, step sequence, table↔card): unchanged on every touched screen — no RED question.

## 2. Locked decisions

1. fix · full · website only · `fix/account-access-mention` · Baseline none · brief — [D1](plans/decisions.md), sides [D2](plans/decisions.md).
2. Commit per green row naming the bug; push once after the freeze; the owner's prompt is the approval — [D3](plans/decisions.md).
3. Disconnect refreshes the shell list key, as pause does — [D4](plans/decisions.md).
4. Reconnect needs `channel-account:manage`; otherwise "Ask an Admin to reconnect." — [D5](plans/decisions.md).
5. One website list of untested starts mirroring magnozy-be — [D6](plans/decisions.md).
6. Picker row "Coming soon", not pickable; `?start=` ignores it — [D7](plans/decisions.md).
7. Builder issue `notOffered` before go-live — [D8](plans/decisions.md).
8. `feature_not_offered` on `trigger_type` worded by the website — [D9](plans/decisions.md).
9. New copy translated in every locale — [D10](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token change.
- **Shell:** n/a — unchanged (only re-reads its account list).
- **Stores:** none new.
- **Icons:** none new.

## 4. Route / island map

n/a — no new route or screen. Touched:

- `CA/useConnectedAccounts.ts` (bug 9).
- `A/AutomationsPage.tsx`, `A/components/AutomationsHome/AutomationsHome.tsx`, `A/components/ProblemsBanner/ProblemsBanner.tsx` (+ `problem-look.ts` for the fix kind), `A/$automationId/edit/components/ProblemsCard/ProblemsCard.tsx` and its caller `BuilderSheet.tsx` (bug 14); `src/locales/*/automations.json`, `A/automations.constants.ts`.
- `A/shared/start-catalog.ts`, `A/shared/components/StartPicker/StartRow.tsx` (+ constants), `A/$automationId/edit/edit.validation.ts`, the builder's way-to-start notice, `A/shared/hooks/useAutomationStatusActions/useAutomationStatusActions.ts`, `A/hooks/useRowActions/useRowActions.ts`, `A/$automationId/edit/hooks/useGoLive/useGoLive.ts` (bug 49); `src/locales/*/automations.json`, `src/locales/*/automationBuilder.json`.

## 5. State management map

| Screen                | Server state                                                                    | Client state                              | URL state                      | Form state                         |
| --------------------- | ------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------ | ---------------------------------- |
| Settings › disconnect | invalidates connected-accounts keys **and** `channelAccountQueryKeys.list(org)` | `useChannelAccountStore` pick (unchanged) | `#settings/…` unchanged        | none                               |
| Automations problems  | `automationKeys.problems(…)` unchanged                                          | none                                      | unchanged                      | none                               |
| Start picker          | none                                                                            | none                                      | `?start=` (untested → ignored) | none                               |
| Builder               | unchanged                                                                       | none                                      | unchanged                      | RHF values; `goLiveIssues` derived |

## 6. Per-screen build notes

- **Bug 9 — disconnect (row 1).** `useDisconnectAccount` and `useDisconnectBusiness` add `channelAccountQueryKeys.list(organizationId)` to `invalidateKeys`. Docs comment updated. Skill: fe-kickoff-iteration + fe-test-generation (hook test asserts the key is invalidated for both; pause unchanged).
- **Bug 14 — Reconnect gate (row 2).** `AutomationsPage` passes `canConnect` into `access`; `ProblemsBanner` gets `canReconnect`. For a problem whose `problemFix(kind) === 'reconnect'` (and the business card): button when `canFix && canReconnect`; when `canFix && !canReconnect` (or no write at all but the problem is account-wide — keep today's rule: only when `canFix`), a muted `text-muted-foreground text-[0.8125rem]` note "Ask an Admin to reconnect." (`data-testid` `automations-problem-ask-admin-<id>`). Builder `ProblemsCard` takes `canReconnect` the same way (`BuilderSheet` reads `useCan('channel-account:manage')`). Skill: fe-kickoff-iteration + fe-i18n-constants + fe-e2e-testids + fe-test-generation.
- **Bug 49 — picker (row 3).** `UNTESTED_START_TRIGGERS` + `isStartOffered(option)` in `start-catalog.ts`; `startOptionOf` answers `null` for an untested one. `StartRow`: untested → `aria-disabled="true"`, no `onPick`, muted look, a "Coming soon" pill (`data-slot="pill"`, butter tone like "Most used"), the path line replaced by the reason; `data-unavailable` for tests. Keyboard walking still focuses it (Enter does nothing). Skill: fe-kickoff-iteration + fe-i18n-constants + fe-test-generation.
- **Bug 49 — builder and refusal (row 4).** `goLiveIssues` pushes `{ key: 'notOffered', step: 'trigger' }` first when `values.triggerType` is untested; key `issue.notOffered` "@mention is waiting on Meta's approval and can't go live yet." (with `{{start}}`). `useAutomationStatusActions` maps a problem `{ field: 'trigger_type', code: 'feature_not_offered' }` to `toast.triggerNotOffered` with the start's screen name from `target.triggerType` (rows and the builder pass it), generic text otherwise. Skill: fe-kickoff-iteration + fe-i18n-constants + fe-test-generation.
- Timings: none new (no motion added).

## 7. Deviations

- None from the brief. Project rules applied: every word a key in every locale; semantic tokens only; `data-slot="pill"` on the new pill; RTL by logical classes.
- Baseline Standing deviations touched: n/a — Baseline none.

## 8. Verification

`brief` → the BRIEF acceptance criteria: each by colocated Vitest tests; bugs 9, 14 and 49 also shown in the running app (magnozy-be on :3000, demo data) with the same steps as the before capture, at 375 px and 1440 px. Static gates: `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`; the tests `pnpm test:select --run` picks. Close: `AS-BUILT.md` summary with the Standing deviations, `pnpm iteration:status <iteration> done`, `frozen` in the last commit.

## 9. The route — ordered ledger

| #   | Work item                                                                                                                                         | Kind       | Depends on | Skill/driver                                                                   | Acceptance                                                                                                      | Assignee | Status |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | -------- | ------ |
| 1   | Bug 9 — disconnect (account and business) re-reads the shell account list + tests                                                                 | structural | —          | fe-kickoff-iteration · fe-test-generation                                      | BRIEF AC bug 9 (1–3): list key invalidated on both disconnects; pause unchanged; app moves to the other account | Claude   | done   |
| 2   | Bug 14 — Reconnect only with `channel-account:manage`, "Ask an Admin to reconnect." otherwise (strip, business card, builder card) + keys + tests | copy       | —          | fe-kickoff-iteration · fe-i18n-constants · fe-e2e-testids · fe-test-generation | BRIEF AC bug 14 (4–6)                                                                                           | Claude   | done   |
| 3   | Bug 49 — untested-start list; picker row "Coming soon", not pickable; `?start=` ignores it + keys + tests                                         | structural | —          | fe-kickoff-iteration · fe-i18n-constants · fe-test-generation                  | BRIEF AC bug 49 (7)                                                                                             | Claude   | done   |
| 4   | Bug 49 — builder `notOffered` issue; `feature_not_offered` refusal worded with the start's name + keys + tests                                    | copy       | 3          | fe-kickoff-iteration · fe-i18n-constants · fe-test-generation                  | BRIEF AC bug 49 (8–9)                                                                                           | Claude   | done   |
| 5   | Static gates, selected tests, acceptance at 375 px and 1440 px, AS-BUILT summary, done                                                            | verify     | 1–4        | fe-kickoff-iteration                                                           | BRIEF AC 10; all gates green; before/after screenshots                                                          | Claude   | done   |
