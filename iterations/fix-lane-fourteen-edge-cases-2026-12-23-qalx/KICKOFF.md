# KICKOFF — fix-lane-fourteen-edge-cases-2026-12-23-qalx

## 1. Header

- **Iteration:** fix-lane-fourteen-edge-cases-2026-12-23-qalx · **Process:** full · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `84f8ef719ed8`)
- **Sources:** `intake-files/BRIEF.md`; the Round 4 page (https://claude.ai/artifact/Qc9CLzVE4BFRZ56DNbF5G1); the contract C1–C3 owned by magnozy-be's sibling iteration (same name), its `plans/routes-final.md`
- **Date:** 2026-12-23 · **Code base:** `fix/lane-fourteen-edge-cases` from `main` `57580ae`
- **Planned by** `fe-iteration-planning`, **built by** `fe-kickoff-iteration`

## 2. Locked decisions

- [D1, D2](plans/decisions.md): setup, push after the freeze, no stops, the reached tests only.
- [D3](plans/decisions.md): #1 is already fixed on `main`; proved, not changed.
- [D4](plans/decisions.md): #5 is stopped at the link dialog.
- [D5, D6](plans/decisions.md): the preview copies C1 in full, with a sample name.
- [D7](plans/decisions.md): "First interaction" goes to the server as a day window.
- [D8–D10](plans/decisions.md): no editor warning; Lane 13 untouched; approved.

## 3. Foundation

n/a — no theme, shell, store or icon change.

## 4. Route / island map

No route is added or moved. Touched: `automations/$automationId/edit/` (organization page) and `audience/` (organization page).

## 5. State management map

Unchanged: the builder's form (react-hook-form), the Audience list (TanStack Query, its query built by `contactListQuery`). The list query no longer reads the clock.

## 6. Per-screen build notes

- **Link dialog (#5):** the dialog's `onSubmit` prevents the default and stops the event; Enter and the button behave the same. Skill: `fe-http-forms-errors`.
- **Phone preview (#11):** one pure fill for `{name}` beside the token in `hello-name.ts`; `dmBubbles` fills texts and titles; the post screen takes the mention switch. Skill: `fe-i18n-constants` for the sample name.
- **Audience filter (#8):** `conditionOf` answers the first-seen window; `segmentCondition` reuses it. Labels unchanged.

## 7. Deviations

None: no design source; no Baseline.

## 8. Verification

`brief` → the acceptance criteria in `plans/acceptance.md`; the colocated tests; a live check in the running app at 1440px and 375px; `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`; no visual baseline covers the builder's preview reply, so none changes.

## 9. The route — the ordered ledger

| #   | Work item                                     | Kind       | Depends on            | Skill/driver                             | Acceptance | Assignee | Status |
| --- | --------------------------------------------- | ---------- | --------------------- | ---------------------------------------- | ---------- | -------- | ------ |
| 1   | #5 "Save link" saves only the link            | structural | —                     | fe-http-forms-errors, fe-test-generation | 2, 3       | Claude   | done   |
| 2   | #11 the preview shows the reply as it is sent | copy       | — (contract C1 final) | fe-i18n-constants, fe-test-generation    | 4, 5       | Claude   | done   |
| 3   | #8 "First interaction" by the team's day      | structural | — (contract C3 final) | fe-code-structure, fe-test-generation    | 6          | Claude   | done   |
| 4   | #1 proved; every criterion checked live       | verify     | 1–3                   | the running app                          | 1–6        | Claude   | done   |
