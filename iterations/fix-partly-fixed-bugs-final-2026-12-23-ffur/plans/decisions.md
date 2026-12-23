# Decisions — fix-partly-fixed-bugs-final-2026-12-23-ffur

The contract is decided in magnozy-be's sibling plan. Add-only.

| #   | Date       | Kind  | Question                                              | Decision                                                                                                                                                                                            |
| --- | ---------- | ----- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | 2026-12-23 | RED   | Scope                                                 | The five round 2 bugs, then round 3 bug 5 on the same branch, without breaking bug 62 (owner)                                                                                                       |
| D2  | 2026-12-23 | RED   | Pull request and merge                                | Push `fix/r2-partly-final`; no pull request, no merge (owner's later message)                                                                                                                       |
| D3  | 2026-12-23 | AMBER | Bug 62 — how the list catches up                      | Opening the Inbox marks every cached list, chat and message log out of date; the changes check starts from the server's own cursor, never the browser's clock                                       |
| D4  | 2026-12-23 | AMBER | Bug 30 — where the links live                         | One table and one resolver (`src/shared/tenancy/short-links.ts`), called by the existing no-match route and by the notification bell; no new routes. With no workspace the link goes where `/` goes |
| D5  | 2026-12-23 | AMBER | Bug 30 — a short link with more path than it ever had | `/health/anything`, `/billing/invoices` stay "Page not found"                                                                                                                                       |
| D6  | 2026-12-23 | AMBER | Bug 35 — which starts have the step                   | `HELLO_TRIGGERS`: comment, mention, live_comment, ad_comment, dm_keyword; the server's allow list names the same five                                                                               |
