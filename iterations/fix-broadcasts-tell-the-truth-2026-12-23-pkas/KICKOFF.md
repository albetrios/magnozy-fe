# KICKOFF — fix-broadcasts-tell-the-truth-2026-12-23-pkas

## 1. Header

- **Iteration:** fix-broadcasts-tell-the-truth-2026-12-23-pkas · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `a36554612a1c`)
- **Sources:** `intake-files/BRIEF.md`; the Round 5 page (https://claude.ai/artifact/HXKE1GkxHABhcQavYEEa7r), bugs 16–19 and 21–26; magnozy-be's sibling iteration of the same name (`plans/routes-final.md`, route review final 2026-12-23).
- **Date:** 2026-12-23 · **Branch:** `fix/broadcasts-tell-the-truth` (from `main` `85642cd`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration with the skill each row names; fe-test-generation everywhere; fe-lint-guard after every row.

## 2. Locked decisions

1. One push after the freeze; both repositories, the server first — [D1](plans/decisions.md), [D2](plans/decisions.md), [D3](plans/decisions.md).
2. All ten bugs present; bug 20 untouched — [D4](plans/decisions.md).
3. An edit: save, then replace — [D5](plans/decisions.md); a start while editing — [D6](plans/decisions.md), [D7](plans/decisions.md).
4. The total — [D8](plans/decisions.md); the disconnect boxes — [D9](plans/decisions.md); the waiting report — [D10](plans/decisions.md).
5. The report's boxes — [D11](plans/decisions.md), [D12](plans/decisions.md), [D13](plans/decisions.md); the send box — [D14](plans/decisions.md).
6. The stop — [D15](plans/decisions.md).

## 3. Shared pieces

- **Reused:** `useAppMutation`, `isLive`, `useNow`, `ConfirmDialog`, `TONE_CLASSES`, `useCan`, the connect sheet's link, `useLocaleFormat`.
- **Shared pieces changed:** the disconnect texts (row 4) and, so a broadcasts list never shows a cancelled one as scheduled, what a disconnect refreshes.

## 4. Route / island map

n/a — no new route or page. Touched: the `broadcasts` island and Settings › Connected accounts.

## 5. State management map

| Area      | Server state                                                  | Client state                                                          | URL state | Form state |
| --------- | ------------------------------------------------------------- | --------------------------------------------------------------------- | --------- | ---------- |
| Editor    | the broadcast, read again near and after its start            | what the editor opened with, the draft it saves over (refs, existing) | —         | existing   |
| Hero      | on the way, done and cancelled in one answer                  | —                                                                     | —         | —          |
| Stop note | `sending_stop` of the broadcasts on their way (existing read) | —                                                                     | —         | —          |

No API data goes into Zustand.

## 6. Per-screen build notes

- **Editor (rows 1, 2, 9):** texts in the footer and the confirm; no layout change. The started state replaces the footer's hint and hides the send button.
- **List (rows 3, 5, 10):** the card of a waiting broadcast uses the sent one's numbers block; "On hold" replaces the word in the status chip; the note uses the paused note's shape.
- **Report (rows 5–8, 10):** the same six boxes; only their numbers and lines change; the note sits above them.
- **Settings (row 4):** three sentences.

Every new string is an i18n key in all 11 locales, each plural form the locale uses.

## 7. Deviations

- **From the brief, planned:** none.
- **Baseline Standing deviations:** n/a — Baseline none.

## 8. Verification

- The BRIEF acceptance criteria one by one (`plans/acceptance.md` at Close), each with its test, and the same steps repeated in the running website at 1440px and 375px.
- Colocated Vitest per changed unit, each new test failing on the old code; `pnpm test:select --run` per row.
- Static gates per row as the change reaches them; `pnpm health` before the push.
- Close: `AS-BUILT.md`, `plans/test-report.md`, `done`, then `frozen` in the last commit; `pnpm iteration:freeze-check` passes.

## 9. The route — ordered ledger

| #   | Work item                                                          | Kind      | Depends on | Skill/driver                                  | Acceptance     | Assignee | Status |
| --- | ------------------------------------------------------------------ | --------- | ---------- | --------------------------------------------- | -------------- | -------- | ------ |
| 1   | Bug 16 — an edit saves first and replaces in one step              | behaviour | —          | fe-http-forms-errors                          | BRIEF AC1, AC2 | Claude   | open   |
| 2   | Bug 17 — the open editor notices the start and never stops it      | behaviour | 1          | fe-resilient-interactions + fe-i18n-constants | BRIEF AC3, AC4 | Claude   | open   |
| 3   | Bug 18 — people reached by a cancelled broadcast stay counted      | behaviour | 2          | fe-kickoff-iteration                          | BRIEF AC5      | Claude   | open   |
| 4   | Bug 19 — the disconnect boxes name the broadcasts                  | copy      | 1          | fe-i18n-constants                             | BRIEF AC6, AC7 | Claude   | open   |
| 5   | Bug 21 — a waiting broadcast shows its numbers and report          | behaviour | 1          | fe-kickoff-iteration                          | BRIEF AC8      | Claude   | open   |
| 6   | Bug 22 — not confirmed people in the Sent box                      | behaviour | —          | fe-i18n-constants                             | BRIEF AC9      | Claude   | open   |
| 7   | Bug 23 — Tapped, not "Tapped link"                                 | copy      | 6          | fe-i18n-constants                             | BRIEF AC10     | Claude   | open   |
| 8   | Bug 24 — a Skipped line that is always true                        | copy      | 7          | fe-i18n-constants                             | BRIEF AC11     | Claude   | open   |
| 9   | Bug 25 — the send box counts who really gets it                    | behaviour | 8          | fe-i18n-constants                             | BRIEF AC12     | Claude   | open   |
| 10  | Bug 26 — the note of a stopped sending, and On hold                | behaviour | 9          | shadcn + fe-i18n-constants + fe-e2e-testids   | BRIEF AC13     | Claude   | open   |
| 11  | Close — acceptance, gates, before and after in the running website | verify    | 1–10       | fe-kickoff-iteration › Close                  | BRIEF AC1–AC13 | Claude   | open   |
