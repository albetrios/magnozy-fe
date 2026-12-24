# Test report — fix-broadcasts-page-request-limit-2026-12-23-qoag (magnozy-fe)

| Step        | What                                                                        | Result                                                                |
| ----------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Rows 1–2    | `useBroadcasts.test.tsx`; the budget test fails on the old code (120 reads) | pass — 16 of 16                                                       |
| Review      | The independent verifier, twice                                             | pass — its major finding fixed (D6), one minor kept as on `main` (D7) |
| Full gate   | `pnpm health`                                                               | pass                                                                  |
| Running app | The 80-second measurement; bugs 17, 18 and 21 repeated                      | pass                                                                  |

## Runs that failed, and why

- Two replays of bugs 18 and 21 were cut off by the script's own time limit; repeated with a longer one.

## Not run here

- Playwright E2E: runs in CI. WebKit and Firefox: the running app was checked in Chromium only.
