# KICKOFF — fix-lane-ten-edge-cases-2026-12-21-fdqa

## 1. Header

- **Iteration:** fix-lane-ten-edge-cases-2026-12-21-fdqa · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `16db919982ea`)
- **Sources:** `intake-files/BRIEF.md`; the Round 2 page (https://claude.ai/artifact/BjpmwxrdZz5uVqGpwaqVir), bugs #66–#77; magnozy-be's existing contract (read on `main` `70f8bd0`, no change there — [D3](plans/decisions.md)).
- **Date:** 2026-12-21 · **Branch:** `fix/lane-ten-edge-cases` (from `main` `fbfd9a9`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration — fe-i18n-constants (rows 1, 2, 6, 12), fe-http-forms-errors (row 9), fe-resilient-interactions (rows 9, 11), fe-routing-tenancy (rows 11, 12), fe-e2e-testids and fe-test-generation everywhere; fe-lint-guard after every row.

## 2. Locked decisions

1. Brief from scratch, full process — [D1](plans/decisions.md), [D2](plans/decisions.md).
2. magnozy-fe only; magnozy-be serves every field these fixes need — [D3](plans/decisions.md).
3. Branch `fix/lane-ten-edge-cases`; one PR after the freeze — [D4](plans/decisions.md).
4. Name through the tool (`fdqa`) — [D5](plans/decisions.md).
5. Lane tracker + the cross-lane "Bug status by lane" rows — [D6](plans/decisions.md).
6. #66 a `saved` audience choice that keeps the stored rules; `none` asks for a segment — [D7](plans/decisions.md).
7. #67 copy in Send now / Schedule, every plural form, 11 locales — [D8](plans/decisions.md).
8. #68 `isPaused` on the channel account; notice on the page and in the confirm; pause refreshes the account list — [D9](plans/decisions.md).
9. #69 `expected_updated_at` on every draft save; the existing `api.recordChanged` line on 409 — [D10](plans/decisions.md).
10. #70 poll with `BROADCAST_POLL_MS` while a row is live — [D11](plans/decisions.md).
11. #71 wait days from `waitDaysOf` — [D12](plans/decisions.md).
12. #72 "In the queue" only for `waiting` — [D13](plans/decisions.md).
13. #73 no "To N" before the audience is built — [D14](plans/decisions.md).
14. #74 `cancelSending` text for `waiting_for_chats` — [D15](plans/decisions.md).
15. #75 image + text-after-0 rebuilt as one card — [D16](plans/decisions.md).
16. #76 drop context → `refreshAccessToken()` → navigate → toast — [D17](plans/decisions.md).
17. #77 status before permissions; a refused switch into a suspended team shows the paused page; "Paused" tag — [D18](plans/decisions.md), [D19](plans/decisions.md).
18. Four workers in separate worktrees; tests the change reaches — [D20](plans/decisions.md), [D21](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token changes.
- **Shell:** n/a — unchanged.
- **Stores:** none new.
- **Icons:** none new (existing exports only).
- **Shared pieces changed:** `src/shared/api/channel-accounts-contracts.ts` (`isPaused`, row 2); `useConnectedAccounts.ts` `usePauseAccount` invalidation (row 2); `useMembers.ts` `useLeaveOrganization` and the Settings General panel (row 11); `src/app/guards/route-guards.ts`, `src/app/routes/routeTree.tsx`, `src/shared/errors/frontend-error-codes.ts`, `PausedPage` (row 12); the workspace list contracts / api / `WorkspaceRow` (row 12).

## 4. Route / island map

n/a — no new route, page or dialog. Touched islands: `broadcasts` (layout, list, card, report, editor, confirms), `workspaces` (list row), the organization shell route (error component); shared: Settings › General, `channel-accounts`, the route guards.

## 5. State management map

| Area                | Server state                                                                | Client state                                  | URL state | Form state                               |
| ------------------- | --------------------------------------------------------------------------- | --------------------------------------------- | --------- | ---------------------------------------- |
| Broadcast editor    | `useBroadcast` (read), `useSaveBroadcast` (+ `expected_updated_at`)         | the base `updated_at` (ref in the save hook)  | —         | RHF `EditorValues` (+ `savedConditions`) |
| Broadcasts list     | `useBroadcasts`, totals, `useStatusCounts` (+ `refetchInterval` while live) | `useNow()` clock (existing)                   | existing  | —                                        |
| Paused account      | `useChannelAccounts` (`isPaused`), invalidated by pause / resume            | —                                             | —         | —                                        |
| Leave / delete team | `leaveOrganization` / delete (existing); session context dropped            | `refreshAccessToken()` (the one refresh path) | `/`       | —                                        |
| Paused team         | `/auth/me/context` membership status, the workspace list's `status`         | —                                             | —         | —                                        |

No API data goes into Zustand.

## 6. Per-screen build notes

- **Copy (row 1, #67):** `summary.outside_*` and `confirm.sendOutside_*` in `src/locales/*/broadcasts.json`, every plural form the locale uses; the new text says those people won't get it and names "When their chat opens". Skill: fe-i18n-constants.
- **Paused account (row 2, #68):** `is_paused` → `isPaused` (`?? false`); `BroadcastsLayout` notice under the hero (`TONE_CLASSES`), `SendConfirm` one sentence; key `paused` in broadcasts constants + 11 locales; `usePauseAccount` also invalidates `channelAccountQueryKeys.list(organizationId)`.
- **Recipient report (row 3, #72):** `RecipientList` queue text only for `waiting`.
- **Card (row 4, #73):** pure helper in `broadcast-card-lines.ts` — "To N" hidden for draft, scheduled, and cancelled with `started_at === null`.
- **Cancel confirm (row 5, #74):** `BroadcastConfirms` uses `cancelSending` for `waiting_for_chats` too.
- **Audience (row 6, #66):** `AudienceChoice` gains `saved`; `EditorValues.savedConditions`; `valuesOf` custom → saved, none → segment with nothing picked; `draftOf` saved → `conditions`; a fourth card in `AudienceStep` labelled `card.someAudience`; `selectionOf` counts the saved tree; summary key `editor.summary.toSaved`. Skill: fe-i18n-constants.
- **Wait days (row 7, #71):** `valuesOf` `days = min(7, waitDaysOf(broadcast))` when timing is `open`.
- **Picture + text (row 8, #75):** `valuesOf` merges an image message with `savedPictureUploadId` (no `versions`) followed by a text with wait 0 into one card; `MessageCard` / `EditorPreview` already draw `SavedPicture`.
- **Stale save (row 9, #69):** `updateBroadcast(id, draft, expectedUpdatedAt)` like automations `edit.api.ts`; the 409 `record_changed` → `api.recordChanged` through the existing mapping. Skill: fe-http-forms-errors.
- **Live page (row 10, #70):** pure `isLive(row, now)`; `refetchInterval: BROADCAST_POLL_MS` while any row is live.
- **Leave / delete (row 11, #76):** `await leaveOrganization(); invalidateSessionContext(); await refreshAccessToken();` then close, navigate `/`, toast; on a failed renewal after a successful leave, `window.location.assign('/')`. Skills: fe-routing-tenancy, fe-resilient-interactions.
- **Paused team (row 12, #77):** `requireOrgStatus` before `gatewayFromManifest` in the 10 organization leaves; `ORGANIZATION_PAUSED` error code; the organization shell's error component renders `PausedPage` (`canBill={false}`); the list's `status` → "Paused" pill (`data-slot="pill"`), key `organizationPicker.paused` in 11 `auth.json`; `GUARDS.OVERVIEW.md` and `docs/reference/routing-and-tenancy.md` corrected. Skill: fe-routing-tenancy.

Every new string is an i18n key in all 11 locales (non-English carries English where that namespace is not translated yet; #67's copy is translated in every locale that already translates it).

## 7. Deviations

- **From the brief, planned:** #77 — "Open billing" on the paused page stays behind its permission check: a paused team's Owner holds only `organization:read` / `update` on the server ([D19](plans/decisions.md)).
- **Project rules over the source:** none beyond the usual (i18n keys, semantic tokens, logical classes, testids).
- **Baseline Standing deviations:** n/a — Baseline none.

## 8. Verification

- The BRIEF acceptance criteria one by one (`plans/acceptance.md` at Close), each with its test or gate.
- Colocated Vitest per changed unit, then `vitest related --run <changed sources>` per row.
- Static gates per row as the change reaches them: `pnpm type-check`, ESLint / Prettier / Biome on the changed files, `pnpm validate:i18n`, `validate:i18n-parity`, `validate:testids`, `validate:tokens`, `validate:logical`, `validate:theme-axis`, `validate:structure`; `pnpm health` before the push.
- Review agents as rows land; every critical / major / minor finding fixed.
- Close: `AS-BUILT.md` with the Standing deviations, `plans/test-report.md`, `pnpm iteration:status <iteration> done`, then `frozen` in the last commit; `pnpm iteration:freeze-check` passes.

## 9. The route — ordered ledger

| #   | Work item                                                                         | Kind      | Depends on | Skill/driver                                   | Acceptance                   | Assignee | Status |
| --- | --------------------------------------------------------------------------------- | --------- | ---------- | ---------------------------------------------- | ---------------------------- | -------- | ------ |
| 1   | #67 — Send now / Schedule say who will not get it                                 | copy      | —          | fe-i18n-constants                              | BRIEF AC 2                   | W2       | done   |
| 2   | #68 — a paused account is named on the page and in the confirm                    | behaviour | 1          | fe-i18n-constants + fe-kickoff-iteration       | BRIEF AC 3                   | W2       | done   |
| 3   | #72 — "In the queue" only for waiting recipients                                  | behaviour | 2          | fe-kickoff-iteration                           | BRIEF AC 7                   | W2       | done   |
| 4   | #73 — no "To N people" before the audience is built                               | behaviour | 3          | fe-kickoff-iteration                           | BRIEF AC 8                   | W2       | done   |
| 5   | #74 — the waiting-for-chats cancel confirm                                        | copy      | 4          | fe-kickoff-iteration                           | BRIEF AC 9                   | W2       | done   |
| 6   | #66 — a copy keeps its audience; no audience asks for one                         | behaviour | —          | fe-kickoff-iteration + fe-i18n-constants       | BRIEF AC 1                   | W1       | done   |
| 7   | #71 — editing keeps the wait days                                                 | behaviour | 6          | fe-kickoff-iteration                           | BRIEF AC 6                   | W1       | done   |
| 8   | #75 — picture + text reopens as one card                                          | behaviour | 7          | fe-kickoff-iteration                           | BRIEF AC 10                  | W1       | done   |
| 9   | #69 — a stale save is refused, not overwritten                                    | behaviour | —          | fe-http-forms-errors                           | BRIEF AC 4                   | W3       | done   |
| 10  | #70 — the page stays current while a send is live                                 | behaviour | 9          | fe-kickoff-iteration                           | BRIEF AC 5                   | W3       | done   |
| 11  | #76 — Leave / Delete workspace land on the next team, never 404                   | behaviour | —          | fe-routing-tenancy + fe-resilient-interactions | BRIEF AC 11                  | W4       | open   |
| 12  | #77 — a paused team shows the paused page; the list tags it                       | behaviour | 11         | fe-routing-tenancy + fe-i18n-constants         | BRIEF AC 12                  | W4       | open   |
| 13  | Merge rows into the branch; review agents; fix every critical / major / minor     | verify    | 1–12       | fe-kickoff-iteration + code-review             | no open finding              | Claude   | open   |
| 14  | Acceptance: `plans/acceptance.md`, the test report, the gates, the close (frozen) | gate      | 13         | fe-kickoff-iteration › Close                   | BRIEF AC 1–12; `pnpm health` | Claude   | open   |
