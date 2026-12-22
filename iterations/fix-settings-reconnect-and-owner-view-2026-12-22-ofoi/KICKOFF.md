# KICKOFF — fix-settings-reconnect-and-owner-view-2026-12-22-ofoi

## 1. Header

- **Iteration:** fix-settings-reconnect-and-owner-view-2026-12-22-ofoi · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `ed2ddbe135bd`) · **Process:** full
- **Sources:** `intake-files/BRIEF.md` (bugs 8, 13 and 79 of QA round 2, 19 Dec 2026). Website only ([D2](plans/decisions.md)); the magnozy-be routes read are the connection reconnect, the provider callback, the channel-account DELETE, transfer-ownership and `me/context` — none changes.
- **Date:** 2026-12-22 · **Branch:** `fix/settings-reconnect-and-owner-view`
- **Evidence notation:** `file:line` in this repository. `ORG/` = `src/shared/components/SettingsModal/organization/`; `CA/` = `ORG/connected-accounts/`; `CC/` = `src/shared/channel-connect/`.
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration (fe-test-generation for colocated tests).

### Coverage matrix (Step 1)

| File                    | Read fully? | Kind  | Screens/facts it owns                                                                                                             | In plan at          |
| ----------------------- | ----------- | ----- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `intake-files/BRIEF.md` | yes         | brief | Reconnect from Settings (bug 8); last account on its own page (bug 13); General after a transfer (bug 79); 10 acceptance criteria | §6, §8, §9 rows 1–4 |

Delta (Step 2): n/a — initial; `BRIEF.md` is the whole change list, read against the current code.

### Reconciliation — BRIEF ↔ current code (Step 3)

| #   | Fact                                | BRIEF says                 | Code says (file:line)                                                                                                                   | Winner | Action             |
| --- | ----------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------ |
| 1   | Leaving for Instagram from Settings | the answer comes back here | `startReconnect` leaves without a stash (`CA/connected-accounts-api.ts:300`), so `isOtherBrowserGrant` is true (`CC/connect-return.ts`) | BRIEF  | Row 1              |
| 2   | Finishing a reconnect               | sheet says it works again  | the grant stage handles `reconnected` (`CC/useConnectFlow/useConnectFlow.ts:164`)                                                       | —      | reuse              |
| 3   | Lists after a reconnect             | fresh without a reload     | only the `connecting` stage invalidates (`useConnectFlow.ts:204-206`)                                                                   | BRIEF  | Row 1              |
| 4   | Every Reconnect in Settings         | all of them                | business row, both menus, Allow ads and the account page share `useStartReconnect` (`CA/useConnectedAccounts.ts:139`)                   | —      | one fix covers all |
| 5   | Last account                        | refused everywhere         | only `CA/ConnectedAccountsList.tsx` checks; `CA/ConnectedAccountDetail.tsx` opens the confirm                                           | BRIEF  | Row 2              |
| 6   | After a transfer                    | former owner sees Admin    | `invalidateSessionContext()` drops the query (`ORG/OrganizationGeneralPanel.tsx:385`); the open page is not re-read                     | BRIEF  | Row 3              |
| 7   | Members' owner tag                  | new owner, no reload       | the members query is not refreshed                                                                                                      | BRIEF  | Row 3              |

Rebuild-forcing facts (popup shape, mobile behaviour, step sequence, table↔card): unchanged on every touched screen — no RED question.

## 2. Locked decisions

1. fix · full · website only · Baseline none · brief — [D1](plans/decisions.md), sides [D2](plans/decisions.md).
2. Commit per green row naming the bug; push once after the freeze — [D3](plans/decisions.md).
3. A Settings reconnect returns to the connect sheet's grant stage — [D4](plans/decisions.md); it refreshes what adding an account does — [D5](plans/decisions.md).
4. One last-account rule, refused when the count is unknown — [D6](plans/decisions.md).
5. The session is re-read in place after a transfer — [D7](plans/decisions.md).

## 3. Foundation

- **Theme preset / shell / stores / icons:** n/a — nothing new.

## 4. Route / island map

n/a — no new route or screen. Touched: `CA/connected-accounts-api.ts`, `CC/useConnectFlow/useConnectFlow.ts`, `CC/connect-return.ts` (comments) (bug 8); `CA/connected-accounts-api.ts`, `CA/ConnectedAccountsList.tsx`, `CA/ConnectedAccountDetail.tsx` (bug 13); `ORG/OrganizationGeneralPanel.tsx` (bug 79).

## 5. State management map

| Screen       | Server state                                                         | Client state                       | URL state                     | Form state             |
| ------------ | -------------------------------------------------------------------- | ---------------------------------- | ----------------------------- | ---------------------- |
| Reconnect    | everything invalidated once reconnected                              | the return stash (session storage) | `/connect?stage=grant&from=…` | none                   |
| Account page | reads the businesses query too                                       | confirm open                       | unchanged                     | none                   |
| General      | `me/context` re-read in place; members and organizations invalidated | none                               | unchanged                     | typed name (unchanged) |

## 6. Per-screen build notes

- **Bug 8 (row 1).** `startReconnect` asks for the login address, stashes `{ ...connectReturnOf(slug, <current path + search + hash>), kind: 'reconnect' }`, then leaves — the order `useConnectFlow.start` uses, so a refused start stashes nothing. The `reconnected` branch invalidates all queries.
- **Bug 13 (row 2).** `isLastAccount(businesses)` beside `accountCount`; the list and the page use it. The page: no data → refetch once; still none → `page.loadFailed` error notice; last → `page.lastAccount` info notice; else the confirm.
- **Bug 79 (row 3).** After `transferOwnership`: `hydrateSessionContext()` (on failure, invalidate the session query), invalidate `orgQueryKeys.members(org)` and `myOrganizationsQueryKey`; then close the dialog and show the toast.
- Copy: none new. Timings: none new.

## 7. Deviations

- None from the brief.

## 8. Verification

`brief` → the BRIEF acceptance criteria: each by colocated Vitest tests, and shown in the running app with the same steps as the before capture at 375 px and 1440 px (Instagram's side is a local stand-in; magnozy-be is real). Static gates: `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`; the tests `pnpm test:select --run` picks. Close: `AS-BUILT.md` summary with the Standing deviations, status `done`, `frozen` in the last commit.

## 9. The route — ordered ledger

| #   | Work item                                                                              | Kind       | Depends on | Skill/driver                              | Acceptance                                             | Assignee | Status |
| --- | -------------------------------------------------------------------------------------- | ---------- | ---------- | ----------------------------------------- | ------------------------------------------------------ | -------- | ------ |
| 1   | Bug 8 — a Settings reconnect comes back, finishes and refreshes + tests                | structural | —          | fe-kickoff-iteration · fe-test-generation | BRIEF AC 1–4                                           | Claude   | done   |
| 2   | Bug 13 — the account page keeps the last account + tests                               | structural | —          | fe-kickoff-iteration · fe-test-generation | BRIEF AC 5–7                                           | Claude   | done   |
| 3   | Bug 79 — General and Members follow a transfer at once + tests                         | structural | —          | fe-kickoff-iteration · fe-test-generation | BRIEF AC 8–9                                           | Claude   | done   |
| 4   | Static gates, selected tests, acceptance at 375 px and 1440 px, AS-BUILT summary, done | verify     | 1–3        | fe-kickoff-iteration                      | BRIEF AC 10; all gates green; before/after screenshots | Claude   | done   |
