# Edit broadcast

Route: `/organization/$organizationSlug/broadcasts/$broadcastId/edit` — the
editor sheet over the list for a draft, scheduled or waiting broadcast.
magnozy-be edits drafts only, so a scheduled one's values are saved as a fresh
draft first. Save draft then takes the old one off the schedule, only if it has
not started; Send names it in the draft's own send, which replaces it in one
step. Whatever is refused, the old one stays scheduled (bug 16).
A draft's save sends the `updated_at` it was built on as `expected_updated_at`,
so a save another tab made meanwhile is refused with `409 record_changed` (the
"Someone else saved this meanwhile" toast) instead of being overwritten, and
the next opening reads the broadcast again.
The loading sheet stands until the broadcast is read afresh; a cached copy never
opens the editor. Once open, the editor stays with the typed words whatever
someone else does to the broadcast: when it starts, or is cancelled, replaced or
deleted, or a draft is scheduled, the footer says so and only Save draft is left.
The scheduled date and time are read and shown in the zone chosen in Appearance (this device's on
automatic), as on every other screen (bug 2).

| Path               | What                                                                   |
| ------------------ | ---------------------------------------------------------------------- |
| `edit.manifest.ts` | Leaf manifest (`automation:read`; the sheet gates writers).            |
| `edit.route.tsx`   | Lazy route component.                                                  |
| `EditPage.tsx`     | Loads the broadcast; a sent one opens its report, a gone one the list. |

The editor is the family's `../../shared/components/BroadcastEditor/`.
