# Steps 1–3 review — fix-lane-fifteen-edge-cases-2026-12-23-ayen

Evidence: the code on `main` `57580ae`. Paths under `src/`.

## Coverage matrix

| File                    | Read fully? | Kind  | Facts it owns                       | In plan at       |
| ----------------------- | ----------- | ----- | ----------------------------------- | ---------------- |
| `intake-files/BRIEF.md` | yes         | brief | the six changes, the rules, AC1–AC8 | KICKOFF § 6, § 9 |

## Inventory

| #        | Bug                                                | On `main`                                                          | Where today                                                                             | Row |
| -------- | -------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | --- |
| #27      | the first connect is refused                       | two switches to one workspace; the first returns without switching | `shared/tenancy/switch.ts`, `pages/onboarding/hooks/useOnboardingWizard`                | 1   |
| #30      | the chosen name is not saved                       | the name is compared with the wizard's own copy                    | `useOnboardingWizard.ts` › `ensureWorkspace`                                            | 2   |
| #26      | the search eats spaces                             | the box is bound to the trimmed URL value                          | `automations/components/ControlRail`                                                    | 3   |
| #25, #32 | a stopped automation looks live                    | the stop is not read; the top line counts every live one           | `automations/shared/automation-contracts.ts`, `automations.model.ts`                    | 4   |
| #29      | "Open it to see why" says nothing                  | the card repeats the strip's sentence                              | `edit/components/ProblemsCard`                                                          | 5   |
| #31, #33 | the hidden card is lost, or mixed between accounts | the choice is read once; nothing in Help restores it               | `automations/components/AutomationsHome`, `shared/layouts/AppLayout/components/YouMenu` | 6   |
| #24      | "Tap below" with nothing below                     | already fixed (#97)                                                | `pages/onboarding/onboarding-flow.ts`                                                   | —   |

## Delta

n/a — initial.

## Reconcile

No prototype. The brief agrees with the code; the cross-repository points are C1 ([backend-requests.md](backend-requests.md)).
