# KICKOFF — fix-lane-nine-edge-cases-2026-12-21-xshh

## 1. Header

- **Iteration:** fix-lane-nine-edge-cases-2026-12-21-xshh · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `38ffdba47989`)
- **Sources:** `intake-files/BRIEF.md`; the Round 2 page (https://claude.ai/artifact/BjpmwxrdZz5uVqGpwaqVir), bugs #50–57 and #59–63; the contract C1–C5 owned by magnozy-be's sibling iteration (same name), in its `iterations/fix-lane-nine-edge-cases-2026-12-21-xshh/plans/routes-final.md` — what the website needs from it is in [`plans/backend-requests.md`](plans/backend-requests.md).
- **Date:** 2026-12-21 · **Branch:** `fix/lane-nine-edge-cases` (from `main` `fbfd9a9`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md) (`A` = the Audience island, `I` = the Inbox island, `S` = `src/shared`).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration — react-best-practices (rows F1, F3, F7, F9, F10, F13), fe-code-structure (F2, F13), fe-i18n-constants and fe-e2e-testids (F6), fe-http-forms-errors (F11, F12), fe-resilient-interactions (F11), fe-test-generation everywhere; the Close through fe-pre-merge-review.

## 2. Locked decisions

1. Brief from scratch; magnozy-be owns the contract (C1, C2, C4 used here) — [D1](plans/decisions.md), [D5](plans/decisions.md), [D27](plans/decisions.md).
2. `fix`, full process — [D2](plans/decisions.md).
3. Branch `fix/lane-nine-edge-cases`; local commits; the lead pushes after the freeze, opens the PR and merges on all-green CI after magnozy-be's PR — [D3](plans/decisions.md).
4. The id `xshh`, fixed by the lead — [D4](plans/decisions.md).
5. Rows F1–F14, lanes FE-A and FE-B in worktrees, at most 4 workers; tests the change reaches only — [D6](plans/decisions.md), [D7](plans/decisions.md).
6. Every decision takes the recommended option; no question stops the plan — [D8](plans/decisions.md).
7. All thirteen website bugs present on `main`; no website change for #58, #64, #65 — [D9](plans/decisions.md)–[D12](plans/decisions.md).
8. #50 the list count for saved segments; the audience-count copy removed — [D13](plans/decisions.md).
9. #51 keys and values for any script in `audience-properties.ts` — [D14](plans/decisions.md).
10. #52 `days` + `gave_details`; legacy read back as 365 days — [D15](plans/decisions.md) (fallback [D28](plans/decisions.md), not taken).
11. #53 explain on the tile and ⋯, hide on the bars; the server rule stays — [D16](plans/decisions.md).
12. #54 an account switch resets while rendering — [D17](plans/decisions.md).
13. #55 re-read at 1.5, 3, 6, 12, 24 s after a queued job — [D18](plans/decisions.md).
14. #56 one space in a tag — [D19](plans/decisions.md).
15. #57 three characters after the `@` — [D20](plans/decisions.md).
16. #59 the composer keyed by its chat — [D21](plans/decisions.md).
17. #60 Take over assigns to me (route 159) — [D22](plans/decisions.md).
18. #61 mark read again for a new last message — [D23](plans/decisions.md).
19. #62 counts poll every 15 s and refetch on focus — [D24](plans/decisions.md).
20. #63 no "Sent" for a refused attachment — [D25](plans/decisions.md).
21. New lines English in all 11 locales — [D26](plans/decisions.md) (AMBER).
22. Visual baselines only where a row changes a pinned screen's look — [D30](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token changes.
- **Shell:** n/a — unchanged (the Inbox badge reads the same hook, F13).
- **Stores:** none.
- **Icons:** none new.
- **Shared pieces changed:** `S/hooks/useConversationCounts/useConversationCounts.ts` (poll, focus refetch) and `S/api/conversation-counts-api.ts` (takes `INBOX_CHANGES_POLL_MS` from the inbox page; F13). New pure module in the island: `A/shared/audience-properties.ts` (F2). Removed from the island: `useSegmentCounts`, `COUNT_RETRY_MS`, `countAudienceSegment`, `audienceCountSchema` / `AudienceCount` (F1).

## 4. Route / island map

n/a — no new route, page or dialog. Touched islands (all org-scoped, behind their existing manifests):

- `audience` — `AudienceLayout`, `components/SegmentMenu`, `components/CreatePropertyDialog`, `components/AudienceToolbar`, `components/AudienceTable`, `components/PhoneSelect`, `shared/` (`audience-contracts.ts`, `audience-segments.ts`, `audience-filters.ts`, `audience-tags.ts`, the new `audience-properties.ts`, `hooks/useAudience`, `hooks/useAudienceSegments`), `audience.constants.ts`, `src/locales/*/audience.json`.
- `inbox` — `$conversationId/ConversationPage`, `shared/inbox-api.ts`, `shared/hooks/useInbox` (read by `ThreadHeader` and `ConversationList`, which keep their calls), `inbox.constants.ts`.
- shared — `hooks/useConversationCounts`, `api/conversation-counts-api.ts`.

## 5. State management map

| Area                        | Server state                                                                          | Client state                                                                             | URL state                                    | Form state                                            |
| --------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------- |
| Segments menu (F1)          | `useRuleCounts` (list count per rule set, under the lists key); `useAudienceSegments` | —                                                                                        | —                                            | —                                                     |
| Create custom property (F2) | `useCreateProperty`; taken keys read from the cached properties query                 | —                                                                                        | —                                            | RHF + `propertyFormSchema` (counts the saved options) |
| Tag jobs (F3)               | the contact write keys, invalidated again on the job schedule                         | —                                                                                        | —                                            | —                                                     |
| Engagement rules (F4, F5)   | `GET /app/contacts` `conditions` and `q` (built by `audience-filters.ts`)             | the rules (`useState` in `AudienceLayout`)                                               | the search (`audience.search.ts`, unchanged) | the filter popover's fields                           |
| Export (F6)                 | `useCan({ permission: 'contact:export' })`                                            | —                                                                                        | —                                            | —                                                     |
| Account switch (F7)         | —                                                                                     | `seenAccountId` + the rules, anchor and open dialogs (`useState`, reset while rendering) | —                                            | —                                                     |
| Tags (F8)                   | —                                                                                     | —                                                                                        | —                                            | the typed tag through `normalizeTag`                  |
| Composer (F9)               | —                                                                                     | the form, keyed by the chat                                                              | `$conversationId`                            | RHF reply form (reset by the key)                     |
| Mark read (F10)             | `useConversation`, `useMarkConversationRead`                                          | the last marked chat + message (`useRef`)                                                | `$conversationId`                            | —                                                     |
| Take over (F11)             | `useTakeConversation` (take or assign); `useMyMembershipId`                           | —                                                                                        | —                                            | —                                                     |
| Attachments (F12)           | `useSendAttachment` (messages + conversation write keys)                              | —                                                                                        | —                                            | —                                                     |
| Counts (F13)                | `useConversationCounts` (15,000 ms poll, focus refetch)                               | —                                                                                        | —                                            | —                                                     |

Nothing here is tempted to break the rules table: server data stays in TanStack Query; the only client state added is a `useState` (F7) and a `useRef` key (F10).

## 6. Per-screen build notes

- **Segments menu (F1, #50):** `useSegmentOptions` builds `ruleSets = [[], rules, ...segments.map((segment) => segment.rules)]` (memoised on `rules` and `segments`) and reads segment `i` at `counts[i + 2]`; the audience-count copy and its tests go (knip stays clean). Skills: react-best-practices, fe-test-generation.
- **Create custom property (F2, #51):** move `snake`, `propertyKeyOf`, `propertyOptionsOf` into `A/shared/audience-properties.ts`; `propertyKeyOf(label, taken)` → slug or `property`, then `_2`, `_3`… within 40 characters; `propertyOptionsOf` → slug or `option_<position>`, unique with `_2`…, de-duplicated on the lower-cased label; `useCreateProperty` passes the cached keys; `propertyFormSchema` refines on `propertyOptionsOf(options).length >= 2`. Skills: fe-code-structure, fe-test-generation.
- **Tag jobs (F3, #55):** `refreshAfterQueuedJob(startAfterMs = 0)` in `useAudience.ts` invalidates the contact write keys at 1,500, 3,000, 6,000, 12,000 and 24,000 ms after `startAfterMs`; called from the success of bulk tag, merge, delete and update-tag with a name; bulk delete passes the time left to `restore_until`. Skills: react-best-practices, fe-test-generation (fake timers).
- **Engagement rules (F4, #52, C1):** `engagementCondition` — `engAuto` → `{ field: 'automation', state: 'ran', days, automation_id? }`, `engForm` → `{ field: 'automation', state: 'gave_details', days, automation_id? }`, `days` through `clampDays(…, 365)`; `automationRule` reads `ran` and `gave_details` with their `days`, 365 without; `isFormGroup` kept for the old group (365 days). `pnpm api:types` after magnozy-be's R3. Skill: fe-test-generation.
- **Search (F5, #57, C2):** the `q` guard counts the characters after a leading `@` (3). Skill: fe-test-generation.
- **Export (F6, #53):** the toolbar's Export and the ⋯ item call `notify.info(t(AUDIENCE_KEYS.toast.exportOwnersOnly))` without `contact:export`; `AudienceTable` (bulk actions) and `PhoneSelectBar` take `canExport` and leave Export out, as they leave Delete out without `canDelete`; the new key in `audience.constants.ts` and `src/locales/*/audience.json` (11 files). Skills: fe-i18n-constants, fe-e2e-testids, fe-test-generation.
- **Account switch (F7, #54):** `const [seenAccountId, setSeenAccountId] = useState(accountId)`; on a change: store it, clear the rules, restart the anchor, clear the segment edit, close the filter popover, the save-segment dialog, the tag and delete dialogs. Skills: react-best-practices, fe-test-generation.
- **Tags (F8, #56, C4):** `normalizeTag(raw)` → comma to space, every run of white space to one space, trim, lower case, 50 characters. Skill: fe-test-generation.
- **Composer (F9, #59):** `<Composer key={current.id} conversation={current} />`. Skills: react-best-practices, fe-test-generation.
- **Mark read (F10, #61):** the effect's guard key is the chat id plus `last_message.at`, in its dependencies. Skills: react-best-practices, fe-test-generation.
- **Take over (F11, #60):** `assignConversation(id, memberId)` in `inbox-api.ts` (mirrors `takeConversation`); `useTakeConversation` assigns when `assignmentOf(conversation, me) === 'teammate'` and `me` is known, else takes; the same toast; no confirm step. Skills: fe-http-forms-errors, fe-resilient-interactions, fe-test-generation.
- **Attachments (F12, #63):** module-local `notifySentUnlessFailed(message, conversation)` shared by `useSendReply` and `useSendAttachment`; the attachment's `invalidateKeys` add `useConversationWriteKeys()`. Skills: fe-http-forms-errors, fe-test-generation.
- **Counts (F13, #62):** `INBOX_CHANGES_POLL_MS` (15,000 ms) moves to `S/api/conversation-counts-api.ts` (the inbox imports it there; the old constant is deleted); `useConversationCounts` sets `refetchInterval` and `staleTime` to it and `refetchOnWindowFocus: true`. Skills: fe-code-structure, react-best-practices, fe-test-generation.

Every new user-visible line is an i18n key in all 11 locales (the 10 non-English carry English, as the rest of the `audience` namespace — [D26](plans/decisions.md)).

## 7. Deviations

- **From the brief, planned:** none. #59 discards a draft when another chat opens rather than keeping it for later (the brief says so; drafts were never stored).
- **Project rules over the source:** none beyond the usual (i18n keys, semantic tokens, logical classes, the shared layer importing no page — F13's constant moves rather than being imported).
- **Baseline Standing deviations:** n/a — Baseline none.

## 8. Verification

- Brief mode: each `BRIEF.md` acceptance criterion one by one ([`plans/acceptance.md`](plans/acceptance.md) at Close), each with its test or gate; the contract rows (F4, F5, F8) against mocked server answers shaped as magnozy-be's plan states them.
- Colocated Vitest per changed unit, then `vitest related --run <changed sources>` per row; never the whole suite locally.
- Static gates per row as the change reaches them: `pnpm type-check`, ESLint / Prettier / Biome on the changed files, `pnpm validate:i18n`, `validate:i18n-parity`, `validate:testids`, `validate:tokens`, `validate:logical`, `validate:theme-axis`, `validate:structure`, `pnpm knip` (F1, F13 remove or move exports), `pnpm api:types:check` (F4).
- Visual baselines only where a row changes a pinned screen's look ([D30](plans/decisions.md)): none expected; the Close records it.
- Close: `plans/acceptance.md` filled, the pre-merge review (fe-pre-merge-review; every critical, major and minor finding fixed), `AS-BUILT.md` with the Standing deviations, `plans/test-report.md`, `pnpm iteration:status <iteration> done`, then `frozen` in the last commit before the push; `pnpm iteration:freeze-check` passes.

## 9. The route — ordered ledger

| #   | Work item                                                                                                                                                                  | Kind      | Depends on                                       | Skill/driver                                                          | Acceptance                                                                                                                     | Assignee      | Status |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------- | ------ |
| F1  | #50 — the Segments menu counts saved segments with the list count; the island's audience-count copy removed                                                                | behaviour | —                                                | react-best-practices + fe-test-generation                             | BRIEF AC 1; `SegmentDropdown.test.tsx`, `useAudienceSegments.test.tsx`; knip                                                   | Claude (FE-A) | done   |
| F2  | #51 — property keys and options for any language (`audience-properties.ts`)                                                                                                | behaviour | F1 (`audience-contracts.ts`)                     | fe-code-structure + fe-test-generation                                | BRIEF AC 2; `audience-properties.test.ts`, `CreatePropertyDialog.test.tsx`                                                     | Claude (FE-A) | done   |
| F3  | #55 — re-read after queued tag jobs (`refreshAfterQueuedJob`)                                                                                                              | behaviour | F2 (`useAudience.ts`)                            | react-best-practices + fe-test-generation                             | BRIEF AC 6; `useAudience.test.tsx` (fake timers)                                                                               | Claude (FE-A) | done   |
| F4  | #52 — engagement rules send `days` + `gave_details` (C1); legacy read-back                                                                                                 | behaviour | F1 (`audience-segments.ts`); BR1 (magnozy-be R3) | fe-test-generation                                                    | BRIEF AC 3; `audience-filters.test.ts`, `audience-segments.test.ts`; `api:types:check`                                         | Claude (FE-A) | done   |
| F5  | #57 — the Audience search counts 3 characters after a leading `@` (C2)                                                                                                     | behaviour | F4 (`audience-filters.ts`); BR2                  | fe-test-generation                                                    | BRIEF AC 8; `audience-filters.test.ts`                                                                                         | Claude (FE-A) | done   |
| F6  | #53 — Export by role: the tile and ⋯ explain, the bulk and phone bars hide it                                                                                              | behaviour | —                                                | fe-i18n-constants + fe-e2e-testids + fe-test-generation               | BRIEF AC 4; `AudienceToolbar`, `AudienceTable`, `PhoneSelect`, `AudienceLayout` tests; `validate:i18n`, `validate:i18n-parity` | Claude (FE-B) | done   |
| F7  | #54 — an account switch clears the filters                                                                                                                                 | behaviour | F6 (`AudienceLayout.tsx`)                        | react-best-practices + fe-test-generation                             | BRIEF AC 5; `AudienceLayout.test.tsx`                                                                                          | Claude (FE-B) | done   |
| F8  | #56 — `normalizeTag` collapses white space (C4)                                                                                                                            | behaviour | BR3                                              | fe-test-generation                                                    | BRIEF AC 7; `audience-tags.test.ts`                                                                                            | Claude (FE-B) | done   |
| F9  | #59 — the composer keyed by its chat                                                                                                                                       | behaviour | —                                                | react-best-practices + fe-test-generation                             | BRIEF AC 9; `ConversationPage.test.tsx`                                                                                        | Claude (FE-B) | done   |
| F10 | #61 — mark read again on a new message                                                                                                                                     | behaviour | F9 (`ConversationPage.tsx`)                      | react-best-practices + fe-test-generation                             | BRIEF AC 11; `ConversationPage.test.tsx`                                                                                       | Claude (FE-B) | done   |
| F11 | #60 — Take over assigns to me (route 159)                                                                                                                                  | behaviour | —                                                | fe-http-forms-errors + fe-resilient-interactions + fe-test-generation | BRIEF AC 10; `inbox-api.test.ts`, `useInbox.test.tsx`                                                                          | Claude (FE-B) | done   |
| F12 | #63 — a refused attachment: no "Sent" toast; lists and counts move                                                                                                         | behaviour | F11 (`useInbox.ts`)                              | fe-http-forms-errors + fe-test-generation                             | BRIEF AC 13; `useInbox.test.tsx`                                                                                               | Claude (FE-B) | open   |
| F13 | #62 — counts poll every 15 s and refetch on focus                                                                                                                          | behaviour | F12 (`useInbox.ts`)                              | fe-code-structure + react-best-practices + fe-test-generation         | BRIEF AC 12; `useConversationCounts.test.tsx`, `conversation-counts-api.test.ts`; knip                                         | Claude (FE-B) | open   |
| F14 | Acceptance and Close: `plans/acceptance.md`, static gates, colocated tests, the visual set as reached, the pre-merge review, `AS-BUILT.md`, the test report, done → frozen | verify    | F1–F13                                           | fe-kickoff-iteration › Close + fe-pre-merge-review                    | BRIEF AC 1–13                                                                                                                  | Claude (lead) | open   |
