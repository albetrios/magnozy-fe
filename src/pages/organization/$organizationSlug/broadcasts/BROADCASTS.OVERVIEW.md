# Broadcasts

Route: `/organization/$organizationSlug/broadcasts`. Every role reads the list
(`automation:read`); writers (`automation:update`) create, edit, cancel and
delete. Viewers see a read-only banner and no actions. While the active
account is paused, a note under the hero says no broadcast goes out from it
(writers are also told to resume it in Settings), and nothing polls. The send
confirm says so too while the broadcast's own account (the editor's
`accountId`, not the device's current pick) is paused (D9).

The active Instagram account's broadcasts, one card each: a tilted status
sticker, the name, the status chip, the reach, the audience and timing line,
the live progress while sending and the three numbers once sent. Status and
search live in the URL (`status`, `q`). Sending and Sent cards open the
report. The list, the hero and the status counts read again every 5 seconds
while a broadcast is live (`useBroadcastsLive` over the broadcasts on their
way, `isLive`: sending, waiting for chats, or scheduled to start within the
minute; never while the account is paused), so a finished send or a started
schedule shows without a reload. When a broadcast the live check saw live
leaves that set (sent or cancelled), every broadcasts read runs once more: the
other polls stop with it, and their last read may predate the finish (#70,
D10). The cancel confirm words its body from the
row as the list has it now. Sent and Cancelled cards also offer Duplicate (a new draft,
`POST …/broadcasts/{broadcast_id}/duplicate`).

Statuses come from magnozy-be (`draft`, `scheduled`, `sending`,
`waiting_for_chats`, `done`, `cancelled`): `done` reads "Sent" and
`waiting_for_chats` "Waiting for chats" (D35); the Scheduled filter holds both
the scheduled and the waiting ones.

| Path                                     | What                                                                 |
| ---------------------------------------- | -------------------------------------------------------------------- |
| `broadcasts.manifest.ts`                 | Layout manifest: `automation:read`, nav `broadcasts`.                |
| `broadcasts.route.tsx`                   | Lazy route component.                                                |
| `BroadcastsLayout.tsx`                   | Hero, paused note, tools, cards, confirms; the child routes' outlet. |
| `broadcasts.constants.ts`                | Namespace, key paths and test ids.                                   |
| `broadcasts.search.ts`                   | URL search: `status`, `q`.                                           |
| `components/BroadcastsHero/`             | Headline runs, delivery note, stickers, viewer banner.               |
| `components/BroadcastsToolbar/`          | Status menu, search, New broadcast (a floating pill on phones).      |
| `components/BroadcastCard/`              | One card, its lines, progress, numbers and actions.                  |
| `components/BroadcastsEmpty/`            | None yet, empty status, no match.                                    |
| `components/BroadcastConfirms/`          | Cancel and Delete confirms.                                          |
| `shared/broadcasts-contracts.ts`         | Zod schemas for broadcasts, segments, tags, counts.                  |
| `shared/broadcasts-api.ts`               | magnozy-be calls (list, CRUD, send, cancel, segments, count).        |
| `shared/broadcast-status.ts`             | Filters, tones, actions, the audience trees.                         |
| `shared/broadcasts-query-keys.ts`        | Query keys (organization, then account).                             |
| `shared/broadcasts-links.ts`             | Hrefs to the list, editor and report.                                |
| `shared/components/BroadcastStatusChip/` | The status chip (list and report).                                   |
| `shared/hooks/useBroadcasts/`            | Queries and writes.                                                  |
| `shared/hooks/useBroadcastsSearch/`      | The URL search and its setter.                                       |
