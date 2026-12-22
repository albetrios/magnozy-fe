# Test report — fix-lane-eight-edge-cases-2026-12-21-vkzv (magnozy-fe)

What ran at Close, on `fix/lane-eight-edge-cases` with `origin/main` (`16e5374`) as its base. magnozy-fe has no `iteration:test-report` command, so this report is written by hand, as KICKOFF §8 asks.

## Selection

Every row's colocated tests (each new case failed on the code before its fix), then every test the changed sources reach (`vitest related --run <the 20 changed sources>`), then the static gates. Not the whole unit suite: the owner asked for only the tests the change reaches (D2); the pre-push hook adds its own selection (`test:pre-push`) and CI runs the full lanes. Contract C1 is mocked; Playwright E2E needs magnozy-be on `:3000` and runs in CI (`e2e-backend.yml`).

## Results

| Step             | What                                                                                                                                                                                                                                                                                                   | Result                      |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| Row 1 (#37)      | `edit.mapping.test.ts`                                                                                                                                                                                                                                                                                 | pass                        |
| Row 2 (#48)      | `change-start.model.test.ts`, `TriggerSection.test.tsx`                                                                                                                                                                                                                                                | pass                        |
| Row 3 (#38)      | `EditPage.first-save.test.tsx`, `useBuilderSave.test.tsx`                                                                                                                                                                                                                                              | pass                        |
| Row 4 (#42)      | `useBuilderSave.test.tsx`, `RefCodeSection.test.tsx`, `Field.test.tsx`, `BuilderSheet.test.tsx`, `confirm-panel.test.tsx`                                                                                                                                                                              | pass                        |
| Row 5 (#32, #30) | `notification-link.test.ts`, `NotificationCenter.test.tsx`                                                                                                                                                                                                                                             | pass                        |
| Row 6 (#34)      | `account-theme.test.ts`, `useThemeStore.test.ts`, `user-settings-api.test.ts`, `useSignInWorkspace` tests, `AccountAppearancePanel` tests                                                                                                                                                              | pass                        |
| Related          | `vitest related --run` on every changed source                                                                                                                                                                                                                                                         | 115 files, 937 tests — pass |
| Static           | `type-check`, `lint` (0 errors; the one warning in a changed file — `BuilderSheet` complexity 16 — was on `main` before), `biome:check`, `knip`, `format:check`, `validate:tokens`, `validate:theme-axis`, `validate:structure`, `validate:testids`, `validate:i18n`, `validate:logical`, `sync:check` | pass                        |
| Build            | `build --defaults`, `build:check`, `size` (first-paint JS 250.16 / 250.7 kB, CSS 45.49 / 45.6 kB)                                                                                                                                                                                                      | pass                        |

## Reviews

Two review agents read rows 1–4 and rows 5–6: two major, nine minor and four nits, all fixed (`62c5141`, `2c85f8d`, `f7b25de`, `d49f26b`, `21eb3ee`) — AS-BUILT › Reviewed.
