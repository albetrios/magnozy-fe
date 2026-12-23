# Broadcasts

Route: `/organization/$organizationSlug/broadcasts`. Every role reads the list
(`automation:read`); writers (`automation:update`) create, edit, cancel and
delete. Viewers see a read-only banner and no actions. While the active
account is paused, a note under the hero says no broadcast goes out from it
(writers are also told to resume it in Settings), and nothing polls. The send
confirm says so too while the broadcast's own account (the editor's
`accountId`, not the device's current pick) is paused (D9).

When Instagram stops the sending, a note in the same place says why and when it
goes on (`sending_stop` of the broadcasts on their way, from the live check's
own read, so it comes and goes with the 5-second poll), and the card's chip
reads "On hold" in place of "Sending" or "Waiting for chats" (D15). A stop only
a reconnect ends offers Reconnect, over the connect sheet and back here, to
those who may (`channel-account:manage`); other writers are told to ask an
Admin, viewers read the reason alone. The pause comes first: while the account
is paused only its own note shows.

The active Instagram account's broadcasts, one card each: a tilted status
sticker, the name, the status chip, the reach, the audience and timing line,
the live progress while sending and the three numbers once sent or while it
waits for chats. Status and
search live in the URL (`status`, `q`). Sending, Sent and Waiting for chats
cards open the report. The list and the hero read again every 5 seconds
while a broadcast is live (`useBroadcastsLive` over the broadcasts on their
way, `isLive`: sending, waiting for chats, or scheduled to start within the
minute; never while the account is paused), so a finished send or a started
schedule shows without a reload. The status counts and the hero's cancelled broadcasts
rarely change, so they read again when the live check sees a status change, and at the
latest after 20 and 10 seconds: at the poll's pace they took an open page past the 100 requests a minute
magnozy-be allows. When a broadcast the live check saw live
leaves that set (sent or cancelled), every broadcasts read runs once more: the
other polls stop with it, and their last read may predate the finish (#70,
D10). The cancel confirm words its body from the
row as the list has it now. Sent and Cancelled cards also offer Duplicate (a new draft,
`POST …/broadcasts/{broadcast_id}/duplicate`).

One broadcast (`useBroadcast`, the report and the editor) is read on every
opening. A cached report is drawn at once, but only that fresh read decides
where a broadcast belongs, so one that just started never bounces back to the
list. A send or cancel that fails reads every broadcasts query again, and
disconnecting an account or a business in Settings does too (it cancels their
unfinished broadcasts).

Editing a scheduled broadcast sends the change in its place, in one request.
When that one started, or was cancelled, replaced or deleted meanwhile, the
change is kept as a draft, a toast says so and nothing is sent: two people
editing it never send two copies. So is the change to a draft someone else
scheduled, sent or cancelled meanwhile: theirs is left alone. A send whose answer was lost is settled by
the next press before anything is saved: the same words sent again
report it as sent; other words, or Save draft, become an edit of the broadcast
that went out. Until then the footer says it is not known, and Send stays.

Statuses come from magnozy-be (`draft`, `scheduled`, `sending`,
`waiting_for_chats`, `done`, `cancelled`): `done` reads "Sent" and
`waiting_for_chats` "Waiting for chats" (D35); the Scheduled filter holds both
the scheduled and the waiting ones.

| Path                                     | What                                                                         |
| ---------------------------------------- | ---------------------------------------------------------------------------- |
| `broadcasts.manifest.ts`                 | Layout manifest: `automation:read`, nav `broadcasts`.                        |
| `broadcasts.route.tsx`                   | Lazy route component.                                                        |
| `BroadcastsLayout.tsx`                   | Hero, paused or stop note, tools, cards, confirms; the child routes' outlet. |
| `broadcasts.constants.ts`                | Namespace, key paths and test ids.                                           |
| `broadcasts.search.ts`                   | URL search: `status`, `q`.                                                   |
| `components/BroadcastsHero/`             | Headline runs, delivery note, stickers, viewer banner.                       |
| `components/BroadcastsToolbar/`          | Status menu, search, New broadcast (a floating pill on phones).              |
| `components/BroadcastCard/`              | One card, its lines, progress, numbers and actions.                          |
| `components/BroadcastsEmpty/`            | None yet, empty status, no match.                                            |
| `components/BroadcastConfirms/`          | Cancel and Delete confirms.                                                  |
| `shared/broadcasts-contracts.ts`         | Zod schemas for broadcasts, segments, tags, counts.                          |
| `shared/broadcasts-api.ts`               | magnozy-be calls (list, CRUD, send, cancel, segments, count).                |
| `shared/broadcast-status.ts`             | Filters, tones, actions, the audience trees.                                 |
| `shared/broadcasts-query-keys.ts`        | Query keys (organization, then account).                                     |
| `shared/broadcasts-links.ts`             | Hrefs to the list, editor and report.                                        |
| `shared/components/BroadcastStatusChip/` | The status chip (list and report).                                           |
| `shared/components/SendingStopNote/`     | Why Instagram stopped the sending (list and report).                         |
| `shared/hooks/useBroadcasts/`            | Queries and writes.                                                          |
| `shared/hooks/useBroadcastsSearch/`      | The URL search and its setter.                                               |
