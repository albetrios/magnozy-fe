# Screen: Audience

- Route: /organization/:organizationSlug/audience
- Purpose: Everyone on the active Instagram account who talked to an automation — filter, segment, tag, export and open contacts.
- Entry points: Main nav "Audience"; "View in Audience" from Inbox (opens contact-detail on top); segment links from broadcasts (assumed).
- Exit points: Row click → contact-detail dialog (/audience/:contactId); "Open chat in Inbox" from detail; any main-nav item.
- Access: all roles. Owner/Admin/Editor (`canEdit` = role ≠ Viewer): full. Viewer: can search, filter, use segments, change columns, export, view Manage tags read-only; cannot save/rename/delete segments ("Viewers can use segments but not create them"), create custom properties ("Viewers can't create properties"), bulk tag, delete, recolour/rename/merge/delete tags. "Custom properties" filter group hidden for Viewer when there are none.
- Layout shell: app shell
- Breakpoints: desktop ≥768px (table) · tablet 768–1023px (table, horizontal scroll if columns exceed width) · mobile ≤767px (cards)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Page frame | `data-fw-aud` | max-width 1380px centred | full width | — |
| Toolbar (`role="toolbar"`, aria "Audience tools") | Segment dropdown ("All 9"), Filter icon button (funnel, numeric badge when rules on), Columns icon button (columns), Search (right, `flex:0 1 300px`, min 190px), Export icon button (download), More (⋯) | one row, icon buttons 40×40 radius 12px, 1px `var(--line)` | row 1 search full width; row 2 segment + filter (left), export + ⋯ (right); Columns button hidden (table not shown) | Filter tooltip "Filter" / "Filter · {N} on" |
| Active filters row (`role="group"` aria "Active filters") | rule chips (edit on click, x to remove), "Clear all" link, "+ Save as segment" (dashed, writers only, when rules don't equal a saved segment) | wraps, gap 6px, margin-bottom 12px | wraps | chip: 32px, radius 20px, `var(--pri-soft)` bg, `var(--pri-deep)` text |
| Segment actions bar | "{segment}" + "Rename" + "Delete" + close | inline group | same | shown when segment ⋯ chosen (writers) |
| Mobile header (`data-fw-audmhead`) | "{N} people" + "Select"/"Done" toggle | hidden | shown above cards | — |
| Table card (`data-fw-audcard`) | table, empty state, bulk bar | card bg, 1px border, radius 24px; fills viewport height; table scrolls inside (`overflow:auto`) | cards list, no outer card | — |
| Bulk action bar (`role="region"` aria "Actions for the selected people") | "{N} selected", "Select all {N}"/"Select none", Tag (expands input + top-4 tag chips + "Add tag"/"Remove tag"), Export, Delete, clear (x) | inside card, margin 8px, padding 8px 16px, radius 18px, bg `#1E1730`, white text, fade .18s | fixed floating bar: left/right 12px, bottom `10px + safe-area`, radius 24px, z 52; labels "Export"/"Delete" icon-only | appears when ≥1 selected or select mode on; mobile label "Tap people to select" at 0 |

## Data display

Primitive: table (desktop) / cards (mobile)

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | default visible: [checkbox 52px] · Contact · Contact info · Tags · Follows you · Source automation · Last activity. Hidden by default (enable in Columns): Followers · You follow them · First interaction · In a flow · Messages sent · every custom property (new custom property is appended and switched on) |
| Column widths     | checkbox 52px; Contact `minmax(150px,1.5fr)`; Contact info `minmax(130px,1.3fr)`; Tags `minmax(196px,1.6fr)`; Follows you 124px; Source automation `minmax(110px,1.1fr)`; Last activity 136px; Followers 104px; You follow them 130px; First interaction 132px; In a flow `minmax(120px,1fr)`; Messages sent 124px; custom `minmax(110px,1fr)`. Table min-width = 52 + sum of mins |
| Sortable          | no; fixed default sort by last activity, most recent first |
| Row height        | 60px; rows separated by 1px `var(--line2)`; header sticky, min-height 44px, DM Mono 10.5px 500 uppercase letter-spacing .08em `var(--muted)` |
| Row click         | opens contact-detail (Enter/Space when row focused, `tabindex=0`); on mobile in select mode toggles selection instead |
| Row actions       | none per row (bulk bar only) |
| Selection         | multi; 22×22 checkbox radius 7px (on: `var(--pri)` fill, check 13px; off: 1.5px `var(--faint)` border); header checkbox tri-state (all / mixed → minus icon / none), aria "Select everyone shown". Mobile: "Select" button or long-press 480ms (cancel if moved >8px, vibrate 12ms) |
| Mobile behaviour  | collapse to cards: avatar 40px rotated −5°/+4° alternating, handle + unread dot + last activity (right), display name, meta row: email/phone 14px icon tiles (filled green/blue when shared, struck-out when not), up to 3 tag chips + "+N" chip, or "No tags" |
| Pagination        | none — all rows rendered (assumed — not in prototype: virtualise above 500 rows) |

Cell formats: Contact = avatar 32px + handle (ellipsis) + unread dot + name line; Contact info = 2 lines mail/phone icon 13px + value or "Not shared" (`var(--faint)`), both missing → "Not shared"; Tags = first 2 chips + "+N" (title lists the rest), none → "None"; Yes/No status pills; Source = flow name or "An automation"; In a flow = name or "Not in a flow" (faint); Followers = compact (e.g. "14.8K", assumed fwFollowers); custom empty = "Not set" (faint); times = fwAgo ("8m ago", "2d ago").

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Search | search `#fw-aud-search` | aria "Search audience" | "Search audience" | — | no | none; live per keystroke, case-insensitive match on handle, name, email, phone, tags; clear button refocuses |
| 2 | Filter rule (Engagement: Any engagement, Sent a message, Commented, Clicked a link, First interaction, Gave email or phone, Triggered an automation) | chips + select | "When" chips Today/7 days/30 days/90 days/Custom (default 7 days); Custom → number "In the last how many days" (ph "14"); Clicked/Gave/Triggered add select "Automation" (default "Any automation"); Commented adds select "Post" (default "Any post or reel") | — | — | no | Custom days < 1 or empty treated as 1 |
| 3 | Filter rule (Contact properties) | chips/inputs | Instagram username: Match Contains/Is exactly + "Username" (ph "@jane_doe"); Email: Has one/Doesn't have one/Contains (+ ph "e.g. gmail.com"); Phone: Has one/Doesn't have one; Followers: More than/Less than + number (default 1000); Follows you / You follow them / In a flow: Yes/No; Source automation: select; Tags: Has any of/Has all of/Has none of + tag chips with counts ("No tags yet" if none) | — | — | no | empty value = rule matches everyone |
| 4 | Filter rule (Custom properties) | per type | Number: More than/Less than/Equals/Is set/Is empty + "Value" (ph "0"); Date: After/Before/Is set/Is empty + date; Yes or no: Yes/No; One of a list: select "{name} is"; Text: Contains/Is exactly/Is set/Is empty + "Value" (ph "Type a value") | — | — | no | — |
| 5 | Bulk tag | text | aria "Tag to add to or remove from the selected people" | "Tag, e.g. vip" | — | yes (for Add/Remove) | trimmed, lowercased; empty on Add → toast "Type a tag first"; empty on Remove → "Type the tag to remove"; none have it → "None of them have the tag {tag}" |
| 6 | Custom property Name | text `#fw-prop-name` | "Name" | "e.g. Plan interest" | dialog sub "It shows up as a filter, a column and a field on every contact." | yes | on submit, empty → toast "Give the property a name" |
| 7 | Custom property Type | select | "Type" | — | — | yes | default "Text"; options Text, Number, Yes or no, Date, One of a list |
| 8 | Options (list only) | text `#fw-prop-opts` | "Options" | "Separate with commas, e.g. Starter, Pro, Studio" | parsed into chips preview | yes for list | <2 options → "Add at least two options" |
| 9 | Segment name (shared dialog) | text `#fw-dlg-in` | "Segment name" | — | "Only your team sees segment names." | yes | maxLength 40; empty → "Give it a name first" |
| 10 | Tag rename | text | aria "New name for this tag" | — | — | yes | Enter saves; trimmed, lowercased; empty → "Type a name"; unchanged → closes |

- Error display: toasts only (no inline field errors in prototype).
- Submit: filter popover "Done" (primary) + "Remove filter" (ghost), bottom-right; property dialog "Cancel" / "Create property" right-aligned; segment dialog "Cancel" / "Save segment".
- Loading: none (instant local state). Assumed — not in prototype: primary buttons show 16px spinner and disable while saving.
- Success: rules apply instantly; toasts "Created {name}. It is a column now, and a filter.", "Saved segment: {name}", "Renamed to {name}", "Tagged {N people} as {tag}" (Undo), "Removed {tag} from {N people}" (Undo), "Deleted {label}" (Undo), "{N} contacts exported as a CSV file".
- Dirty-state guard: none.

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | Filter: popover (`role="dialog"` "Filter the audience") anchored under the funnel, width `min(580px, 100vw−40px)`, max-height `min(600px, 100dvh−150px)`, padding 16px, radius 20px, shadow `0 24px 60px var(--shadow)`. Columns: popover 330px, padding 12px. More menu: popover menu. Segment dropdown: popover menu. Manage tags: centered dialog max-width 560px. Create custom property: centered dialog max-width 430px. Confirm (delete contact(s), delete tag, delete segment, save/rename segment): centered alertdialog max-width 450px, radius 28px, padding 28px. |
| Shape (mobile)  | Filter and Columns become bottom sheets (fixed bottom, full width, max-height 84dvh, radius 24px 24px 0 0, grab handle); menus stay popovers; Manage tags / property stay centered dialogs (padding 16px); confirm dialog becomes bottom sheet (radius 28px 28px 0 0, slide-up .28s). |
| Trigger         | funnel button / rule chip click (opens straight to that rule's config) / columns button / ⋯ "More audience actions" / "Manage tags" / "Create custom property" / Delete buttons |
| Size            | see shape row; dialogs max-height `calc(100dvh − 36px)` scroll inside, padding 20px, radius 22px |
| Dismiss         | popovers: scrim click, Esc, toggling trigger; dialogs: overlay click, Esc, Close/Cancel |
| Header          | Filter config: back (chevron-left, "Back to all filters") + 32px icon tile + rule title. Columns: "Columns" + "Reset" link. Manage tags: "Manage tags" + close x (right). Property: "Create custom property" (no close x). Confirm: sticker icon + title 27px. |
| Footer          | Filter: "Remove filter" · "Done" right-aligned. Property: "Cancel" · "Create property". Confirm: secondary ("Keep"/"Cancel") then danger/primary, left-to-right, wrap. |
| Multi-step      | Filter popover: 2 levels (pick rule → configure). Others no. |
| Initial focus   | menus: first item; dialogs: first input (segment name input focused + selected 80ms); confirm: primary button (assumed) |

Filter popover level 1 groups: "Engagement", "Contact properties", "Custom properties" (+ dashed "Create custom property" for writers). Chips 32px radius 20px; chosen rule chip inverted (ink bg).
Columns rows: grip (drag), checkbox (Contact locked "always shown"), label, up/down 32px arrows; hint "Tick to show. Drag, or use the arrows, to reorder."
More menu: "Manage tags" (tag), "Create custom property" (plus, writers), "Export everyone shown" (download).
Manage tags row: chip with count, "{N people}", 8-colour swatch radiogroup (22px circles), "Rename", "Merge into…" select, "Delete" (danger). Viewer: swatches disabled, no actions.

## Multi-step flow

- Steps (ordered): Filter popover only — 1. choose a rule type; 2. configure it.
- **Sequence varies by input?** yes — step 2 fields depend on rule: engagement → When (+ days if Custom) (+ Automation for Clicked/Gave/Triggered) (+ Post for Commented); username → Match + Username; email → Email (+ Contains text if "Contains"); phone → Phone; followers → comparator + number; yes/no rules → Yes/No; source → Automation select; tags → Match + tag chips; custom number/date/text → Match (+ value unless Is set/Is empty); custom yes/no → Yes/No; custom list → select.
- Progress indicator: none (back arrow only)
- Navigation: back arrow returns to list; "Done" closes; choosing an already-active rule opens its config
- Per-step validation: none; incomplete value shows "…" in chip label and matches everyone
- Edit mode: clicking a rule chip reopens step 2 prefilled

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | n/a — no preview panel |
| Switching              | n/a |
| Surface per input type | n/a |
| Frame sequence         | n/a |
| Frame durations        | n/a |
| Progressive reveal     | n/a |
| Static fallback        | n/a |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Filter | funnel | 16 | yes |
| Columns | columns-3 | 16 | yes |
| Search / clear | search / x | 16 | clear yes |
| Export | download | 16 | yes |
| More | ellipsis | 16 | yes |
| Empty state | users | 28 | no |
| Engagement rules | zap, message-circle, hand (hello), arrow-right, user-plus (follow), mail, zap | 14 | no |
| Property rules | user, mail, phone, users, user-plus, heart, zap, tag, clock | 14 | no |
| Custom types | hash (number), clock (date), check (yes/no), rows-3 (list), pencil (text) | 14 | no |
| Column grip / up / down | grip-vertical / chevron-up / chevron-down | 14 | arrows yes |
| Checkbox check / mixed | check / minus | 13 | no |
| Bulk tag / export / delete | tag / download / trash-2 | 16 | no |
| Mobile reach | mail / phone | 14 | yes (aria on group) |
| Add | plus | 14 | no |

Library: Lucide · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Popover open | scale/opacity (fw-pop) | 160ms | ease |
| Dialog overlay | opacity (fw-fade) | 180ms | ease |
| Dialog card | scale/opacity (fw-pop) | 180ms | ease |
| Bulk bar appear | opacity | 180ms | ease |
| Mobile sheet | translateY (fw-slideup) | 280ms | cubic-bezier(.2,.8,.2,1) |

Reduced-motion: animations removed; sheets appear in place.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Table/cards | skeleton rows 60px ×8 (assumed — not in prototype) | No contacts: "Your audience starts here" / "Every reply from a live automation adds someone here." · Filtered: "Nobody matches" / "Try fewer filters or a different search." + "Clear filters" | "Couldn't load your audience. Try again" (assumed — not in prototype) |
| Manage tags | — | "No tags yet. Automations add them, or add one on a contact." | — |
| Export | toast "Preparing your file…" | 0 rows → CSV with header only | "Export cancelled" / "A save is already open. Try again in a moment." / "Export isn't available in this view" |
| Permission | — | — | Viewer actions toast as in Access |

CSV: filename `magnozy-audience.csv`; header `username,email,phone,tags,automation,last seen`; every value double-quoted; tags space-separated.

## Copy

| Key | Exact string |
| --- | ------------ |
| search.ph | "Search audience" |
| seg.menu | "Segments" · option "All" · hidden "Custom filter" · actions "Save as segment", "Rename or delete segment" |
| seg.clearAria | "Clear segment, show everyone" |
| filter.groups | "Engagement" · "Contact properties" · "Custom properties" |
| filter.create | "Create custom property" |
| filter.buttons | "Remove filter" · "Done" |
| rule labels | "{Rule} · in the last 7 days" · "Username contains “x”" · "Has an email" · "No email" · "Email contains “x”" · "Has a phone" · "No phone" · "Followers more than 1,000" · "Follows you"/"Doesn't follow you" · "You follow them"/"You don't follow them" · "Source · {automation}"/"any automation" · "Tags · has any of {tags}" · "In a flow"/"Not in a flow" |
| rules.clear | "Clear all" |
| rules.save | "Save as segment" |
| columns | "Columns" · "Reset" · "Tick to show. Drag, or use the arrows, to reorder." |
| more | "Manage tags" · "Create custom property" · "Export everyone shown" |
| count | "{N} people" / "{shown} of {N} people" |
| select | "Select" / "Done" · "Tap people to select" · "{N} selected" · "Select all {N}" / "Select none" |
| bulk | "Tag" · "Add tag" · "Remove tag" · "Export" · "Delete" · "Clear selection" |
| confirm.delete | title "Delete {handle or N people}?" body "They leave your audience. Their messages on Instagram are not touched, and they come back if an automation answers them again." buttons "Keep" / "Delete" |
| confirm.tag | "Delete the tag {tag}?" / "It comes off {N people}. Automations that add it will add it again." / "Keep" / "Delete tag" |
| confirm.segment | "Delete {name}?" / "The people stay in your audience. Draft broadcasts that use this segment will ask you to pick another audience." / "Delete segment" |
| segment.save | "Save as segment" / "Segment name" / "Only your team sees segment names." / "Save segment"; rename "Rename segment" / "Rename" |
| tags.sub | "{N} tags on {@handle}. Pick a colour, rename, merge or delete." (+ " Viewers can only look.") |
| tags.row | "Rename" · "Merge into…" · "Delete" · "Save" · "Cancel" |
| prop | "Create custom property" · "It shows up as a filter, a column and a field on every contact." · "Name" · "Type" · "Options" · "Cancel" · "Create property" |
| toasts | "Merged {a} into {b}" · "Renamed {a} to {b}" · "Deleted the tag {t}" · "Viewers can use segments but not create them" · "Viewers can't create properties" |

Notes: undo toasts (flashUndo) restore prior state. Keyboard: Tab order toolbar left→right, rule chips, table header checkbox, rows (Enter/Space open), bulk bar. Esc closes the topmost: tag manager → popovers.
