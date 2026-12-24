# `pages/onboarding` — Post-signup onboarding card

Route: `/onboarding`. Where every freshly authenticated user lands once, gated by the backend
`user.onboarding_completed` flag. The `/onboarding` `beforeLoad` in `app/routes/routeTree.tsx`
wires `requireAuth` + `requireOnboardingWorkspace` (`app/guards/route-guards.ts`); that guard
also claims the persisted progress for the signed-in user (`useOnboardingStore.claimForUser`).

Iteration `launch-2026-12-12-ntwn`, ledger row L18 (intake `iterations/launch-2026-12-12-ntwn/intake-files/onboarding.md`, prototype
H:3323–3608). One 460px card, beside the onboarding brand panel (`OnboardingLayout`), walks four
steps: **Connect Instagram → Your workspace → Goal → First automation**.

## Flow

1. **Connect** — the promise screen, then the connect stages inline in the card (the shared
   `@/shared/channel-connect/` flow, `inline` variant; `?stage=` in this URL). magnozy-be connects
   for the active team workspace only, so the workspace is created (default name
   "{firstName}'s workspace") and activated in the flow's `prepare`, right before Meta's login.
   Meta's return lands on `/onboarding?stage=grant` (the callback page forwards the
   `connect-return` stash); the grant waits (`ready`) until that workspace is active again. Done
   stays on "Connected @handle" with what magnozy can do and Continue (no auto-continue).
   Skip moves on without an account.
2. **Workspace** — "Your workspace: {name}", named after the handle (or the first name); the pencil
   renames it (40 characters, Enter / Save, Esc cancels). Continue creates the workspace if it is
   not made yet, or renames it (`PATCH /tenancy/organization`) when the team's saved name is not
   the one on the card — renamed or not (#30). An invitee who belongs to one team
   already sees that workspace, without rename.
3. **Goal** — four goals in a radio group (2 columns, 1 at ≤ 380px). The goal is UI only: magnozy-be
   has no matching values yet, so `PATCH /users/me` sends `goal: null` (D13).
4. **First automation** — the goal's template. Go live creates the automation
   (`POST /app/automations`, one idempotency key per workspace, goal and
   account) and goes live; Edit it
   first creates it and opens the builder; Skip for now creates nothing. Without an Instagram
   account, Go live opens the connect sheet and Edit opens a new draft. Any create or go-live
   refusal is the "Couldn't create the automation" toast; a retry for the same goal and account reuses the created draft (another goal makes its own).
   A goal whose words promise a button (comments, also for a skipped goal, and sell) has no link yet
   and never goes live from here (#16): "Add your link" takes the place of Go live and Edit it first
   and does what Edit does; without an Instagram account it opens the connect sheet, as Go live does. The
   words decide it (`templatePromisesButton`, on
   `@/shared/app/starter-message.ts`), and the `live` exit checks them again. On a comment start
   (comments) that draft is created with the builder's own starter hello on (`templateNeedsHello`,
   the `seed.hello*` keys of `automationBuilder`): the first message after a comment carries no
   link, so with the hello on the first Go live in the builder opens the link box.

Every exit stamps onboarding complete (`POST /users/me/onboarding/complete`) before navigating,
then hands a `landing` to `useOnboardingStore` (memory only): the automations list shows
confetti and the coach marks (`@/shared/components/OnboardingLanding/`). Live on an account paused in
Settings, the toast says nobody is answered yet and there is no confetti (AU-S1); when the accounts cannot
be read, it is the usual welcome. The Getting started card
there shows for anyone with `onboarding_completed`, so it survives a sign-out; its "Show me around"
hands over a `welcome` landing again (#31).

## Files

| File                         | Responsibility                                                                                                                          |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `onboarding.route.tsx`       | Route marker — exports `Component` rendering `OnboardingPage`.                                                                          |
| `onboarding.manifest.ts`     | Page manifest — `testId` + document title.                                                                                              |
| `onboarding.constants.ts`    | i18n keys, test ids, timings, the workspace name cap.                                                                                   |
| `onboarding.search.ts`       | `validateSearch`: `redirect` plus the connect flow's stage and Meta's return.                                                           |
| `onboarding.api.ts`          | Automation create / go-live and a minimal Instagram accounts read (`listOnboardingAccounts`).                                           |
| `onboarding-flow.ts`         | Pure: goal looks, templates → create body, progress, track, names, keyboard, connect result.                                            |
| `OnboardingPage.tsx`         | The shell, the card, the step switch, Back / Skip.                                                                                      |
| `hooks/useOnboardingWizard/` | Workspace create / rename, the exits, the post-return activation.                                                                       |
| `components/`                | `OnboardingCard`, `StepActions`, `ConnectStep`, `WorkspaceStep`, `GoalStep`, `FirstAutomationStep`, `SetupCompanion` (the brand panel). |
