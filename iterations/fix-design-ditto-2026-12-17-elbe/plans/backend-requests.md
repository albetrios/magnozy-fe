# Backend requests — fix-design-ditto-2026-12-17-elbe

| #   | Request                                                                                                                              | Why                                                                 | Route                                                      | Status                           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------- |
| BR1 | Add `target_instagram_media_id` (string or null) to each row of `GET /api/v1/app/automations`, as the detail response already has it | Automation rows show the picked post's thumbnail (D6, BRIEF item 6) | `GET /api/v1/app/automations` — additive field, same major | open — sibling magnozy-be change |
