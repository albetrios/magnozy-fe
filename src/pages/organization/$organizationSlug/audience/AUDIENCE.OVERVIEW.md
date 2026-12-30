# `pages/organization/$organizationSlug/audience` — Audience

Route: `/organization/$organizationSlug/audience` (+ the contact drawer). Everyone on
the active Instagram account who talked to an automation: filter, tag, export and
open contacts (launch iteration row L32, the drop's audience spec).

A **layout** island: the tools, the active filter chips and the table stay
mounted; the contact opens as the child route `$contactId/`, a drawer over the
table. The account is this device's pick for the workspace (D26), else the first
connected one.

Export is for Owners and Admins (`contact:export`, magnozy-be's rule): for anyone
else the toolbar's Export and the ⋯ menu's Export explain it in an info toast
(one however often tapped, as is the Viewer's "Save as segment" toast), and
the bulk bar and the phone selection bar leave Export out (lane 9, #53). A member
allowed no bulk action at all (a Viewer: no tag, export or delete) gets no row
checkboxes and no phone Select toggle — nothing to select for (one rule for both,
`canSelectContacts`).

Another Instagram account starts unfiltered: switching the account clears the
filter rules, the URL's `q`, `tag` and `page`, the table's selection and the phone
picks (`usePhoneSelection`) and closes the filter popover, an unsaved segment, the bulk tag and delete dialogs, Manage tags and
New property (`useAudienceAccountSwitch`; lane 9, #54). The Segments menu and
Manage tags are keyed by the account, so a segment rename or delete, or a tag
delete confirm, asked on the last account never acts after the switch. The page reads its search from that hook:
until the URL has caught up it hands back the search without the left account's
`q`, `tag` and `page`, so no read of the new account carries them. The first
account a page resolves keeps the URL, so a shared link keeps its filter.

URL state (`audience.search.ts`): `q` (sent from 3 characters, a leading `@`
not counted — magnozy-be drops it, #57), `tag`, `sort`
(`recent` · `newest` · `username`) and `page` — the keyset cursor the list starts
at, so a shared link reopens the same slice; the table loads more in place.
Page state: the filter rules, the column set and the selection (the table's
own). Deleting one contact waits out the 7,000ms Undo toast before the erase
goes (D34); a bulk delete starts at once — magnozy-be holds it for 10 seconds —
and Undo restores it (B17); the contacts are read again on the queued-job
schedule below once those 10 seconds end
(`useBulkDelete` → `readAfterJob(accountId, BULK_DELETE_GRACE_MS)`). Segments
are `/app/segments` condition trees, read back as rules (one the filter cannot
say is left out). The Segments menu counts
All, Custom filter and each segment with the contacts list's own count for those
rules, without the search or the URL tag — so with no search or URL tag active,
a segment's number is the list it opens (#50). The saved segments are counted
only while the menu is open, and again when it opens over a minute later, each
keeping its last number until the new count answers. Two segments may hold the same
rules: the one picked or just saved stays the shown one (`activeSegment`, Round 5 bug 13). Picking one reads its list
and its count again together (`useReadRulesAgain`), so the list it opens is the
one counted however long the page has been open. A window ("today", "last N
days") is the team's calendar days, counted by magnozy-be in the workspace's time
zone — the browser's clock is never read (Round 4 bug 8). A queued job — a bulk tag, a tag rename, merge or
delete, and a bulk contact delete once its 10-second grace ends — is read again
at 1.5, 3, 6 and 12 seconds: the tags and the list's first page, the pages after
it only if that page moved (`pollFirstPages`; 2 requests a round while the first
page keeps its rows, K + 1 for K loaded pages when it moved). At 24 seconds it is
read in full: every loaded page, the counts, the open contacts (#55). An account
has one schedule at a time, so overlapping jobs share it: a new job's rounds run
from its own start, the pending rounds due before its first stay, and the one
full read runs at the later of its time and the pending one's (a bulk delete's,
after its grace). Each of those writes names
its organization and account in its variables, so the answer's read and the
rounds go to the account the job runs on, even after a switch of either.

A saved segment keeps a tag's name when the tag changes. Manage tags reads which
segments name a tag each time it opens (`useSegmentTags`) and says so before a rename, a
merge or a delete is sent; the rename and merge toasts repeat it from the answer's
`meta.warnings` (Round 5 bug 7).

The "Commented" rule picks from the account's 50 newest saved posts: opening the filter asks Instagram
nothing, and `RefreshPostsButton` beside the choice reads the newest ones in.

## Files

| File                                     | Responsibility                                                  |
| ---------------------------------------- | --------------------------------------------------------------- |
| `audience.route.tsx`                     | Route marker — exports `Component` rendering `AudienceLayout`.  |
| `audience.manifest.ts`                   | Manifest — `kind: 'layout'`, `contact:read`, nav `audience`.    |
| `audience.constants.ts`                  | Namespace, key paths, test ids.                                 |
| `audience.search.ts`                     | `q` / `tag` / `sort` / `page` schema, `validateAudienceSearch`. |
| `AudienceLayout.tsx`                     | Tools, rules, table, dialogs; lends deletions to the drawer.    |
| `components/AudienceToolbar/`            | Tag menu, sort, filter and columns slots, search, export, ⋯.    |
| `components/FilterPopover/`              | The rule list and each rule's fields (two levels).              |
| `components/ActiveRules/`                | The rule chips, Clear all.                                      |
| `components/ColumnsPicker/`              | Tick to show a column; Reset.                                   |
| `components/SegmentMenu/`                | All and the saved segments, counted; save, rename, delete.      |
| `components/AudienceTable/`              | Columns and the shared DataTable with its bulk bar.             |
| `components/PhoneSelect/`                | Phone Select mode: its toggle, the picks, the action bar.       |
| `components/BulkTagDialog/`              | Add or remove one tag on the selection.                         |
| `components/ManageTagsDialog/`           | Colour, rename, merge, delete; names the segments a tag is in.  |
| `components/CreatePropertyDialog/`       | Name, type, options of a custom property.                       |
| `shared/components/ChoiceChips/`         | One-of-many chips (a radio group).                              |
| `shared/audience-contracts.ts`           | Zod wire shapes and forms.                                      |
| `shared/audience-api.ts`                 | Fetchers over `apiClient` (family-private).                     |
| `shared/audience-bulk-actions.ts`        | Which bulk actions a member may take; who may select.           |
| `shared/audience-filters.ts`             | Rules → list query params.                                      |
| `shared/audience-rule-label.ts`          | A rule's chip label.                                            |
| `shared/audience-segments.ts`            | `/app/segments` fetchers; condition trees to and from rules.    |
| `shared/audience-tags.ts`                | Tag normalising (tag colours: `../shared/tag-tones.ts`, D121).  |
| `shared/audience-properties.ts`          | Key (none magnozy-be refuses) and option values, any language.  |
| `shared/audience-query-keys.ts`          | Org- and account-scoped query keys.                             |
| `shared/audience-links.ts`               | Hrefs for the table, a contact and its chat.                    |
| `shared/components/TagChip/`             | A tag in its tone.                                              |
| `shared/hooks/useAudience/`              | Queries and writes (bulk, export, tags, properties).            |
| `shared/hooks/useAudienceSearch/`        | Reads and replaces the URL search.                              |
| `shared/hooks/useAudienceSegments/`      | Saved segments, their list counts; save, rename, delete.        |
| `shared/hooks/useAudienceAccountSwitch/` | Another account starts unfiltered (#54).                        |
| `shared/hooks/useDeferredDeletion/`      | Hide now; erase after the Undo window (D34) or restore (B17).   |
| `shared/hooks/useAudienceActions/`       | Context: the page's deletions and account for the drawer.       |

## Fixtures

None. A username rule reads magnozy-be's `username` list filter (contains) or the
`username` condition (`is`), and "Any automation" is the `automation` condition
without an `automation_id`; segments keep both. "Triggered an automation" is that
condition's `ran` state and "Gave email or phone" its `gave_details` state, both
with the rule's `days` (C1, #52); one saved without `days`, or the old has-email
or has-phone group, reads back as 365 days (every stored run). "Source automation ·
Any automation" is `came_in` · `first_automation` without a `value` (Round 5 bug 12).
"Sent a message" is `active` · `last_direct_message_within_days` (a DM, a story reply or
a button tap) and "Any engagement" `last_message_within_days` (a comment too); a segment
saved as "Sent a message" before the two were apart reads back as "Any engagement", the
people it holds (Round 5 bug 10).

## Test ids

`audience-page`, `audience-toolbar`, `audience-search`, `audience-filter`, `audience-columns`,
`audience-export`, `audience-more`, `audience-rules`, `audience-rule-<kind>`, `audience-table-row`,
`audience-tags-dialog`, `audience-property-dialog`, `audience-bulk-tag-dialog`.
