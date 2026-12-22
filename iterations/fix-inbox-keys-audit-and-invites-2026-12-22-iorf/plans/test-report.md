# Test report — fix-inbox-keys-audit-and-invites-2026-12-22-iorf (magnozy-fe)

What ran at Close, on `9d8cbf6` with `origin/main` merged in. magnozy-fe has no `iteration:test-report`
command, so this report is written by hand, as KICKOFF asks.

## Results

| Step                          | What                                                                                                                                                      | Result                                           |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Rows 1–6                      | each row's colocated tests; every bug has cases that fail on the old code (`AS-BUILT.md`)                                                                 | pass                                             |
| Review and verification fixes | the inbox, tenancy, uploads, API-key and Settings tests                                                                                                   | pass — 446 tests, then 295 after the last change |
| Full gate                     | `pnpm health` (format, ESLint, Biome, docs, types, the whole unit suite, build, first-load size, env, i18n, tokens, theme, test ids, structure, agent-os) | pass — All checks passed, on the third run       |
| SonarQube                     | `pnpm sonar:scan`                                                                                                                                         | pass — 0 issues / 0 hotspots                     |
| Running app                   | the reported steps of bugs 11, 12, 13, 14, 34 and 35 in Chromium against the local magnozy-be; 12 and 35 again on `9d8cbf6`                               | pass                                             |

## Runs that failed, and why

- First `pnpm health`: `OrganizationIntegrationsPanel.test.tsx` mocked the API-key hooks without the new
  "Turn on" one, and `docs/reference/data-mutations.md` named a library hook as if it were ours.
- Its size check: the first load was 738 B over 250.7 kB. Fixed by moving code off it (D22), now 250.65 kB.

## Not run here

- Playwright E2E: runs in CI (`e2e-backend.yml`), against magnozy-be's image.
- WebKit and Firefox: the before/after steps ran in Chromium only.
