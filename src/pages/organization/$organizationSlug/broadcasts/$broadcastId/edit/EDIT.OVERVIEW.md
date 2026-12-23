# Edit broadcast

Route: `/organization/$organizationSlug/broadcasts/$broadcastId/edit` — the
editor sheet over the list for a draft, scheduled or waiting broadcast.
magnozy-be edits drafts only, so saving a scheduled one cancels it and keeps
its values as a fresh draft ("Save draft takes it off the schedule").
A draft's save sends the `updated_at` it was built on as `expected_updated_at`,
so a save another tab made meanwhile is refused with `409 record_changed` (the
"Someone else saved this meanwhile" toast) instead of being overwritten, and
the next opening reads the broadcast again.
The loading sheet stands until the broadcast is read afresh; a cached copy never
opens the editor. When the scheduled one starts, or is cancelled, replaced or
deleted while the editor is open, the editor stays with the typed words, its
footer says so and only Save draft is left.
The scheduled date and time are read and shown in the zone chosen in Appearance (this device's on
automatic), as on every other screen (bug 2).

| Path               | What                                                                   |
| ------------------ | ---------------------------------------------------------------------- |
| `edit.manifest.ts` | Leaf manifest (`automation:read`; the sheet gates writers).            |
| `edit.route.tsx`   | Lazy route component.                                                  |
| `EditPage.tsx`     | Loads the broadcast; a sent one opens its report, a gone one the list. |

The editor is the family's `../../shared/components/BroadcastEditor/`.
