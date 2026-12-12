# New broadcast

Route: `/organization/$organizationSlug/broadcasts/create` — a URL-driven
bottom sheet over the broadcasts list (`../BroadcastsLayout.tsx` draws the
outlet). Closing returns to the list with its `status` and `q`.

| Path                 | What                                                           |
| -------------------- | -------------------------------------------------------------- |
| `create.manifest.ts` | Leaf manifest (`automation:read`; the sheet gates writers).    |
| `create.route.tsx`   | Lazy route component.                                          |
| `CreatePage.tsx`     | The editor on the blank values; viewers get a toast and leave. |

The editor itself is the family's `../shared/components/BroadcastEditor/`
(shared with `../$broadcastId/edit/`).
