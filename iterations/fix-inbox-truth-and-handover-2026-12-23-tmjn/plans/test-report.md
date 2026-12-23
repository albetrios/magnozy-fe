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

Still to run before the freeze: `pnpm test:visual`.
