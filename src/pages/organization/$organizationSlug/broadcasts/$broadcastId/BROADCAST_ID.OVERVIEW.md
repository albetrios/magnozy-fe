# One broadcast — the report

Route: `/organization/$organizationSlug/broadcasts/$broadcastId` — the report
of a sending or sent broadcast, or of one waiting for chats to open, as a bottom
sheet over the list (900px, up to 92dvh, 340ms slide; full screen on phones),
and the parent of `edit/`. Every role reads it. A draft, scheduled or cancelled
broadcast has no report and returns to the list. The recipient filter lives in the URL
(`recipientFilter`).

The recipients come from `GET /app/broadcasts/{broadcast_id}/recipients`
(`listBroadcastRecipients`, every page), read again whenever the broadcast's
numbers move; the filter and its counts work on those rows. "Open chat" opens
the recipient's conversation (`conversation_id`), or the Inbox searched for
their handle when they have none.

While Instagram stops the sending (`sending_stop`), the shared
`SendingStopNote` sits over the tiles and the chip reads "On hold", unless the
broadcast's own account is paused (D15).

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
