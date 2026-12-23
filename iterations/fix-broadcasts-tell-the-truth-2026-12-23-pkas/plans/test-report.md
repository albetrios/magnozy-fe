# Test report — fix-broadcasts-tell-the-truth-2026-12-23-pkas (magnozy-fe)

What ran at Close, on `c0476cb` with `origin/main` merged in (it had not moved). magnozy-fe has no `iteration:test-report` command, so this report is written by hand, as KICKOFF asks.

## Results

| Step         | What                                                                                                                                                      | Result                                          |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Rows 1–10    | each row's colocated tests; every bug has cases that fail on the old code (`AS-BUILT.md`)                                                                 | pass                                            |
| Review fixes | the broadcasts and connected-accounts tests                                                                                                               | pass — 277 of the broadcasts on the last change |
| Full gate    | `pnpm health` (format, ESLint, Biome, docs, types, the whole unit suite, build, first-load size, env, i18n, tokens, theme, test ids, structure, agent-os) | pass — All checks passed                        |
| SonarQube    | `pnpm sonar:scan`                                                                                                                                         | pass — 0 issues / 0 hotspots                    |
| Running app  | the reported steps of the ten bugs in Chromium against magnozy-be of the sibling iteration, before (main) and after                                       | pass — all ten                                  |
| Phone width  | 375 px: the list, the waiting report, the report, the hold note                                                                                           | pass — nothing scrolls sideways                 |

## Runs that failed, and why

- SonarQube, first run: the hold note was a `div` with the status role; it is an `<output>` now.
- The pre-merge verifier, first run: three gaps around a lost answer and a second editor (D18, D19, D22, D23), fixed with tests; its later runs passed, their rare findings fixed too.
- One replay of bug 21 crossed 14:00 UTC, when the hourly check marked the stand-in accounts broken; repeated on fresh accounts.

## Not run here

- Playwright E2E: runs in CI (`e2e-backend.yml`), against magnozy-be's image.
- WebKit and Firefox: the before/after steps ran in Chromium only.
- The Reconnect case of bug 26 in the running app: covered by its tests.
- The lost-answer and two-editor cases in the running app: covered by the hook's and the page's tests.
