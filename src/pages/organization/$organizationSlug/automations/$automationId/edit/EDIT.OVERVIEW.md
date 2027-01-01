# Automation builder (`/organization/$organizationSlug/automations/$automationId/edit`)

The builder sheet (iteration `launch-2026-12-12-ntwn`, rows L26–L29): a 1040px bottom sheet
over the list (full screen below 768px) with the header, the jump rail of the trigger's steps
(D38), the section timeline, the phone preview and the footer.

## Files

- `edit.route.tsx` / `edit.manifest.ts` — lazy route, leaf, `automation:read` (Viewers read-only, D8).
- `EditPage.tsx` — loads the automation (or seeds a `new` draft from `?start=`), wires close / saved;
  a 404 (deleted, or in another team) shows the not-found state with only "Back to automations".
- `edit.contracts.ts` — the form values (`builderValuesSchema`), the detail wire schema, limits.
- `edit.mapping.ts` — wire ⇄ form values; `toWriteBody` keeps saved parts the builder does not edit
  and sends only the target its scope uses: a post for "One post" (for "Next post" only the one
  already found), a story for one story, dates for a date range. The rest stays in the form (#17).
  A stored target the builder does not offer (from one post on, a Live's) is saved back as it is and
  shows no choice as picked; picking one replaces it.
- `components/ProblemsCard/` — this automation's open problems with their fix, under any of its account's
  that stop it (login ended, permission missing, Instagram silent). A delivery problem says why
  (#29): the shared problem-why rule puts the server's reasons (`detail.reasons`) into a few groups, each with its count,
  next step and, where one can help, a button; none yet reads as "still waiting to be sent".
- `edit.validation.ts` — go-live problems (incl. the 4 date-window rules), the https link rule (D36) and
  the post / story ID rule: 1–64 digits (#20). `blocksSave` names the problems that switch Save off too.
  A starter message that still promises a button — the builder's, or onboarding's — needs a link
  button (`starterLink`, #16; `@/shared/app/starter-message.ts` knows the words in every language): Go
  live opens its link box. Where a comment reply can hold no link (hello off) it says to change the
  words or turn the hello on; a draft without a hello yet (onboarding's) then gets the starter one.
  The ready-made hello or follow request that still promises a link needs one in any message, as a
  button or typed in the text (`helloLink`, `followLink`, #24): Go live opens message 1's link box
  where it takes a button.
- `edit.rail.ts` — `railSteps(trigger)`, the per-trigger step list (D38). "Reply under their comment"
  and, under the words, "Hide their comment" show for post and ad comments only (bug 37).
- `edit.api.ts` — get / create (first Save) / update (`expected_updated_at`).
- `edit.constants.ts` — keys, test ids, timings (hover 130, spy lock 800, dry run 2100/2300/1900).
- `edit.search.ts` — `start`, `copy`.
- `edit.seed.ts` — the prefilled copy of a fresh draft.
- `components/`, `hooks/` — the sheet, its sections and the save hook.
- `hooks/useBuilderSave/` — Save. A `409 record_changed` reads the automation again and checks who
  saved it last (`updated_by_user_id`): this tab's own save whose answer was lost is saved again
  once; the same person in another tab or device, or someone else, gets its own toast. The first
  Save of a new draft creates it and every later Save updates it (no second create with the first
  key); a create that got no answer, or that the server still runs (`409 conflict_in_flight`), is
  sent again exactly as it was, with its key, then updated to the edits. The move to the saved draft skips the unsaved-changes guard (the form is reset clean)
  and gives way to an exit asked while saving. A server field error on a field the builder shows
  (`body.ref_code`, or `409 automation_ref_code_exists` → the link-name field) is put under that
  field through `mapValidationErrors` and focused — after go-live's confirm has closed — and
  editing the field clears it; any other error toasts.
- Plan locks — the parts the account's plan leaves off (`email_ask`, `phone_ask`,
  `reply_like_person` answered `plan_lacks_feature`, lane eleven #39), read by the family's
  `usePlanLocks`: each shows the "Creator" pill (`components/CreatorPill/`) and the upgrade note, and
  its switch can be turned off but not on. One that is on (the email recipe turns its step on) is a
  go-live problem that names it and the plan, so the footer never says "Ready" and Go live waits;
  Save does not (AU-L3). A Go live
  the lock would refuse reads the plan again first (`useReadPlanLocks`), so an upgrade counts at once.
  Nothing is locked while the read loads or after it failed; go-live still
  refuses in words.
- `components/PostPicker/` — the posts, reels, ad posts or live stories to pick from. Posts come from
  magnozy-be's saved posts, so opening it asks Instagram nothing; "Just posted? Press Refresh" stands
  over them with the one button that does (`../../../shared/components/RefreshPostsButton/`): it reads
  the newest posts, adds and updates them, and the list shows them. Stories are read live, with no
  button. A picture whose link ended gets a new one in the background (see
  `../../AUTOMATIONS.OVERVIEW.md`); one that fails to load shows the post's icon.
- `components/MediaIdField/` — the box a post's or story's ID is pasted into: spaces are dropped, and
  anything but a number ID says so under the box, in the footer, and is not saved (#20).
- `components/ChipInput/` — the chip boxes. Trigger words alone turn `splitWords` on: a comma (of any
  script) or a pasted line parts them, and 100 characters count per word (#18). Reply lines,
  questions, wordings and tags keep their commas. Enter while an input method composes adds nothing.
- `components/KeywordsSection/` — the words. Its help line says what the saved match mode does (a close
  spelling, the word in the message, the whole message) and is hidden while any message is answered (#19).
- `components/RefCodeSection/` — the name of a link / QR code start and, once that name is saved,
  the finished link magnozy-be answers (`link_url`) with Copy and its QR code (bug 40).
- `components/TriggerSection/change-start.model.ts` — what "Change" keeps: the target, its dates, the
  keywords and the link name only when the new start can use them (scope back to `any` otherwise);
  the hello, "Reply under their comment" and "Hide their comment" switches stay as they are, and a save
  stores each on only for a start that shows it (`hasHelloStep`, `hasPublicReplyStep`,
  `hasHideCommentSwitch`; bugs 35, 37). One an older save left on (`hasHiddenOption`) is saved off
  before go-live.
