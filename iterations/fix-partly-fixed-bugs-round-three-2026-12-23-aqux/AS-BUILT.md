# fix-partly-fixed-bugs-round-three-2026-12-23-aqux — as built

Baseline: none · lite, planned from the owner's prompts of 2026-12-23, which are the go
([D1, D2](plans/decisions.md)) · branch `fix/r3-partly-bugs`

## Rows

| #   | Planned        | Actually built                                                                                                                                                                            | Difference                                                                                   | Decision  | Reviewed |
| --- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | --------- | -------- |
| 1   | Bugs 16 and 24 | `brokenLinkPromise` in `shared/app/starter-message.ts`, asked by the builder and by the list's Go live and Resume after the starter-message check; the builder opens message 1's link box | A link in any message keeps the promise; the ready-made follow request is checked too        | D3–D5, D9 | at Close |
| 2   | Bug 29         | `ProblemsCard` shows the account's and its Meta business's stopping problems above the automation's own, with Reconnect or "Ask an Admin"; it reads the automation's own account          | The old call never asked for the business's problems, so an ended login could not have shown | D6        | at Close |
| 3   | Bug 31         | The card and "Show Getting started" read `onboardingCompleted` from the me context; `OnboardingLandingLazy` follows the store, so Show me around starts on every click                    | none                                                                                         | D7, D8    | at Close |
| 4   | Close          | See the gates                                                                                                                                                                             | —                                                                                            | —         | —        |

## Live checks

One browser script ran the same steps against `main` and this branch, on a test copy (magnozy-be on 3100, its own
Postgres 17). Instagram accounts and the ended login were written to the database; no Meta call was made.

| Bug                    | `main`                                                           | This branch                                                                |
| ---------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 16, 24                 | "Ready to go live"; it went live with no link                    | Refused with the reason, the link box opens; live once the link is added   |
| 29 (1280 and 390 wide) | "Stopped", no Problems card                                      | "Instagram login ended" with Reconnect, which opens the connect page       |
| 31                     | No menu item after signing in again; Show me around does nothing | The item is there and brings the card back; the tour starts at once, twice |

## Close gates

| Gate                                                                                                                                   | Result                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Types, ESLint (0 errors), Biome, Prettier, i18n and its parity, structure, tokens, theme, TSDoc, agent-os, knip, docs lint, sync check | all pass                                                    |
| Every unit test                                                                                                                        | 980 files, 8,110 passed, 1 skipped                          |
| Production build, preload check, size limit                                                                                            | pass: 250.91 of 251 kB of first JS, 45.62 of 45.7 kB of CSS |
| SonarQube                                                                                                                              | 0 issues                                                    |
| Playwright as a suite                                                                                                                  | not run here; the live checks above used its helpers        |

## Follow-ups (not built)

- An automation that went live with a broken promise before this fix stays live; the builder says so once opened.

## Standing deviations

none
