# Test report — fix-inbox-truth-and-handover-2026-12-23-tmjn

How the tests were chosen: by what the change reaches — the inbox island — then the project's own health check at Close, on the branch merged with `main` (`91831be`).

| Run              | What ran                                                                                                  | Result                                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Rows 1–2         | the inbox's list wording and send tests                                                                   | 5 failed on the old code, green after                                                                  |
| After the review | `useInbox.test.tsx`                                                                                       | the "keeps a sent file in the chat while the next one waits" test fails without the fix, green with it |
| After the audit  | the photo and message log tests                                                                           | the two new tests fail without the fix, 76 green with it                                               |
| Review           | the inbox folder, by the independent verifier                                                             | 25 files, 353 tests, green; undoing any of the three behaviours fails a test                           |
| Close            | `pnpm health`                                                                                             | every phase passed                                                                                     |
| Close            | `pnpm sonar:scan`                                                                                         | 0 issues, 0 hotspots                                                                                   |
| Close            | the running website at 1280 and 390 pixels against magnozy-be's branch, before the last merge from `main` | bugs 2 and 3 met, no console errors                                                                    |

`pnpm health` and `pnpm sonar:scan` ran on `25e6456`, merged with `main` `7e31e71`. After it came `018c3e8` (the larger view of a photo that comes back): its test fails without the fix, and the inbox's 356 tests are green with it; the push ran the pre-push checks on it.

`pnpm test:visual` against the running website: 24 pictures match, 4 differ — the sign-in and the paused workspace page, light and dark. The same 4 differ on `main` on this machine, by the same pixel counts, so they are not from this change; no baseline draws the inbox and none was updated.

Not run locally: the rest of the Playwright E2E lane; the pull request's CI runs it.
