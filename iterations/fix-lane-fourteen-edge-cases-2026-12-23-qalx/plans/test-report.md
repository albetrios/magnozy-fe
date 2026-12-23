# Test report — fix-lane-fourteen-edge-cases-2026-12-23-qalx

How the tests were chosen: by what the change reaches — the builder's edit island and the Audience island — then the project's own health check at Close.

| Run                  | What ran                                                                                                                | Result                                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Rows 1–2             | `automations/$automationId/edit`                                                                                        | green; the two "Save link" tests and the mention-off preview test fail on the old code                                             |
| Row 3 and its review | `$organizationSlug/audience`                                                                                            | 159 tests green; the "picked again on a new day" and "does not read the list being left again" page tests fail without their fixes |
| Close                | `pnpm health` (format, lint, Biome, docs, types, unit tests, build, bundle size, tokens, structure, test ids, agent-os) | every phase passed                                                                                                                 |
| Close                | `pnpm sonar:scan`                                                                                                       | 0 issues, 0 hotspots                                                                                                               |
| Close                | the running app at 1440px and 375px, against magnozy-be on this branch                                                  | every acceptance criterion met                                                                                                     |

Not run locally: the Playwright E2E lane and the visual baselines (no baseline draws the builder's preview reply); the pull request's CI runs them.
