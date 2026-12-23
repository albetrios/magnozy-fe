# fix-broadcasts-page-request-limit-2026-12-23-qoag — acceptance

Checked at Close, 2026-12-23, in Chromium against magnozy-be's `main` (`40193546`) and by the tests of `useBroadcasts.test.tsx`.

| #   | Criterion                                                                     | Row  | Result | Evidence                                                                                                                                                   |
| --- | ----------------------------------------------------------------------------- | ---- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC1 | At most 65 broadcast reads a minute, none refused                             | 1, 2 | met    | Test: "stays far below the request limit" (120 before). Live, 80 seconds with a report open: 104 requests, 0 refused; `main`, without a report: 169 and 39 |
| AC2 | A started broadcast moves between the counts within a poll                    | 1    | met    | Test: "moves a broadcast that starts"                                                                                                                      |
| AC3 | "People reached" never dips on a cancel, a colleague's too                    | 2    | met    | Test: "keeps the people reached"; live: 6 before and after                                                                                                 |
| AC4 | A late message counts within 15 seconds while another broadcast is on its way | 2    | met    | The same test, which fails with a 60-second read                                                                                                           |
| AC5 | List, live check, stop note and sent numbers every 5 seconds                  | 1, 2 | met    | Test: 12 reads of each in a minute; live: 16 in 80 seconds                                                                                                 |
