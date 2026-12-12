# `pages/organization/$organizationSlug/audience` — Audience

Route: `/organization/$organizationSlug/audience` (+ the contact drawer). Everyone on
the active Instagram account who talked to an automation: filter, tag, export and
open contacts (launch iteration row L32, the drop's audience spec).

A **layout** island: the tools, the active filter chips and the table stay
mounted; the contact opens as the child route `$contactId/`, a drawer over the
table. The account is this device's pick for the workspace (D26), else the first
connected one.

URL state (`audience.search.ts`): `q` (sent from 3 characters), `tag`, `sort`
(`recent` · `newest` · `username`) and `page` — the keyset cursor the list starts
at, so a shared link reopens the same slice; the table loads more in place.
Page state: the filter rules, the column set and the selection (the table's
own). Deleting waits out the 7,000ms Undo toast before the erase goes (D34).

## Files

| File                                | Responsibility                                                  |
| ----------------------------------- | --------------------------------------------------------------- |
| `audience.route.tsx`                | Route marker — exports `Component` rendering `AudienceLayout`.  |
| `audience.manifest.ts`              | Manifest — `kind: 'layout'`, `contact:read`, nav `audience`.    |
| `audience.constants.ts`             | Namespace, key paths, test ids.                                 |
| `audience.search.ts`                | `q` / `tag` / `sort` / `page` schema, `validateAudienceSearch`. |
| `AudienceLayout.tsx`                | Tools, rules, table, dialogs; lends deletions to the drawer.    |
| `components/AudienceToolbar/`       | Tag menu, sort, filter and columns slots, search, export, ⋯.    |
| `components/FilterPopover/`         | The rule list and each rule's fields (two levels).              |
| `components/ActiveRules/`           | The rule chips, Clear all.                                      |
| `components/ColumnsPicker/`         | Tick to show a column; Reset.                                   |
| `components/AudienceTable/`         | Columns and the shared DataTable with its bulk bar.             |
| `components/BulkTagDialog/`         | Add or remove one tag on the selection.                         |
| `components/ManageTagsDialog/`      | Colour, rename, merge, delete; add a tag (fixture).             |
| `components/CreatePropertyDialog/`  | Name, type, options of a custom property.                       |
| `shared/components/ChoiceChips/`    | One-of-many chips (a radio group).                              |
| `shared/audience-contracts.ts`      | Zod wire shapes and forms.                                      |
| `shared/audience-api.ts`            | Fetchers over `apiClient` (family-private).                     |
| `shared/audience-filters.ts`        | Rules → list query params.                                      |
| `shared/audience-rule-label.ts`     | A rule's chip label.                                            |
| `shared/audience-tags.ts`           | Tag colours → tones, tag normalising.                           |
| `shared/audience-query-keys.ts`     | Org- and account-scoped query keys.                             |
| `shared/audience-links.ts`          | Hrefs for the table, a contact and its chat.                    |
| `shared/components/TagChip/`        | A tag in its tone.                                              |
| `shared/hooks/useAudience/`         | Queries and writes (bulk, export, tags, properties).            |
| `shared/hooks/useAudienceSearch/`   | Reads and replaces the URL search.                              |
| `shared/hooks/useDeferredDeletion/` | Hide now, erase after the Undo window (D34).                    |
| `shared/hooks/useAudienceActions/`  | Context: the page's deletions and account for the drawer.       |

## Fixtures

`createContactTag` in `shared/audience-api.ts` — `REPLACE_WITH_API: POST /api/v1/app/contact-tags`.

## Test ids

`audience-page`, `audience-toolbar`, `audience-search`, `audience-filter`, `audience-columns`,
`audience-export`, `audience-more`, `audience-rules`, `audience-rule-<kind>`, `audience-table-row`,
`audience-tags-dialog`, `audience-property-dialog`, `audience-bulk-tag-dialog`.
