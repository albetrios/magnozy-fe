# One broadcast

Route: `/organization/$organizationSlug/broadcasts/$broadcastId` — the parent
of `edit/` (the editor sheet). Every role reads it.

| Path                       | What                                    |
| -------------------------- | --------------------------------------- |
| `broadcast-id.manifest.ts` | Layout manifest (`automation:read`).    |
| `broadcast-id.route.tsx`   | Lazy route component.                   |
| `BroadcastIdLayout.tsx`    | The outlet for `edit/`.                 |
| `edit/`                    | The editor on a draft or scheduled one. |
