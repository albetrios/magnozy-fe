# KICKOFF — fix-broadcasts-page-request-limit-2026-12-23-qoag

## 1. Header

- **Iteration:** fix-broadcasts-page-request-limit-2026-12-23-qoag · **Mode:** initial · **Baseline:** none · **Intake mode:** brief
- **Sources:** `intake-files/BRIEF.md`; the measurement on `main` `168c5d62`.
- **Date:** 2026-12-23 · **Branch:** `fix/broadcasts-page-request-limit` (from `main` `168c5d62`)
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration; fe-test-generation and fe-lint-guard per row.

## 2. Locked decisions

1. The page's whole rate goes under the limit, not only the read bug 18 added — [D1](plans/decisions.md).
2. The server's limit and the 5-second poll of the numbers stay — [D2](plans/decisions.md), [D3](plans/decisions.md).
3. A slower read is the safety net: counts every 20 s, cancelled ones every 10 s — [D4](plans/decisions.md), [D6](plans/decisions.md).

## 3. Foundation

n/a — no theme, shell, store or icon.

## 4. Route / island map

n/a — no new route or page. Touched: the `broadcasts` island's `useBroadcasts` hook.

## 5. State management map

| Area          | Server state                                                                                               | Client state | URL state | Form state |
| ------------- | ---------------------------------------------------------------------------------------------------------- | ------------ | --------- | ---------- |
| Status counts | six existing queries, refreshed by the live check's status changes and every 20 seconds                    | —            | —         | —          |
| Top line      | one answer, as today; its cancelled half is a cached query, read again when one leaves or after 10 seconds | —            | —         | —          |

## 6. Per-screen build notes

No text, layout or string changes. The live check polls every 5000 ms; the counts' net is 20000 ms, the cancelled ones' age at most 10000 ms.

## 7. Deviations

None. Baseline Standing deviations: n/a — Baseline none.

## 8. Verification

- BRIEF acceptance criteria 1–5, each with a test in `useBroadcasts.test.tsx`. AC1's fails on the old code (120 reads); AC2–AC5 already hold there, so theirs guard them.
- The same 80-second measurement in the running website: no refused request.
- `pnpm health` before the push; Close: `AS-BUILT.md`, `plans/test-report.md`, `done`, `frozen`.

## 9. The route — ordered ledger

| #   | Work item                                                           | Kind      | Depends on | Skill/driver                 | Acceptance          | Assignee | Status |
| --- | ------------------------------------------------------------------- | --------- | ---------- | ---------------------------- | ------------------- | -------- | ------ |
| 1   | Status counts follow a status change (seen with bugs 17, 21, 26)    | behaviour | —          | fe-kickoff-iteration         | BRIEF AC1, AC2, AC5 | Claude   | done   |
| 2   | Bug 18 — the cancelled half of the top line is read when one leaves | behaviour | 1          | fe-kickoff-iteration         | BRIEF AC1, AC3, AC4 | Claude   | done   |
| 3   | Close — the 80-second measurement, gates                            | verify    | 1–2        | fe-kickoff-iteration › Close | BRIEF AC1–AC5       | Claude   | open   |
