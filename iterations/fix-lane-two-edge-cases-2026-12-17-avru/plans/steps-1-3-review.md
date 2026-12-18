# Steps 1–3 review — fix-lane-two-edge-cases-2026-12-17-avru

MODE initial (Baseline `none`) · Intake mode brief · gate ✓ (hash `d71d72dfbc84`) · 2026-12-17.
Evidence notation: `FE:` = this repo at `claude/zealous-volta-k363iw` (= `main` `0d2ce09`), `BE:` = magnozy-be at `main` `1c7a6a3`,
`md:<file>:<line>` = the launch intake carried as the current screen specs (`iterations/launch-2026-12-12-ntwn/intake-files/`).

## Step 1 — Coverage matrix

| File                             | Read fully?                                              | Kind                                                       | Owns                                         | In plan at |
| -------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------- | ---------- |
| `intake-files/BRIEF.md`          | yes                                                      | the change list (2 items, rules, acceptance, out of scope) | everything in this iteration                 | rows 1–4   |
| launch `connect-instagram.md`    | Intro stage section (md:connect-instagram.md:37–52, 182) | current spec of the connect sheet                          | intro anatomy, first-time lead and box title | row 1      |
| launch `workspace-invitation.md` | States table (md:workspace-invitation.md:124)            | current spec of the invite page                            | invalid-token state                          | row 2      |

Findings:

- The spec already has first-time copy for the lead ("Connect the Instagram accounts you want magnozy to answer for. It takes about a minute.") and the box title ("Share accounts from Meta") — md:connect-instagram.md:44 — but the build speaks only the "more" copy (`FE:src/shared/channel-connect/components/IntroStage/IntroStage.tsx:31–35`, "H:6744").
- The spec's h2 is always "Add another Instagram account" (md:connect-instagram.md:44, 182); the brief asks for a first-account title when there is none.
- "No limit on your plan" is true: the server has no connected-account limit (`BE:iterations/change-flowdm-no-limits-2026-12-08-rmdc/intake-files/BRIEF.md:19`, its D2; `BE:src/domains/billing/sub-domains/entitlement/entitlement.serializer.ts:45` — `limits` answers usage only).

## Step 2 — Delta

`n/a — initial`. BRIEF.md is the whole change list, read against the current code below.

## Step 3 — Reconcile

| #   | Brief item                            | Current code                                                                                                                   | Verdict                                                                                                                                  | Evidence                                                                                                                                                           |
| --- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | First-account copy at 0 accounts      | Title, lead and box title are always the add-another copy; the count line reads "0 accounts connected · no limit on your plan" | build: a `connectedCount === 0` branch with first-account keys; the count line at 0 reads "No accounts connected yet"                    | `FE:IntroStage.tsx:47–49, 65, 109`; `FE:src/locales/en/connect.json:12, 19–22`                                                                                     |
| 1a  | Count known only after the list loads | `connectedCount` is `useChannelAccounts().accounts…length`, 0 while the list is pending                                        | build: pass the count only once the list has loaded; while unknown the sheet keeps today's copy and hides the count line                 | `FE:src/pages/organization/$organizationSlug/connect/ConnectPage.tsx:44–46`; `FE:src/shared/hooks/useChannelAccounts/useChannelAccounts.ts:48`                     |
| 1b  | "No limit" claim                      | The server has no account cap                                                                                                  | keep "no limit" for 1+ accounts                                                                                                          | Step 1 findings                                                                                                                                                    |
| 2   | One preview call for a broken link    | The hook's own `retry` retries every error except a 404, so a 400 (malformed id) is asked 3 times                              | build: remove the hook's `retry`; the app default (`queryClient.ts`) never retries a 4xx and retries a 5xx or a dropped connection twice | `FE:src/pages/invite/hooks/useInvitationPreview/useInvitationPreview.ts:22–23`; `FE:src/core/http/queryClient.ts:89–95`; `FE:src/shared/errors/HttpError.ts:70–72` |

Rebuild-forcing facts (popup shape, mobile behaviour, conditional sequence, table-vs-card): unchanged for both screens — copy and a query option only.
