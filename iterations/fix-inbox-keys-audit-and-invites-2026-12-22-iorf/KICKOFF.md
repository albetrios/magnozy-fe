# KICKOFF — fix-inbox-keys-audit-and-invites-2026-12-22-iorf

## 1. Header

- **Iteration:** fix-inbox-keys-audit-and-invites-2026-12-22-iorf · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `2f519624dfe9`)
- **Sources:** `intake-files/BRIEF.md`; the Round 3 page (https://claude.ai/artifact/LMdKDznpbMUZNWhQjJL7fq), bugs 11, 12, 13, 14, 34, 35; magnozy-be's sibling iteration of the same name (`plans/routes-final.md`, route review final 2026-12-22).
- **Date:** 2026-12-22 · **Branch:** `fix/inbox-keys-audit-and-invites` (from `main` `5cf099f`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration — fe-i18n-constants (rows 1, 3, 4, 5), fe-resilient-interactions (row 4), fe-http-forms-errors (row 5), fe-routing-tenancy (row 6), fe-e2e-testids and fe-test-generation everywhere; fe-lint-guard after every row.

## 2. Locked decisions

1. Brief from scratch, full process, one PR after the freeze — [D1](plans/decisions.md), [D2](plans/decisions.md).
2. Both repositories; the server merges first — [D3](plans/decisions.md).
3. Bug 11: follow only at the bottom, on open and on your own message; else a button with the count — [D4](plans/decisions.md), [D5](plans/decisions.md).
4. Bug 13: no Retry without `contact:update`; "Not sent" stays — [D6](plans/decisions.md).
5. Bug 14: a tap opens the hover preview's content in the shared responsive dialog — [D7](plans/decisions.md).
6. Bug 12: one line of sends per chat, in memory, for text, files and retries — [D8](plans/decisions.md), [D9](plans/decisions.md), [D10](plans/decisions.md).
7. Bug 34: "Turned off" tag, "Turn on" in place of "Rotate"; no turn-off button — [D11](plans/decisions.md).
8. Bug 35: every fresh "who am I?" read of the active organization updates the rights; a visible tab reads it each minute — [D12](plans/decisions.md), [D13](plans/decisions.md).

## 3. Shared pieces

- **Reused:** `useCan`, `ResponsiveDialog`, `useStepUpGuard`, `Badge`, `useAppMutation`, `refused-replies.ts`, `startOrganizationAccessFollow`, `removeOrganizationQueries`.
- **Shared pieces changed:** `src/shared/api/organization-api.ts` + `organization-contracts.ts` (`isTurnedOff`, row 5); `src/shared/hooks/useApiKeys` (turn on, row 5); `src/shared/tenancy/organization-access.ts` (row 6).

## 4. Route / island map

n/a — no new route or page. Touched: the `inbox` island (rows 1–4), Settings › API keys (row 5), the tenancy runtime (row 6).

## 5. State management map

| Area            | Server state                                  | Client state                                                   | URL state | Form state          |
| --------------- | --------------------------------------------- | -------------------------------------------------------------- | --------- | ------------------- |
| Chat place      | `useMessages` (existing)                      | at-the-bottom ref, count of unseen new messages (component)    | —         | —                   |
| Waiting replies | `useMessages`; the answers are merged into it | the chat's line of sends (module, in memory, per conversation) | —         | composer (existing) |
| API keys        | `useApiKeys` (+ `isTurnedOff`)                | —                                                              | —         | —                   |
| My rights       | `me/context` query (existing key)             | `useOrganizationStore.permissions` (existing, derived)         | —         | —                   |

No API data goes into Zustand beyond the derived permission set that is already there.

## 6. Per-screen build notes

- **Place (row 1, bug 11):** `MessageLog` keeps `atBottom` from the scroll position (small tolerance); opening, own messages and at-the-bottom follow; content that grows while at the bottom (a picture loading) stays pinned; otherwise new customer-side messages are counted and `inbox.thread.newMessages` (plural) shows in a button above the composer. Older pages, a refetch and an answer replacing its own bubble are not "new". Skills: fe-i18n-constants, fe-e2e-testids.
- **Retry (row 2, bug 13):** `onRetry` optional in `MessageBubble` / `Status`, passed only when `canWrite`.
- **Preview (row 3, bug 14):** the touch branch of `MessageMedia` opens the preview (media + whole caption); the caption under a shared post opens it too, also when the picture link has expired.
- **Send line (row 4, bug 12):** per-conversation line used by `useSendReply`, `useSendAttachment` and `useRetryReply`; bubbles in typed order at once and kept through refetches; answers placed by `sent_at`; refused texts all return to the composer in order; the page warns before a close while a reply waits. Skill: fe-resilient-interactions.
- **API keys (row 5, bug 34):** `status` read, tag, Turn on (`PATCH {status: ACTIVE}` with step-up), reason `api_key_revoked` → its line and a fresh list. Skill: fe-http-forms-errors.
- **Rights (row 6, bug 35):** follow successful `me/context` reads of the active organization while no switch is running; changed rights → store, dropped organization queries, guards again; a visible tab re-reads each minute and on return. Skill: fe-routing-tenancy.

Every new string is an i18n key in all 11 locales, each plural form the locale uses.

## 7. Deviations

- **From the brief, planned:** none.
- **Project rules over the source:** none beyond the usual (i18n keys, semantic tokens, logical classes, testids).
- **Baseline Standing deviations:** n/a — Baseline none.

## 8. Verification

- The BRIEF acceptance criteria one by one (`plans/acceptance.md` at Close), each with its test, and the same steps repeated in the running website (before pictures were taken on `main`).
- Colocated Vitest per changed unit (each new test fails on the old code), then `vitest related --run <changed sources>` per row.
- Static gates per row as the change reaches them; `pnpm health` before the push.
- Review agents as rows land; every critical / major / minor finding fixed.
- Close: `AS-BUILT.md`, `plans/test-report.md`, `done`, then `frozen` in the last commit; `pnpm iteration:freeze-check` passes.

## 9. The route — ordered ledger

| #   | Work item                                         | Kind      | Depends on | Skill/driver                             | Acceptance                  | Assignee | Status |
| --- | ------------------------------------------------- | --------- | ---------- | ---------------------------------------- | --------------------------- | -------- | ------ |
| 1   | Bug 11 — the chat keeps your place                | behaviour | —          | fe-kickoff-iteration + fe-i18n-constants | BRIEF AC 1, 2               | Claude   | done   |
| 2   | Bug 13 — no Retry for a Viewer                    | behaviour | 1          | fe-kickoff-iteration                     | BRIEF AC 3                  | Claude   | done   |
| 3   | Bug 14 — the whole caption on a phone             | behaviour | 2          | fe-kickoff-iteration + fe-i18n-constants | BRIEF AC 4                  | Claude   | done   |
| 4   | Bug 12 — replies go one after the other           | behaviour | 3; be R1   | fe-resilient-interactions                | BRIEF AC 5                  | Claude   | done   |
| 5   | Bug 34 — a turned-off key looks turned off        | behaviour | be R2      | fe-http-forms-errors + fe-i18n-constants | BRIEF AC 6                  | Claude   | todo   |
| 6   | Bug 35 — a new role shows without a reload        | behaviour | 5          | fe-routing-tenancy                       | BRIEF AC 7                  | Claude   | todo   |
| 7   | Review agents; fix every critical / major / minor | verify    | 1–6        | fe-kickoff-iteration + code-review       | no open finding             | Claude   | todo   |
| 8   | Acceptance, test report, gates, close (frozen)    | gate      | 7          | fe-kickoff-iteration › Close             | BRIEF AC 1–7; `pnpm health` | Claude   | todo   |
