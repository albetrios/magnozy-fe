# Test report — fix-lane-nine-edge-cases-2026-12-21-xshh (magnozy-fe)

What ran at Close, on the branch with every row and review fix merged. magnozy-fe has no
`iteration:test-report` command, so this report is written by hand, as KICKOFF › Close asks.

## Selection

The owner's lane rule is to run only what the changes reach, never the whole suite ([D36](decisions.md)).
So the Close ran each row's colocated tests as it landed, then every test the changed sources reach
(`vitest related --run <changed sources>`), then the static gates and the build. The full unit suite
runs in PR CI. Playwright E2E needs magnozy-be on `:3000` and runs in CI (`e2e-backend.yml`), not here.
The visual set ran nowhere: no row changes a pinned screen at rest ([D30](decisions.md)).

## Results

| Step                              | What                                                                                                                                                                                 | Result                                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Rows F1–F13                       | each row's colocated tests at its build (AS-BUILT #1–#13)                                                                                                                            | pass                                                                                        |
| Review round 1 (#14, #15)         | `SegmentMenu`, `useAudience`, `AudienceLayout`, `useAudienceAccountSwitch`, `AudienceTable`, `PhoneSelect`, `Composer`, `refused-replies` tests                                      | pass                                                                                        |
| Review round 2 (#16)              | the reached set after `3e0acad`, `b0748fe`, `c56114b`, `d1ccadf`                                                                                                                     | pass — 248 files / 1,146 tests                                                              |
| Pre-merge review fixes (#17, #18) | the inbox set (10 files / 105 tests) and the audience set (38 files / 175 tests)                                                                                                     | pass                                                                                        |
| Pre-merge verifier                | `vitest related` on the 33 changed sources at that point, plus the 23 planned-proof files run one by one                                                                             | pass — 119 files / 776 tests; 23 files / 146 tests                                          |
| Final review fixes (#19)          | the reached set of each fix (58, 79, 67 and 80 tests) and of the inbox toast (18 files / 158 tests)                                                                                  | pass                                                                                        |
| Close: reached tests              | `vitest related --run` on all 36 changed sources (`90e1e80`, the final tree)                                                                                                         | pass — 119 files / 797 tests (792 at `a28ef01`, before the final review)                    |
| Static gates                      | `type-check`, `lint` (0 errors), `biome:check`, `format:check`, `validate:tokens`, `validate:theme-axis`, `validate:structure`, `validate:testids`, `validate:logical`, `sync:check` | pass                                                                                        |
| i18n                              | `validate:i18n`, `validate:i18n-parity`                                                                                                                                              | pass                                                                                        |
| Docs                              | `docs:lint` (one table pipe fixed in `5f077ee`), `tsdoc:check`                                                                                                                       | pass                                                                                        |
| Dead code and build               | `knip`, `build --defaults`, `size`                                                                                                                                                   | pass — first paint 249.71 kB of 250.7 kB; second chunk 45.49 kB of 45.6 kB (the final tree) |
| API types                         | `pnpm api:types` from magnozy-be's final branch                                                                                                                                      | unchanged after `3d914ed`                                                                   |
| SonarQube                         | `pnpm sonar:scan`, run again by pre-push                                                                                                                                             | recorded at the push                                                                        |

## Not run here

- The whole unit suite and `pnpm health`. The owner's rule is to run only what the changes reach; PR CI runs both.
- Playwright E2E and the visual set. See Selection.
