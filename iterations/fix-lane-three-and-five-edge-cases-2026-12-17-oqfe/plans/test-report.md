# Test report — fix-lane-three-and-five-edge-cases-2026-12-17-oqfe (magnozy-fe)

What ran at Close, on the branch with `origin/main` merged in (`4a615e7`, Lane 4's #49). magnozy-fe has
no `iteration:test-report` command, so this report is written by hand, as KICKOFF §8 asks.

## Selection

Every row's colocated tests, then every test the changed sources reach
(`vitest related --run <changed sources>`), then the full gate (`pnpm health`, which runs the whole unit
suite). Playwright E2E needs magnozy-be on `:3000` and runs in CI (`e2e-backend.yml`), not here.

## Results

| Step                                  | What                                                                                                                                                                                                                       | Result                                                                                                       |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Row 1 (#5)                            | `mfa-api.test.ts`, `mfa-api.fetch-client.test.ts`, `useMfa.test.tsx`, `AccountSecurityPanel.test.tsx`, `ChangeEmailDialog.test.tsx`, `change-email-api.test.ts`, `map-frontend-error.test.ts`, `mfa-error-message.test.ts` | pass (95 files / 889 tests related to row 1 at its build)                                                    |
| Row 2 (#48)                           | `useAutomationStatusActions.test.ts`                                                                                                                                                                                       | pass (4 tests)                                                                                               |
| Row 3 (#54, #55)                      | `Composer.test.tsx`, `MessageBubble.test.tsx`, `InboxLayout` tests, `reply-text.test.ts`, `inbox-contracts.test.ts`                                                                                                        | pass                                                                                                         |
| Close-review fixes (`8840b64`)        | every test related to the 11 changed sources                                                                                                                                                                               | pass — 222 files / 1,712 tests                                                                               |
| Pre-merge review fixes (close commit) | `Composer.test.tsx` (a new long invisible-only case), `AccountSecurityPanel.test.tsx` (no alert while the step-up is open), the `useGoLive` tests; `pnpm type-check`, ESLint on the changed files                          | pass — 4 files / 55 tests                                                                                    |
| i18n                                  | `pnpm validate:i18n`, `pnpm validate:i18n-parity`                                                                                                                                                                          | pass (10 full locales vs en, 15 namespaces)                                                                  |
| Full gate                             | `pnpm health` after merging `origin/main`                                                                                                                                                                                  | pass — All checks passed (format, lint, Biome, docs lint, types, unit tests, structure, tokens, i18n, build) |
| SonarQube                             | `pnpm sonar:scan` (pre-push runs it again)                                                                                                                                                                                 | pass — 0 issues / 0 hotspots                                                                                 |
| Browser (row 3)                       | a Chromium harness of the class strings at 1280 px and 375 px                                                                                                                                                              | pass — not the running inbox (AC4, a follow-up)                                                              |

## Not run here

- Playwright E2E — needs magnozy-be on `:3000`; CI's `e2e-backend.yml` runs the @smoke set on `main`.
- A real-browser check of the running inbox for #54 — recorded as a follow-up in `AS-BUILT.md` › Summary.
