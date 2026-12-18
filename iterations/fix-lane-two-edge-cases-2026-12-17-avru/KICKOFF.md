# KICKOFF — fix-lane-two-edge-cases-2026-12-17-avru

## 1. Header

- **Iteration:** fix-lane-two-edge-cases-2026-12-17-avru · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `d71d72dfbc84`)
- **Sources:** `intake-files/BRIEF.md`; current specs are the launch intake (`iterations/launch-2026-12-12-ntwn/intake-files/` — `connect-instagram.md`, `workspace-invitation.md`).
- **Date:** 2026-12-17 · **Branch:** `claude/zealous-volta-k363iw`
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration (fe-i18n-constants for the copy, fe-test-generation for the colocated tests).

## 2. Locked decisions

1. fix · full · the session's branch · Baseline none · brief — [D1](plans/decisions.md).
2. Push once after the freeze; merge into `main` only on all green — [D2](plans/decisions.md).
3. The recommended option at every decision — [D3](plans/decisions.md).
4. "No limit" stays for 1+ accounts: no account cap exists — [D4](plans/decisions.md) (RED).
5. First-account copy at 0 accounts — [D5](plans/decisions.md) (RED).
6. The first-time permissions list stays out — [D6](plans/decisions.md) (AMBER).
7. While the list loads: today's copy, no count line — [D7](plans/decisions.md) (RED).
8. New keys in English in every locale, as the namespace stands — [D8](plans/decisions.md) (AMBER).
9. The invite preview uses the app's default retry — [D9](plans/decisions.md) (RED).

## 3. Foundation

- **Theme preset:** n/a — no token changes.
- **Shell:** n/a — unchanged.
- **Stores:** none.
- **Icons:** none new.

## 4. Route / island map

n/a — no new route or screen. Touched: `src/shared/channel-connect/` (IntroStage, keys), `src/pages/organization/$organizationSlug/connect/ConnectPage.tsx` (the count it passes), `src/pages/invite/hooks/useInvitationPreview/`.

## 5. State management map

| Screen               | Server state                                               | Client state | URL state | Form state |
| -------------------- | ---------------------------------------------------------- | ------------ | --------- | ---------- |
| Connect Instagram    | `useChannelAccounts()` (the live count, known once loaded) | none         | unchanged | none       |
| Workspace invitation | `useInvitationPreview` — retry from the app default        | none         | unchanged | none       |

## 6. Per-screen build notes

- **Connect Instagram › Intro stage** — `IntroStageProps.connectedCount` becomes "unknown" when absent (no default of 0). Known 0 → `intro.titleFirst`, `intro.leadFirst`, `intro.boxTitleFirst`, `intro.countNone`; known 1+ → today's keys; unknown → today's title, lead and box title, no count line. `ConnectPage` passes the count only when `useChannelAccounts().isLoading` is false. Keys added to `CONNECT_KEYS` and every `src/locales/*/connect.json`. Skill: fe-i18n-constants.
- **Workspace invitation** — `useInvitationPreview` drops its `retry`; the comment says the app default applies. Skill: fe-kickoff-iteration.

## 7. Deviations

- Build to the brief over the spec: the 0-account title "Connect your first Instagram account" where md:connect-instagram.md:44 keeps the h2 "Add another Instagram account" ([D5](plans/decisions.md)).
- Spec element left out: the first-time permissions list in the box ([D6](plans/decisions.md)).
- Project rules over the source: every string an i18n key; the `connect` namespace in every locale ([D8](plans/decisions.md)).
- Baseline Standing deviations touched: n/a — Baseline none.

## 8. Verification

`brief` → the two [BRIEF.md](intake-files/BRIEF.md) acceptance criteria, each with a colocated Vitest test (IntroStage at 0, 1+ and unknown; ConnectPage passing no count while loading; the invite preview asked once for a 400 and a 404, retried for a 503 — the test's client takes the app's default options). Static gates: `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`, then `pnpm health`. Close: `AS-BUILT.md` summary with the Standing deviations, `pnpm iteration:status <iteration> done`, `frozen` in the last commit before the merge.

## 9. The route — ordered ledger

| #   | Work item                                                                                                                     | Kind   | Depends on | Skill/driver         | Acceptance                                                           | Assignee | Status |
| --- | ----------------------------------------------------------------------------------------------------------------------------- | ------ | ---------- | -------------------- | -------------------------------------------------------------------- | -------- | ------ |
| 1   | #1 First-account copy on the Connect Instagram intro (keys in every locale, IntroStage branch, ConnectPage count once loaded) | copy   | —          | fe-i18n-constants    | IntroStage tests at 0 / 1+ / unknown; ConnectPage test while loading | Claude   | done   |
| 2   | #2 Invite preview uses the app's default retry                                                                                | global | —          | fe-kickoff-iteration | hook test: one call for 400 and 404, retried for 503                 | Claude   | done   |
| 3   | Static gates and `pnpm health`                                                                                                | gate   | 1, 2       | fe-kickoff-iteration | all green                                                            | Claude   | done   |
| 4   | Acceptance against BRIEF.md, AS-BUILT summary, done                                                                           | verify | 3          | fe-kickoff-iteration | both criteria met with their tests                                   | Claude   | done   |
