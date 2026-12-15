# `pages/organization/$organizationSlug/audience/$contactId` — Contact detail

Route: `/organization/$organizationSlug/audience/$contactId`. One contact as a
URL-driven drawer over the audience table (launch iteration row L33, the drop's
contact-detail spec): a right drawer from 768px that slides in over 260ms, a
76dvh bottom sheet on phones that drags to the full height. Closing goes back
to the table with its search; a contact that is gone closes it with a toast.

Writers change tags, custom properties, the note (autosave, at most 2,000
characters) and the automations switch; viewers read. "Delete contact" (needs
`contact:delete`) confirms, closes the drawer and hands the erase to the
audience page, which holds it behind the 7,000ms Undo toast (D34) — magnozy-be
cannot undo a delete.

## Files

| File                            | Responsibility                                              |
| ------------------------------- | ----------------------------------------------------------- |
| `contact-id.route.tsx`          | Route marker — exports `Component` rendering `ContactPage`. |
| `contact-id.manifest.ts`        | Manifest — leaf, `contact:read`, test id `contact-drawer`.  |
| `contact-id.constants.ts`       | Test ids and the note's autosave delay.                     |
| `ContactPage.tsx`               | The drawer: load, missing-contact close, sections.          |
| `components/ContactHeader/`     | Avatar, handle (the title), name and followers.             |
| `components/ContactDetails/`    | Relationship pills; email and phone with Copy.              |
| `components/ContactTags/`       | Tag chips with remove; add a tag.                           |
| `components/ContactProperties/` | One field per custom property.                              |
| `components/ContactActivity/`   | Source, first and last activity, flow; four stat tiles.     |
| `components/ContactNote/`       | The private note, autosaved.                                |
| `components/ContactActions/`    | Open chat in Inbox; Delete contact with its confirm.        |
| `components/ContactSection/`    | The card section frame with its mono heading.               |

## Test ids

`contact-drawer`, `contact-note`, `contact-tag-input`, `contact-tag-add`, `contact-tag-remove-<tag>`,
`contact-property-<key>`, `contact-copy-email`, `contact-copy-phone`, `contact-paused`,
`contact-open-chat`, `contact-delete`.
