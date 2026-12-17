# KICKOFF — fix-design-ditto-2026-12-17-elbe

## 1. Header

- **Iteration:** fix-design-ditto-2026-12-17-elbe · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `0f890a34cd64`)
- **Sources:** `intake-files/BRIEF.md`; the reference design is the prototype version 1797477817-d685; current specs are the launch intake (`iterations/launch-2026-12-12-ntwn/intake-files/`).
- **Date:** 2026-12-17 · **Branch:** `fix/design-ditto`
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md) (`E` = builder edit folder, `O` = organization pages, `P:` = prototype CSS).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration, with fe-design-ditto for every screen comparison.

## 2. Locked decisions

1. Brief + prototype as the reference — [D1](plans/decisions.md).
2. Full process — [D2](plans/decisions.md).
3. Broadcast row actions stay on hover — [D3](plans/decisions.md).
4. Branch + PR only on the user's word — [D4](plans/decisions.md).
5. 20 rows, load on scroll — [D5](plans/decisions.md).
6. Row thumbnails need the backend field `target_instagram_media_id` on the list (BR1) — [D6](plans/decisions.md) (RED, user).
7. 7 px and 9 px radii use the nearest token — [D7](plans/decisions.md) (AMBER).
8. Tag triggers show the caption — [D8](plans/decisions.md) (AMBER).
9. Cursorless lists stay as they are — [D9](plans/decisions.md) (AMBER).

## 3. Foundation

- **Theme preset:** n/a — no token values change; radius changes use the existing `--radius-*` tokens (`src/index.css:371-387`).
- **Shell:** n/a — unchanged.
- **Stores:** none.
- **Icons:** existing exports only (`@/shared/icons/index.ts`): reel, carousel and image marks for post tiles if missing — checked in row 6.
- **Shared pieces added or changed:**
  - `LIST_PAGE_SIZE = 20` in one shared constants file, used by every cursor list.
  - `src/shared/components/ui/select.tsx` (shadcn Select on Radix, the existing `select-*` CSS slots).
  - `Picker/DatePicker`, `TimePicker` exported and used (bottom sheet on phones).
  - `BottomSheet` and `ResponsiveDrawer` read `useEnterAnimationProps`, so a popup's entrance plays once.
  - `OptimizedImage` skips the webp swap for URLs with a query string.

## 4. Route / island map

n/a — no new route or screen. Touched islands: automations, automation create and edit, inbox, audience and contact, broadcasts (list, create, edit, report), workspaces, connect, settings modal, `RouteErrorBoundary`.

## 5. State management map

| Area                                                              | Server state                                                                                                   | Client state                                              | URL state                                          | Form state                            |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------- | ------------------------------------- |
| Automations list                                                  | `useCursorList` (was `fetchAllPages`), filters and search passed to the API; hero counts from the counts query | none                                                      | existing `automations.search.ts` (filter, sort, q) | —                                     |
| Builder preview                                                   | detail query (unchanged)                                                                                       | `useBuilderView` focus and surface (extended to DM parts) | —                                                  | RHF (unchanged)                       |
| Post picker and preview                                           | media query, widened wire (`media_url`, `thumbnail_url`, `children`)                                           | —                                                         | —                                                  | RHF field `target_instagram_media_id` |
| Lists (inbox, audience, broadcasts, members, audit log, API keys) | `useCursorList` with `LIST_PAGE_SIZE`                                                                          | —                                                         | existing search files                              | —                                     |
| Popups                                                            | existing queries; `placeholderData: keepPreviousData` on refetch                                               | —                                                         | —                                                  | —                                     |

Rule watch: automations filtering moves from the browser to the query — never filter loaded pages on the client again.

## 6. Per-screen build notes

