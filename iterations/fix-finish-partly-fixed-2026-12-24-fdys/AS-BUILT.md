# fix-finish-partly-fixed-2026-12-24-fdys — as built

Lite fix, built from [`KICKOFF.md`](KICKOFF.md). Sibling: magnozy-be's iteration of the same name (R4 #2, #3, #10, R5 #9 and the workspaces count).

## Rows

| #   | Planned                                      | Actually built                                                                                                                                                                                                                                                                                                                                                                     | Decision            | Commits                                               |
| --- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------- |
| F1  | R4 #7: a paused account never looks live     | The Automations pages share one wording helper, `automations/shared/paused-account.ts`. "Getting started", Settings › Connected accounts (list and detail) and the account menu say that the account is paused; so do the go-live, resume, undo and missed-comments messages, the builder's Go live and Problems card, and onboarding. A pause also refreshes the workspaces count | D3, D4, D8, D9, D11 | `a4dafc0`, `3f3d261`, `b00fa71`, `7037cd7`, `c4a0f63` |
| F2  | R4 #13: the plan's reason before the confirm | `useRowActions` reads the automation and the plan first (`useFetchPlanLocks`, `planPartsOn`); a locked step opens "can't go live yet" with the reason. The reason's own full stop is dropped in Hindi, Chinese and Japanese too                                                                                                                                                    | D5, D6, D10         | `a4dafc0`                                             |
| F3  | R5 #20: the hand-over line                   | `panels.connectedAccounts.detail.handOverSub` rewritten in all 11 languages: a teammate's reply stops the automation and the chat goes to that teammate, if nobody has it yet                                                                                                                                                                                                      | D7                  | `630659b`                                             |

## Tests added

| Bug    | Files                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R4 #7  | Automations page: `GettingStarted`, `AutomationsHome`, `StatusConfirm`, `useRowActions`, `useAutomationStatusActions`, `automations.locales`. Builder: `BuilderSheet`, `PauseConfirm`, `ProblemsCard`, `useGoLive`. Settings and account menu: `ConnectedAccountDetail`, `ConnectedAccountsList`, `connected-accounts-api`, `useConnectedAccounts`, `IdentityMenu`, `identity-model`. Onboarding: `useOnboardingWizard.first-automation`, `onboarding.api` |
| R4 #13 | `AutomationsHome`: the email step, draft and paused. `useRowActions`: email, phone and "Reply like a person", and a failed plan read. `usePlanLocks`, `automation-api`, `not-ready-reason`                                                                                                                                                                                                                                                                 |
| R5 #20 | `hand-over-copy.test.ts`: every language                                                                                                                                                                                                                                                                                                                                                                                                                   |

61 of the first lane's tests and 2 of the workspaces count's fail without the fix.

## Live check

In the local QA lab with a fake Instagram, 24 December 2026. One checker per bug; every case twice, each time with new teams, plus controls; desktop and 375px.

| Bug    | What was tried                                                                                                                                                                                                                                                                                                                                                      | Runs                           | Result         |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | -------------- |
| R4 #7  | The account paused, then resumed: "Getting started" says "Account paused"; Settings, list and detail, say "Paused" with no live number; Workspaces goes to 0 live without a reload, and back after Resume. Also the top bar, the account menu, a row's Go live and Resume messages, the builder's Go live, and two accounts with one paused (only that one says so) | each case twice, plus controls | Fixed properly |
| R4 #13 | Go live and Resume with the email, phone and "Reply like a person" steps: the true reason comes first, with no promise, no go-live call and an unchanged database. Both ways out, the step turned off and an upgraded plan, go live and answer                                                                                                                      | each case twice, plus controls | Fixed properly |
| R5 #20 | The line in all 11 languages. A teammate's reply stops the automation and assigns the chat; a chat another teammate holds stays theirs                                                                                                                                                                                                                              | each case twice, plus controls | Fixed properly |

**Not tested:**

- R4 #7: onboarding's message on a paused account live, a member who may not resume, other languages.
- R4 #13: paying for real; the lab has no Stripe.
- R5 #20: the translations were judged by Claude, not by native speakers.

## Gates

On `5fe39ce`; only this folder changed after it.

| Gate              | Result               |
| ----------------- | -------------------- |
| `pnpm health`     | all 24 checks passed |
| `pnpm sonar:scan` | 0 issues, 0 hotspots |

## Follow-ups (not built)

Outside the seven bugs, each a separate task:

- The builder's Go live while the plan is still being read, and onboarding's go-live with the email goal on Free (D10).
- On a paid plan, "Reply like a person" with too few reply lines still promises answers before it is refused (`reply_lines_too_few`; seen in the live check).
- On a 375px phone, the message delete button in the builder is outside the screen (seen in the live check; not touched here).

## Standing deviations

None.
