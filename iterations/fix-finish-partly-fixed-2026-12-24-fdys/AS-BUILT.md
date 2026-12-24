# fix-finish-partly-fixed-2026-12-24-fdys — as built

Lite fix, built from [`KICKOFF.md`](KICKOFF.md). Sibling: magnozy-be's iteration of the same name (R4 #2, #3, #10, R5 #9 and the workspaces count).

## Rows

| #   | Planned                                      | Actually built                                                                                                                                                                                                                                                                                                                             | Decision            | Commits                                               |
| --- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------- | ----------------------------------------------------- |
| F1  | R4 #7: a paused account never looks live     | One wording helper, `shared/paused-account.ts`. "Getting started", Settings › Connected accounts (list and detail) and the account menu say that the account is paused; so do the go-live, resume, undo and missed-comments messages, the builder's Go live and Problems card, and onboarding. A pause also refreshes the workspaces count | D3, D4, D8, D9, D11 | `a4dafc0`, `3f3d261`, `b00fa71`, `7037cd7`, `c4a0f63` |
| F2  | R4 #13: the plan's reason before the confirm | `useRowActions` reads the automation and the plan first (`useFetchPlanLocks`, `planPartsOn`); a locked step opens "can't go live yet" with the reason                                                                                                                                                                                      | D5, D6, D10         | `a4dafc0`                                             |
| F3  | R5 #20: the hand-over line                   | `panels.connectedAccounts.detail.handOverSub` rewritten in all 11 languages: a teammate's reply stops the automation and the chat goes to that teammate, if nobody has it yet                                                                                                                                                              | D7                  | `630659b`                                             |

## Tests added

| Bug    | Files                                                                                                                                                                                                                                                 |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R4 #7  | `GettingStarted` and `AutomationsHome`, `ConnectedAccountDetail`, `ConnectedAccountsList`, `useConnectedAccounts`, `IdentityMenu`, the builder's Go live and Problems card, `useOnboardingWizard.first-automation.test.tsx`, `onboarding.api.test.ts` |
| R4 #13 | `AutomationsHome.test.tsx`: email, phone and human reply; draft and paused; a failed plan read                                                                                                                                                        |
| R5 #20 | `hand-over-copy.test.ts`: every language                                                                                                                                                                                                              |

61 of the first lane's tests and 2 of the workspaces count's fail without the fix.

LIVE_CHECK_PLACEHOLDER

## Standing deviations

None. Two older cases outside the seven bugs are a separate task (D10): the builder's Go live while the plan is still being read, and onboarding's go-live with the email goal on Free.