- **Builder preview (R1):** hover after 130 ms, focus at once, scroll-spy with the existing 800 ms lock. Every step maps to a preview part with `data-part`; the DM screen takes `focus` and outlines hello, follow, collect, messages and tags; the phone scrolls the part into view (smooth, `auto` under reduced motion). Nothing outlined during Dry run. Skill: fe-design-ditto.
- **Radius (R2):** automation row 24 → 20 (`rounded-xl`); keyword chips → 12 (`rounded-md`) on rows and in the builder; audience and inbox search → 12; builder name field → 10 (`rounded-sm`), 39 px tall, outside the pill shape axis; "Try a message" → 12; step cards, scope tiles and row icon tiles read from P: CSS in the row and set to the matching token.
- **Ditto pass (R3):** per screen group, the comparison page differences at 375 and 1440 px; each found difference fixed in its row or written as a deviation.
- **Trigger chip (R4):** keyword-less triggers show the catalog caption; keyword triggers unchanged.
- **429 (R5):** `RouteErrorBoundary` and `WorkspacesPage` show `RateLimitNotice` when `isRateLimitError`, counting down `retryAfterSeconds`, then retry the query; forms keep their values (no remount of the form).
- **Post pictures (R6):** picker tiles show `thumbnail_url` (reels, videos), `media_url` (images) or the first child (carousels), with a reel or carousel mark; the preview shows the picked post (picture, caption, likes, avatar, username), or the latest post marked "Example" for any/next post; rows show a 40 px thumbnail once BR1 ships; missing or loading → neutral placeholder with the type icon.
- **Controls (R7):** `TimingStep.tsx` date + time → DatePicker + TimePicker; four `datetime-local` → DatePicker + TimePicker pairs; seven `<select>` → `ui/select`; `RuleEditor.tsx:413` and `PropertyField.tsx:77` date → DatePicker; `BugReport.tsx:310` → `ui/textarea`. Workspace date and time format from the existing preferences.
- **Popups (R8):** builder renders one `BottomSheet` with its skeleton inside (`EditPage.tsx` `LoadingSheet` removed); settings and appearance pending surfaces get the final size and skip the replayed entrance; broadcast edit and create open the sheet at once with a skeleton instead of `null`; contact drawer and report keep a fixed-height body. Skeleton appears after 200 ms; content fades in 150 ms (0 under reduced motion).
- **Lists (R9):** inbox, audience, broadcasts, members, audit log, API keys and automations at 20 with `useLoadMoreSentinel`; spinner row while loading; "Load more" after a failure; filters, search and sort reset to the first page; counts from the API.

## 7. Deviations

| Item                                                         | Design says   | Built as                                                                                                                                     | Since          | Decision          |
| ------------------------------------------------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ----------------- |
| Checkbox radius                                              | 7 px          | 6 px (`rounded-xs`)                                                                                                                          | this iteration | D7                |
| Hero mark radius                                             | 9 px          | 10 px (`rounded-sm`)                                                                                                                         | this iteration | D7                |
| Tag trigger chip                                             | names the tag | "Tag added" caption                                                                                                                          | this iteration | D8                |
| Sessions, invoices, recipients                               | 20 + scroll   | loaded at once (no cursor)                                                                                                                   | this iteration | D9                |
| Number fields; hidden native inputs behind styled faces (13) | —             | kept                                                                                                                                         | this iteration | BRIEF item 7      |
| Standing ones kept                                           | —             | passkey hidden, cookie consent, search + bell, Dry run, footer counts, chip family colours, "Unknown" follow, broadcast row actions on hover | launch         | BRIEF › Rules, D3 |

## 8. Verification

- The BRIEF acceptance criteria, one by one, plus the side-by-side ditto check against the prototype at 375 and 1440 px for every screen in BRIEF › Affected screens.
- Browser tests: popup with a 1 s API delay (one entrance, no size change, no skeleton on refetch); 45 seeded rows → 3 loads; forced 429 on report, new broadcast, connect and workspaces; mocked media for thumbnails.
- Static gates: `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`, plus `pnpm validate:i18n`.
- Colocated Vitest per changed unit.
- Close: `AS-BUILT.md` with the Standing deviations, `pnpm iteration:status fix-design-ditto-2026-12-17-elbe done`, then `frozen` in the last commit before merge.

