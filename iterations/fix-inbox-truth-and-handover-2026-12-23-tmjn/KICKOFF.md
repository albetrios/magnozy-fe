# KICKOFF — fix-inbox-truth-and-handover-2026-12-23-tmjn

## 1. Header

- **Iteration:** fix-inbox-truth-and-handover-2026-12-23-tmjn · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `f1fc2eb23cfc`)
- **Sources:** `intake-files/BRIEF.md`; magnozy-be's sibling iteration of the same name (`plans/routes-final.md`, route review final 2026-12-23, C1 and C2).
- **Date:** 2026-12-23 · **Branch:** `fix/inbox-truth-and-handover` (from `main` `57580ae`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration with fe-test-generation; fe-lint-guard after every row.

## 2. Locked decisions

1. Brief from scratch, full process, one PR after the freeze; the server merges first — [D1](plans/decisions.md), [D2](plans/decisions.md).
2. Bug 2: `last_message.is_unsent` reads "Message removed", before any other wording; absent means not removed — [D3](plans/decisions.md).
3. Bug 3: the chat is read again right after a file was sent — [D4](plans/decisions.md).

## 3. Shared pieces

- **Reused:** `previewText`, the `message.removed` copy (all 11 locales), `useSendReply`'s own refetch.
- **Shared pieces changed:** none outside the inbox island.

## 4. Route / island map

n/a — no new route or page. Touched: the `inbox` island.

## 5. State management map

| Area      | Server state                                       | Client state | URL state | Form state |
| --------- | -------------------------------------------------- | ------------ | --------- | ---------- |
| List line | the conversation list (+ `last_message.is_unsent`) | —            | —         | —          |
| Sent file | `useMessages`, read again after a file             | —            | —         | —          |

## 6. Per-screen build notes

- **List line (row 1, bug 2):** `previewBody` says `message.removed` when the newest message was taken back; the "You:" and product prefixes stay as for any message. The list already refreshes from the changes poll.
- **Sent file (row 2, bug 3):** the send's answer has no picture link by contract (C2), so a saved file reply reads the message log again; a text reply does not.

No new string, so no locale change.

## 7. Deviations

- **From the brief, planned:** none.
- **Baseline Standing deviations:** n/a — Baseline none.

## 8. Verification

- The BRIEF acceptance criteria the website covers (AC3, AC5), each with a test that fails on the old code, and all ten repeated in the running website against the sibling's server.
- Static gates; `pnpm health` before the push. Close: `AS-BUILT.md`, `plans/test-report.md`, `done`, then `frozen`.

## 9. The route — ordered ledger

| #   | Work item                                     | Kind      | Depends on | Skill/driver                              | Acceptance                   | Assignee | Status |
| --- | --------------------------------------------- | --------- | ---------- | ----------------------------------------- | ---------------------------- | -------- | ------ |
| 1   | Bug 2 — the list says "Message removed"       | behaviour | be R2      | fe-kickoff-iteration + fe-test-generation | BRIEF AC 3, 4                | Claude   | done   |
| 2   | Bug 3 — a sent photo shows at once            | behaviour | 1; be R3   | fe-kickoff-iteration + fe-test-generation | BRIEF AC 5                   | Claude   | done   |
| 3   | Review, acceptance, test report, gates, close | gate      | 1–2        | fe-kickoff-iteration › Close              | BRIEF AC 1–10; `pnpm health` | Claude   | open   |
