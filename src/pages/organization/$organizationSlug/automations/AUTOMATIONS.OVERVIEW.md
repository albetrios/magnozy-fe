# Automations (`/organization/$organizationSlug/automations`)

The app's home (D69): the hero sentence, the problems strip, the control rail (status, health,
sort, search, New automation) and every automation of the current Instagram account as card
rows. Iteration `launch-2026-12-12-ntwn`, ledger row L24.

## Files

- `automations.route.tsx` — lazy `Component`.
- `automations.manifest.ts` — layout island, `automation:read`, nav section `automations`.
- `AutomationsPage.tsx` — data, URL search, confirms and the `<Outlet/>` for child sheets.
- `automations.search.ts` — `status`, `health`, `sort`, `q`, `trigger_type` (defaults absent).
- `automations.model.ts` — pure counts, filters, empty reasons and hero numbers.
- `automations.constants.ts` — i18n keys, test ids, timings (toggle lock 10s, stagger 40ms).
- `components/` — `AutomationRow`, `ControlRail`, `ProblemsBanner`, `AutomationsHero`.
- `shared/` — the family's API, wire contracts, errors, trigger catalog and hooks
  (`useAutomationStatusActions`; `usePlanLocks` over `shared/plan-locks.ts`, the parts the plan leaves off;
  the current account is the shared `useChannelAccounts`), used by the child routes too.

## Data

`GET /app/automations?channel_account_id=` (all pages; status, health and search filter on the
client so the counts stay exact), `GET /app/health/problems?state=open`,
`GET /app/social/channel-accounts?channel=instagram`. Writes: go-live, pause (keep / cancel),
delete + Undo (restore, 7s), duplicate, failed-messages retry, and "Answer missed comments".

**The post a row listens to** comes from magnozy-be's saved posts, never from Instagram: one
`GET /app/social/instagram/accounts/{id}/media?instagram_media_ids=` names every row's post, up to 50
in a request (`shared/hooks/usePickableMedia`, `useMediaPreviews`), however far down the account a post
is. Instagram's picture links end after some days. A post whose link ended (`is_link_expired`), or that
is not saved yet, is asked for once in the background (`POST …/media/refresh` with its ID, at most once
an hour a post) and the rows read again; until then, and for a picture that fails to load, the row keeps
its way-to-start icon. A picked story is looked for in the live stories.

**Is it really answering** is one rule everywhere (`displayStatusOf`, `shared/automation-contracts.ts`).
A live automation is **Stopped** when its health is `stopped` or it stopped by itself (`stopped_reason`),
else "Account paused" (the account's `isPaused`, AU-S1), else "Dates ended" / "Not started" (its dates
against the clock, re-read every minute, AU-L2), else Live. The pill, the filter, the counts, the hero
and the builder's pill and footer hint use it. The hero counts as answering only what is Live and names
how many are stopped (#32); `?status=notAnswering` holds the last three reasons, and Live picked with
every live one held back points to it. While the account is paused the hero says so and links to its
Settings page to resume it (`channel-account:manage`; others are only told); the shell's top bar says it
too (`PausedNote`) and its Automations badge is gone. The Getting started card and both go-live confirms
say it too (`shared/paused-account.ts`): nothing promises answers the pause holds back. After
a go-live, a resume or an Undo the toast says it is on and answers nobody yet, with no confetti. When the page's
own count moves, the top bar's totals are read again.

**Go live from the list** reads the automation first and names what stops it in place of the confirm
("can't go live yet"): what is missing, and a step that is on and the plan leaves off (AU-L3), for a
draft and a paused one alike — magnozy-be refuses both. A failed read offers nothing and says so.

A refused-text stop also becomes a `text_refused` problem made here (`withTextRefusals`), with "Edit
message" in the strip and in the builder's Problems card, in place of its delivery problems: a retry
cannot help it (#25). Paused and still refused, it does not resume: the row and the builder say why and
open its messages. "Messages failing" offers "Retry failed" only when a reason in
`shared/problem-why.ts` is one a retry helps, else "Open".

**Warnings** (AU-T1): magnozy-be answers a go-live, a live save and a restore with `meta.warnings` —
never a refusal: another live automation uses the same word, a changed link name, a private account.
`shared/automation-warnings.ts` reads them and shows them in the server's translated words after the
success toast, in one toast with a line each (a pile of toasts shows only the last). A builder's quiet
save before a go-live shows none: the go-live answers with them.

**Followers in a row** (AU-S3): `summary.has_follow_step` tells a follow step nobody used yet (`0`,
read "0 followers gained") from an automation without one ("—", read "no follow step").

**What the list reads, and when:** the accounts' own answer carries the follower count, and the list's
first page carries the totals, which it hands to the top bar (`automationTotalsQueryKey`), so neither
is asked for twice. The ideas below the list ("Worth adding next") are read after the list. A visit that
starts on an automation's own link loads the builder first and the list behind its scrim after it
(`useWaitsForBuilder`).

**Go live / Resume from a row** first reads `GET /app/automations/{id}` (`getAutomationContent`) and
opens "can't go live yet" instead of the confirm for what magnozy-be would accept: a draft without
words, and a starter message without the link button it promises (`@/shared/app/starter-message.ts`, the
builder's own rule, #16), and a ready-made hello or follow request whose promised link no message
gives (#24). A failed read toasts the error and offers nothing; pressing again reads
again.

**Answer missed comments** (row ⋯ menu, live `comment` / `ad_comment` automations only —
`canAnswerMissedComments`): magnozy-be reads the last 1–7 days (7 by default, Instagram's
messaging window) of comments on the automation's posts again and sends the opening DM to each
matching commenter it has not answered yet, once per person — comments left before it went live
included. The list rows carry no `open_backfill`, so the action first reads
`GET /app/automations/{id}` and, when a read is already queued or reading (going live queues a
7-day one itself), toasts that a check is running instead of opening the confirm. The confirm
(`StatusConfirm`, kind `answerMissed`) picks the days and posts
`POST /app/automations/{id}/backfills` with an `X-Idempotency-Key`; each refusal
(`plan_lacks_feature`, `channel_lacks_feature`, `permission_not_granted`, `automation_not_live`,
`automation_backfill_not_supported`, `automation_backfill_in_progress`) toasts in the list's own
words (`toast.backfillRefused.*`).

## Access

Every member reads. Create / update / delete follow `automation:*` ("Answer missed comments"
needs `automation:update`); a viewer's write attempt
toasts "Viewers can look at automations…". Connect needs `channel-account:manage`.