## 9. The route — ordered ledger

| #   | Work item                                                                                                                                                         | Kind       | Depends on     | Skill/driver              | Acceptance                                            | Assignee | Status                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | -------------- | ------------------------- | ----------------------------------------------------- | -------- | ----------------------------------------------------- |
| 1   | Shared `LIST_PAGE_SIZE`, `ui/select`, exported DatePicker/TimePicker, `useEnterAnimationProps` in BottomSheet/ResponsiveDrawer, `OptimizedImage` query-string fix | foundation | —              | fe-kickoff-iteration      | unit tests; static gates                              | Claude   | done                                                  |
| 2   | Radius: rows, chips, search, name field, "Try a message", step cards, scope and icon tiles                                                                        | styling    | —              | fe-design-ditto           | measured values = P: CSS at 375 and 1440              | Claude   | done                                                  |
| 3   | Builder preview follows every section, including DM parts                                                                                                         | structural | —              | fe-design-ditto           | hover/focus/scroll outline within 300 ms, all 9 steps | Claude   | done                                                  |
| 4   | Popups: one frame, sized skeleton, 200 ms delay, 150 ms fade (builder, settings, appearance, broadcast edit/create, contact, report)                              | structural | 1              | fe-kickoff-iteration      | 1 s delay test per popup                              | Claude   | done                                                  |
| 5   | Native controls → themed shadcn (R7 list)                                                                                                                         | styling    | 1              | fe-kickoff-iteration      | none visible remain; pickers match P:                 | Claude   | done                                                  |
| 6   | Post pictures in picker and preview; placeholder                                                                                                                  | screen     | 1              | fe-design-ditto           | mocked media test; no gradient tiles                  | Claude   | done — revised → AS-BUILT #1                          |
| 7   | BR1 in magnozy-be: `target_instagram_media_id` on list rows                                                                                                       | global     | —              | sibling magnozy-be change | contract test; field in OpenAPI                       | Claude   | done                                                  |
| 8   | Automation row thumbnails                                                                                                                                         | screen     | 6, 7           | fe-design-ditto           | thumbnail shows; deleted post → existing problem      | Claude   | done                                                  |
| 9   | Lists at 20 with load on scroll; automations filter on the server                                                                                                 | structural | 1              | fe-kickoff-iteration      | 45-row test, 3 loads, counts correct                  | Claude   | done — automations window on the client → AS-BUILT #9 |
| 10  | Trigger chip for keyword-less triggers                                                                                                                            | copy       | —              | fe-kickoff-iteration      | no "Their words" on those rows                        | Claude   | done → AS-BUILT #10                                   |
| 11  | 429 → RateLimitNotice (boundary, workspaces)                                                                                                                      | global     | —              | fe-kickoff-iteration      | forced 429 on four screens                            | Claude   | done → AS-BUILT #11                                   |
| 12  | Ditto pass: sign-in, onboarding, workspaces                                                                                                                       | verify     | 2              | fe-design-ditto           | side by side, 375/1440                                | Claude   | done → AS-BUILT #12                                   |
| 13  | Ditto pass: automations, new automation, builder                                                                                                                  | verify     | 2, 3, 6, 8, 10 | fe-design-ditto           | side by side, 375/1440                                | Claude   | done → AS-BUILT #13                                   |
| 14  | Ditto pass: inbox, audience, contact                                                                                                                              | verify     | 2, 9           | fe-design-ditto           | side by side, 375/1440                                | Claude   | done → AS-BUILT #14                                   |
| 15  | Ditto pass: broadcasts, editor, report, connect, settings                                                                                                         | verify     | 2, 4, 5        | fe-design-ditto           | side by side, 375/1440                                | Claude   | done → AS-BUILT #15                                   |
| 16  | Static gates, full tests, AS-BUILT, done                                                                                                                          | gate       | 1–15           | fe-kickoff-iteration      | all green                                             | —        | open                                                  |
