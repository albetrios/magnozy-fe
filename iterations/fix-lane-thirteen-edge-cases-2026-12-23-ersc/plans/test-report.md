# Test report — fix-lane-thirteen-edge-cases-2026-12-23-ersc (magnozy-fe)

What ran at Close on `fix/lane-thirteen-edge-cases`, against `main` `57580ae`. magnozy-fe has no `iteration:test-report` command, so this report is written by hand.

## Selection

`pnpm test:select --run` chose **everything**: the eleven `automations`, `automationBuilder` and `layout` locale files are on its escalation list. The rows ran their own family first (`A` and the shell), each green before its commit.

## Results

| Step                                | What                                                                                                                                                                                                    | Result                                                                                                                                                                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The selected tests                  | `pnpm test:select --run` at `be16f4a` (rows 1–4)                                                                                                                                                        | pass — 971 files, 7,876 tests                                                                                                                                                                                                 |
| After the first-paint trim          | the automations family, the shell, `src/lib/i18n` and `tests/ci` (229 files, 1,579 tests); then the shell, `src/lib/i18n` and `tests/ci` once more after two unused strings went (1,012 tests)          | pass                                                                                                                                                                                                                          |
| New tests against the old behaviour | rows 1 and 4: run before the code (2 and 8 failed); rows 2 and 3: run with the old rule and the old check put back (10 failed)                                                                          | fail as they should                                                                                                                                                                                                           |
| Static design gates                 | `validate:tokens`, `validate:theme-axis`, `validate:structure`, `validate:testids`, `type-check`, `lint` (0 errors)                                                                                     | pass                                                                                                                                                                                                                          |
| Other gates                         | `validate:i18n`, `validate:i18n-parity`, `validate:logical`, `validate:no-bare-intl`, `format:check`, `biome:check`, `docs:lint`, `tsdoc:check`, `knip`, `sync:check`                                   | pass                                                                                                                                                                                                                          |
| Build and size                      | `pnpm build --defaults`, `pnpm size`, `pnpm build:check`                                                                                                                                                | pass — first-paint JS 250.69 kB of 250.7 (the same as `main`), CSS 45.59 of 45.6. The first run was 88 bytes over: the top bar's note now uses two shell strings instead of four, and two unused search-shortcut strings went |
| In the running app                  | Vite with controlled server answers: dates ended and not started, all held back, the account paused (1440px and 375px), the start picker on a plan without the email step, a go-live with a shared word | as the brief asks                                                                                                                                                                                                             |

## Not run here

- Playwright E2E and the visual lane: CI runs them on the pull request. No visual baseline pins the automations list.
- SonarQube: the pre-push hook runs it on the lead's push.
- `pnpm api:types:check`: it needs magnozy-be's finished document (AS-BUILT › Summary).
