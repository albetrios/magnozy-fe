# fix-partly-fixed-bugs-final-2026-12-23-ffur — as built

What was built, row by row, against [`KICKOFF.md`](KICKOFF.md). 2026-12-23. Lite; the owner's prompts are the go. Main (with fe#95) was merged in before the Close.

## Rows

| #   | Ledger row    | Actually built                                                                                                                                                                                                                                                             | Difference                                                                                                                      | Decision     |
| --- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1   | Bug 62        | `useInboxChangesPolling` marks every cached list, chat and message log out of date when the Inbox opens or the workspace changes, and polls from the server's own cursor, kept per workspace. 13 tests in `useInbox.reopen.test.tsx` (12 failed before)                    | The chat page keeps a cached chat, and the reply being typed, when a refresh fails (found at the review)                        | D3, D10, D11 |
| 2   | Bug 30        | `src/shared/tenancy/short-links.ts`: one table and one rule, loaded only by the no-match route, and shared with the bell. 41 route tests (32 failed before); checked in a browser, signed out too                                                                          | The bell's `/settings/members` link, which led to a 404, now opens Settings › Members                                           | D4, D5       |
| 3   | Bug 35        | The website was already right: tests now cover all 11 starts without a hello and the 5 with one                                                                                                                                                                            | none                                                                                                                            | D6           |
| 4   | Bug 51        | Checked: no website text or code names the export's columns                                                                                                                                                                                                                | none                                                                                                                            | —            |
| 5   | Round 3 bug 5 | One named layer scale (`--z-index-*` in `src/index.css`) and a policy test that refuses a raw number. On a phone every photo, video, sticker, post, reel and story opens in a sheet above the chat; ×, Back and Esc close it. Playwright spec at 390x844 and 768 (8 tests) | The "Send again?" confirm and the ⌘K palette were behind the chat too; single photos, stories and posts opened nothing on a tap | D7, D9       |
| 6   | Close         | `pnpm health`: every phase, every test and the build. One finding fixed (an export left unused)                                                                                                                                                                            | The first-load limits went up by 0.3 kB of JS and 0.1 kB of CSS                                                                 | D8           |

## Overlays inside a phone's chat (390x844)

| Overlay                                                                      | Result                                                     |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Photo, video, sticker or GIF, shared post, reel, story: the bigger view      | on top                                                     |
| Header menu, attach menu, "Send again?" confirm, toast, ⌘K palette, Settings | on top                                                     |
| Tooltips                                                                     | hidden below 768px by design, as before                    |
| Message menu, reaction picker, emoji picker                                  | do not exist in the app: a message has only a heart button |

## Follow-ups (not built)

- A sticker or GIF that Instagram sends as a type other than image or video is not drawn in the chat, as before.

## Standing deviations

none
