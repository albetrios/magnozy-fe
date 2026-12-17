# Brief — Lane 4 of the edge-case bug run: the website side of two automation-builder bugs

Source: the "Magnozy Edge-Case Bugs" page, an edge-case test run against the test copy on 16 Dec 2026 (55 bugs). Lane 4 holds ten bugs that depend on no other bug: #9, #15, #16, #20, #24, #25, #26, #27, #44 and #46. This brief is the website side: #16 (WEB-4) and the website-side fix of #15 (WEB-3). The other eight are the server side, the sibling magnozy-be iteration of the same name. Bugs #3, #4 and #18 were dropped by the owner as not bugs.

## What changes

1. **A link to a deleted automation says so, with a way back (#16, WEB-4).** Opening the edit link of an automation that was deleted, or that belongs to another team, gets a 404 from the server. The builder's loading sheet then shows "This automation was deleted or is not in this team." with one "Back to automations" button that returns to the automations list, and no "Try again" (asking again can never work). Any other failure (a 5xx, no connection) keeps today's "Couldn't load this automation." with "Try again". The 404 is not retried by the query.
2. **A lost save is not blamed on someone else (#15, WEB-3).** When a Save reaches the server but its answer is lost on the way back (a dropped connection or a timeout, so no HTTP answer at all), the next Save is refused with `409 record_changed` because the automation's `updated_at` moved. On that conflict the builder reads the automation again and looks at who saved it last (`updated_by_user_id`, which the automation detail already returns):
   - the signed-in person, and this tab had a save with no answer since the version it holds → it was this tab's own save: the builder takes the fresh version and saves again once with its `updated_at`; on success the normal "saved" toast shows, no error;
   - the signed-in person, but this tab had no unanswered save → a new, accurate message: "You saved this automation in another tab or device. Reload to see the latest." (nothing is overwritten);
   - anyone else → today's "Someone else changed this automation. Reload to see their changes", unchanged.

## Why

#16: the page offers "Try again" for a link that can never load, and never says why. #15: a person who lost a connection for a moment is told someone else changed their automation, when the change was their own save.

## Affected screens, entities and routes

- Screens: the automation builder (`ORG/automations/$automationId/edit`): its loading sheet (#16) and its Save (#15).
- Entities: automation (the detail's `updated_by_user_id`, read only).
- Routes: no route is added or changed. Read: `GET /api/v1/app/automations/{automation_id}` (404, and `updated_by_user_id` on the detail). Written: `PATCH /api/v1/app/automations/{automation_id}` with `expected_updated_at` (its `409 record_changed`).

## Rules

- At most one automatic re-save per Save the person presses; the re-save never loops.
- "No answer" means the fetch client's status 0 (connection dropped or timed out after its own retries), never an HTTP error status.
- A save that got no answer counts only against the version this tab still holds (the `updated_at` it was sent with).
- The other tab's or device's work is never overwritten silently: only this tab's own unanswered save is saved over.
- A 409 with another reason, and any other error, goes to the standard error toast as today.
- Copy goes through react-i18next keys in the builder's namespace, in every locale (parity); existing copy is reused where it says the same thing ("Back to automations").
- Reuse the existing helpers: `isNotFound` for the 404, `getAutomation` and `automationKeys.one` for the re-read, the auth store for the signed-in user's id, `EmptyState` and the section's tone and icon for the not-found state.

## Acceptance criteria

- [ ] An edit link whose automation answers 404 shows "This automation was deleted or is not in this team." and a "Back to automations" button; no "Try again" is shown (#16).
- [ ] "Back to automations" goes to the automations list (#16).
- [ ] A 404 on the automation is fetched once, never retried (#16).
- [ ] A 500 on the automation still shows "Couldn't load this automation." with "Try again" (#16).
- [ ] A Save that got no answer, then a Save refused with `409 record_changed` whose fresh record was last saved by the signed-in person, re-saves once with the fresh `updated_at` and shows the saved toast, no error (#15).
- [ ] A `409 record_changed` whose fresh record was last saved by the signed-in person, with no unanswered save in this tab, shows "You saved this automation in another tab or device. Reload to see the latest." and saves nothing (#15).
- [ ] A `409 record_changed` whose fresh record was last saved by someone else shows "Someone else changed this automation. Reload to see their changes" (#15).
- [ ] The automatic re-save happens at most once per Save pressed: a re-save refused again is reported, never re-tried (#15).
- [ ] A 409 with another reason goes to the standard error toast (#15).
- [ ] The automation detail's `updated_by_user_id` is read by the website's Zod contract (nullable) (#15).

## Out of scope

- Every server-side bug of the lane (#9, #20, #24, #25, #26, #27, #44, #46): the sibling magnozy-be iteration of the same name. #15 needs no server change: the automation detail already names who last changed it.
- Every other bug of the run: Lanes 1, 2, 3, 5 and 6, each its own iteration.
- Bugs #3, #4 and #18, dropped by the owner.
- Other screens' not-found handling and other records' conflict handling.
