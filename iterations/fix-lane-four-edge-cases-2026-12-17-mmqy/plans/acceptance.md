# Acceptance — fix-lane-four-edge-cases-2026-12-17-mmqy

The `BRIEF.md` acceptance criteria, each with what proves it. Filled at Close: `✓` with the test
and its run, or `✗` with why.

| #   | Criterion (BRIEF.md › Acceptance criteria)                                                                                                                                          | Proved by                                                                               | Result |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------ |
| A1  | A 404 on the automation shows "This automation was deleted or is not in this team." and "Back to automations"; no "Try again" (#16)                                                 | `EditPage.missing.test.tsx`                                                             | open   |
| A2  | "Back to automations" goes to the automations list (#16)                                                                                                                            | `EditPage.missing.test.tsx`                                                             | open   |
| A3  | A 404 is fetched once, never retried (#16)                                                                                                                                          | `EditPage.missing.test.tsx` (the app's real query client)                               | open   |
| A4  | A 500 still shows "Couldn't load this automation." with "Try again" (#16)                                                                                                           | `EditPage.missing.test.tsx`                                                             | open   |
| A5  | No answer, then `409 record_changed` last saved by the signed-in person → one re-save with the fresh `updated_at`, the saved toast, no error (#15)                                  | `useBuilderSave.test.ts`                                                                | open   |
| A6  | `409 record_changed` by the signed-in person, no unanswered save in this tab → "You saved this automation in another tab or device. Reload to see the latest.", nothing saved (#15) | `useBuilderSave.test.ts`                                                                | open   |
| A7  | `409 record_changed` by someone else → "Someone else changed this automation. Reload to see their changes" (#15)                                                                    | `useBuilderSave.test.ts`                                                                | open   |
| A8  | At most one automatic re-save per Save pressed (#15)                                                                                                                                | `useBuilderSave.test.ts`                                                                | open   |
| A9  | A 409 with another reason → the standard error toast (#15)                                                                                                                          | `useBuilderSave.test.ts`                                                                | open   |
| A10 | `updated_by_user_id` read by the Zod contract, nullable (#15)                                                                                                                       | `edit.mapping.test.ts`; `pnpm type-check` (`wireSchema` against the generated API type) | open   |

## Gates

Filled at Close: each gate with its result.
