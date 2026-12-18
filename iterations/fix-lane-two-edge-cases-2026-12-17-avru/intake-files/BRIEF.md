# Brief — Lane 2 of the edge-case bug run (website): a first-account Connect Instagram screen and one server call for a broken invite link

Source: the "Magnozy Edge-Case Bugs" page, an edge-case test run against the test copy on 16 Dec 2026 (55 bugs). Lane 2 holds ten bugs: two on the website, fixed here (#1, #2), and eight on the server, fixed in magnozy-be's own iteration `fix-lane-two-edge-cases-2026-12-17-nrvy`. Bugs #3, #4 and #18 were dropped by the owner as not bugs.

## What changes

1. **Connect Instagram speaks to a workspace with no account yet (#1).** When the workspace has no Instagram account, the Connect Instagram sheet says "Connect your first Instagram account" — its title, lead and box title speak the first-account copy — and the count line says "No accounts connected yet". With one account or more it keeps today's "Add another Instagram account" copy and the "N accounts connected · no limit on your plan" line. The "no limit" stays: the server has had no connected-account limit on any plan since change-flowdm-no-limits (its D2), so a "0 of 1" counter would be false.
2. **A broken invite link asks the server once (#2).** The invite page's preview call follows the app's own retry rule: an answer in the 4xx range (a malformed id, an unknown invitation, a wrong token) is final and is not asked again, so "link not valid" shows at once; a dropped connection or a 5xx is still retried as everywhere else.

## Why

#1: every new user who skips the Instagram step and presses Go live reads "Add another Instagram account" and "0 accounts connected" — wrong for a workspace with none. #2: a broken link made three preview calls (the page's own rule retried everything but a 404), so the message came late and the server got two extra calls.

## Affected screens, entities and routes

- Screens: Connect Instagram (intro stage of the connect sheet), Workspace invitation.
- Entities: channel account (count only), membership invitation (preview).
- Routes: none changed — `GET` of the channel accounts list and `POST /tenancy/membership-invitations/{membership_invitation_id}/preview` are read as today.

## Rules

- Every new string is an i18n key, in every locale the app ships.
- The first-account copy shows only when the account list has loaded and holds no live (not revoked) account; while it loads, the sheet keeps today's copy.
- No second retry rule: the invite preview reuses the app's default query retry (`src/core/http/queryClient.ts`).

## Acceptance criteria

- [ ] With 0 live accounts the Connect Instagram sheet shows "Connect your first Instagram account" and "No accounts connected yet"; with 1+ it shows "Add another Instagram account" and "N accounts connected · no limit on your plan" (#1).
- [ ] Opening an invite link the server answers with a 4xx makes exactly one preview call and shows the invalid-link state; a 5xx is still retried (#2).

## Out of scope

- Every server bug of the run (magnozy-be's iterations), and every other lane's website bugs.
- Any plan or pricing copy: the account count has no limit on any plan.
- Bugs #3, #4 and #18, dropped by the owner.
