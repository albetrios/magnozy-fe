# Steps 1–3 review — fix-automation-delivery-and-builder-2026-12-22-vjpa

Evidence: the running app on `main` `28cc254` (each bug's steps repeated) and the code at the same commit. Paths under `src/pages/organization/$organizationSlug/automations/`.

## Coverage matrix

| File                    | Read fully? | Kind  | Facts it owns                       | In plan at       |
| ----------------------- | ----------- | ----- | ----------------------------------- | ---------------- |
| `intake-files/BRIEF.md` | yes         | brief | the six changes, the rules, AC1–AC6 | KICKOFF § 6, § 9 |

## Inventory

| #   | Bug                                                       | Seen on `main`                             | Where today                                                               | Row |
| --- | --------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------- | --- |
| #17 | "Any post" after a picked post cannot be saved or go live | `422` "One of the values is not allowed."  | `$automationId/edit/edit.mapping.ts` › `toWriteBody`                      | 1   |
| #20 | a pasted ID with a space, or a link, blocks every save    | `400`, footer "Ready to go live"           | `components/WhereSection`, `StorySection`, `edit.validation.ts`           | 2   |
| #37 | hidden public reply and hide stay on after Change         | `409 not_allowed`                          | `edit.mapping.ts`, `components/BuilderSheet`                              | 3   |
| #16 | "Tap the button below" goes live with no button           | the DM arrives with no button              | `edit.validation.ts`, `components/MessagesSection`, `hooks/useRowActions` | 4   |
| #18 | commas make one long word                                 | one chip "price, cost, rate"               | `components/ChipInput`, `KeywordsSection`                                 | 5   |
| #19 | the help promises words that mean the same                | Try it "how much does it cost?" → No match | `src/locales/*/automationBuilder.json`                                    | 6   |

## Delta

n/a — initial.

## Reconcile

No prototype. The brief agrees with the code; the one cross-repository point is C1 ([backend-requests.md](backend-requests.md)).
