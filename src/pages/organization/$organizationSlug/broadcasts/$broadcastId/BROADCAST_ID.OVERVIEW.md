# One broadcast — the report

Route: `/organization/$organizationSlug/broadcasts/$broadcastId` — the report
of a sending or sent broadcast as a bottom sheet over the list (900px, up to
92dvh, 340ms slide; full screen on phones), and the parent of `edit/`. Every
role reads it. A draft, scheduled or cancelled broadcast has no report and
returns to the list. The recipient filter lives in the URL
(`recipientFilter`).

meepzo-be has no recipients route yet: the list is a fixture made from the
broadcast's numbers (`listBroadcastRecipients`, REPLACE_WITH_API), so its
rows have no conversation to open until the route lands.

| Path                          | What                                                  |
| ----------------------------- | ----------------------------------------------------- |
| `broadcast-id.manifest.ts`    | Layout manifest (`automation:read`).                  |
| `broadcast-id.route.tsx`      | Lazy route component.                                 |
| `BroadcastIdLayout.tsx`       | The report, or the outlet when `edit/` is open.       |
| `components/ReportSheet/`     | The sheet: header, live bar, tiles, recipients.       |
| `components/FunnelTiles/`     | Matched · Sent · Skipped · Failed · Replied · Tapped. |
| `components/RecipientFilter/` | The filter menu (phones: a chip row).                 |
| `components/RecipientList/`   | Recipient rows with outcome chips and Open chat.      |
| `edit/`                       | The editor on a draft or scheduled one.               |
