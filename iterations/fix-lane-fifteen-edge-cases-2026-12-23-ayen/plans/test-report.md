# Test report — fix-lane-fifteen-edge-cases-2026-12-23-ayen (magnozy-fe)

What ran at Close, on `34e56b6`. magnozy-fe has no `iteration:test-report` command, so this report is written by hand.

## Results

| Step          | What                                                                                                                                                | Result                       |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Rows 1–6      | each row's colocated tests; every bug has cases that fail on the old code (`AS-BUILT.md`)                                                           | pass                         |
| Review fixes  | a failing test first for each finding, then `pnpm test:select --run`, which escalated to everything because locale files changed                    | pass — 7,940 tests           |
| Full gate     | `pnpm health` (format, ESLint, Biome, docs, types, the unit suite, build, first-load size, env, i18n, tokens, theme, test ids, structure, agent-os) | pass — All checks passed     |
| SonarQube     | `pnpm sonar:scan`                                                                                                                                   | pass — 0 issues / 0 hotspots |
| Browser tests | `automations.e2e.test.ts` and `onboarding.e2e.test.ts` in Chromium, against this lane's magnozy-be                                                  | pass — 9 of 9                |
| Running app   | a stopped automation in the list and the editor, with the reasons as magnozy-be serves them, at 1440px and 375px                                    | pass                         |

## Not run here

- The visual baseline set and the other Playwright files: they run in CI, against magnozy-be's image.
- WebKit and Firefox; anything against the real Instagram.
