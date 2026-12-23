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
  (`useAutomationStatusActions`; the current account is the shared `useChannelAccounts`), used by the child routes too.

## Data

`GET /app/automations?channel_account_id=` (all pages; status, health and search filter on the
client so the counts stay exact), `GET /app/health/problems?state=open`,
`GET /app/social/channel-accounts?channel=instagram`. Writes: go-live, pause (keep / cancel),
delete + Undo (restore, 7s), duplicate, failed-messages retry, and "Answer missed comments".

**Stopped** is one rule everywhere (`displayStatusOf`): a live automation whose health is `stopped`, or
that stopped by itself (`stopped_reason`). The pill, the filter, the counts and the hero use it, and the
hero counts as answering only what is live and not stopped (#32). A refused-text stop also becomes a
`text_refused` problem made here (`withTextRefusals`), with "Edit message" in the strip and in the
builder's Problems card, in place of its delivery problems: a retry cannot help it (#25).
Paused and still refused, it does not resume: the row and the builder say why and open its messages.
"Messages failing" offers "Retry failed" only when a reason in `shared/problem-why.ts` is one a retry
helps, else "Open".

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
