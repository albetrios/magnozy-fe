# KICKOFF — fix-account-disconnect-readd-2026-12-21-srty

## 1. Header

- **Iteration:** fix-account-disconnect-readd-2026-12-21-srty · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `2d5798172992`)
- **Sources:** `intake-files/BRIEF.md` (the server's brief, copied by `--both`); the contract is magnozy-be's plan of the same iteration ([routes-final](../../../../magnozy-be/iterations/fix-account-disconnect-readd-2026-12-21-srty/plans/routes-final.md)).
- **Date:** 2026-12-21 · **Branch:** `fix/account-disconnect-readd`
- **Evidence notation:** `file:line` in this repository.
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration (fe-test-generation for the colocated tests).

## 2. Locked decisions

1. fix · full · both · Baseline none · brief — [D1](plans/decisions.md).
2. Commit per green row; push once after the freeze — [D2](plans/decisions.md).
3. The owner's prompt is the approval — [D3](plans/decisions.md).
4. Bug 7 is fixed on both sides; this plan is the website half — [D4](plans/decisions.md) (RED).
5. Bug 10 needs no website change — [D5](plans/decisions.md).
6. Free accounts win over `reconnected` — [D7](plans/decisions.md) (AMBER).
7. The pick's repeat key carries the Meta login — [D8](plans/decisions.md) (AMBER).

## 3. Foundation

- **Theme preset:** n/a — no token changes.
- **Shell:** n/a — unchanged.
- **Stores:** none.
- **Icons:** none new.

## 4. Route / island map

n/a — no new route or screen. Touched: `src/shared/channel-connect/connect-model.ts` (`afterGrant`), `connect-api.ts` (`pickAccounts`), `useConnectFlow/useConnectFlow.ts` (passes the login state) and their colocated tests.

## 5. State management map

| Screen                                                              | Server state                          | Client state                  | URL state                                 | Form state                  |
| ------------------------------------------------------------------- | ------------------------------------- | ----------------------------- | ----------------------------------------- | --------------------------- |
| Connect Instagram flow (onboarding + Settings › Connected accounts) | unchanged (callback + pick mutations) | flow stage (local), unchanged | `state` / `code` search params, unchanged | the account pick, unchanged |

## 6. Per-screen build notes

- **Connect flow › after Meta returns** — `afterGrant` checks free accounts first: one free → Connecting with it; several → Choose; none and `reconnected` → the existing done stage "Reconnected · n". No copy, markup, test id or timing change. Skill: fe-kickoff-iteration + fe-test-generation.
- **Connect flow › the pick** — `pickAccounts` takes the login `state` and puts it in the idempotency key (`channel-connect-accounts:<state>:<connection>:<ids>`). Skill: fe-http-forms-errors + fe-test-generation.

## 7. Deviations

- None from the brief. Project rules: none touched (no string, token or icon).
- Baseline Standing deviations touched: n/a — Baseline none.

## 8. Verification

`brief` → the website's acceptance for bug 7:

- **W-AC1** — a login whose answer is `reconnected` but lists one free account adds it (Connecting); several → Choose; none → "Reconnected · n" (`connect-model.test.ts`).
- **W-AC2** — two picks of the same account on the same connection from two different Meta logins send different repeat keys; the same login sends the same key (`connect-api.test.ts`).
  Static gates: `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`; the tests `pnpm test:select --run` picks. Live 375px / 1440px check: not capturable (no fake Meta) — [D9](plans/decisions.md). Close: `AS-BUILT.md` summary with the Standing deviations, `pnpm iteration:status <iteration> done`, `frozen` in the last commit.

## 9. The route — ordered ledger

| #   | Work item                                                                                      | Kind   | Depends on | Skill/driver                              | Acceptance         | Assignee | Status |
| --- | ---------------------------------------------------------------------------------------------- | ------ | ---------- | ----------------------------------------- | ------------------ | -------- | ------ |
| 1   | Bug 7: `afterGrant` shows the free accounts even when the answer is `reconnected` + test       | global | —          | fe-kickoff-iteration · fe-test-generation | W-AC1              | Claude   | done   |
| 2   | Bug 7: the pick's repeat key carries the Meta login (`pickAccounts`, `useConnectFlow`) + tests | global | —          | fe-http-forms-errors · fe-test-generation | W-AC2              | Claude   | open   |
| 3   | Static gates and the selected tests                                                            | gate   | 1, 2       | fe-kickoff-iteration                      | all green          | Claude   | open   |
| 4   | Acceptance against W-AC1/W-AC2, AS-BUILT summary, done                                         | verify | 3          | fe-kickoff-iteration                      | W-AC1, W-AC2 shown | Claude   | open   |
