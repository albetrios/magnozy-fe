# Edit broadcast

Route: `/organization/$organizationSlug/broadcasts/$broadcastId/edit` — the
editor sheet over the list for a draft, scheduled or waiting broadcast.
magnozy-be edits drafts only, so saving a scheduled one cancels it and keeps
its values as a fresh draft ("Save draft takes it off the schedule").

| Path               | What                                                                   |
| ------------------ | ---------------------------------------------------------------------- |
| `edit.manifest.ts` | Leaf manifest (`automation:read`; the sheet gates writers).            |
| `edit.route.tsx`   | Lazy route component.                                                  |
| `EditPage.tsx`     | Loads the broadcast; a sent one opens its report, a gone one the list. |

The editor is the family's `../../shared/components/BroadcastEditor/`.
