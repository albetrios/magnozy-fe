# Screen: Broadcast editor

- Route: /organization/:organizationSlug/broadcasts/create and /organization/:organizationSlug/broadcasts/:broadcastId/edit
- Purpose: Compose one broadcast — audience, up to 3 messages, timing — review reach notes, then save a draft, send now or schedule.
- Entry points: "New broadcast" (list or empty state); Edit (pencil) on a Draft or Scheduled row.
- Exit points: Close (x) → broadcasts list (no save); "Save draft" → list; "Send now" → confirm → list (row becomes Sending); "Schedule" → confirm → list (row Scheduled).
- Access: Owner/Admin/Editor only. Viewer cannot open (toast "Viewers can't edit broadcasts"; direct URL → redirect to list, assumed). Only Draft and Scheduled broadcasts are editable; Sent/Sending/Cancelled open the report instead.
- Layout shell: full-bleed dialog over the broadcasts page (reuses the automation builder sheet in broadcast mode)
- Breakpoints: desktop ≥768px (preview + form side by side) · tablet 768–1023px (same, preview narrower) · mobile ≤767px (full screen, Edit/Preview segmented switch)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Overlay | dimmed, blurred page behind | full viewport | — | — |
| Sheet | `data-fw-sheet`: left preview pane + right form drawer | bottom-anchored sheet, max-width 1040px, height `min(92vh, 900px)`, radius 28px 28px 0 0, shadow `0 -24px 70px rgba(20,12,40,.34)`, slide-up 340ms; grab bar 40×4 at top of form | full screen 100dvh, radius 0, column layout, safe-area top padding | — |
| Mobile switch | segmented "Edit" (pencil) / "Preview" (eye) | hidden | top, 2 equal segments, active = card with 1.5px ink border + hard shadow | — |
| Preview pane | "● LIVE PREVIEW" label (DM Mono), tab pill "Direct message", phone mock (sunny.reads, "Active now", "Today 9:41", bubble placeholder "Your message shows here as you write it", composer "Message…") | left ~470px, lavender `var(--pri-soft)` bg | shown only when "Preview" is selected | updates live as message is typed |
| Header | megaphone sticker (mint, 48px radius 14px), inline name field (Bricolage 800 22px, placeholder "Name this broadcast", aria "Broadcast name"), close button 40×40 | sticky top of drawer, bottom border | same, 18px | — |
| Step 1 "Who gets it" | radio cards: Whole audience / A segment / Pick tags; tag chips or segment list; audience count banner; "Skip people who are in the middle of an automation" switch | radio grid `repeat(auto-fill, minmax(min(100%,230px),1fr))` gap 10px; cards min-height 60px, radius 16px | 1 column | timeline node icon users |
| Step 2 "Send your messages" (UP TO 3) | starter chips ("Link, then a nudge", "Freebie, then a tip", "Ask what they need"), message card 1 "TEXT" with image / link / format / AI buttons, textarea, snippet chips (Freebie, Guide link, Discount, Waitlist, "12 more"), link buttons, add-message row (Text, Image, Product cards, Quick replies), waits between messages | see automation-builder message editor | same | note "A broadcast holds up to 3 messages. Each one goes out after its wait, counted from the one before." |
| Step 3 "When it goes out" | radio cards Send now / Schedule / When their chat opens; Date + Time (schedule) or "Keep it waiting for" select (open) | same grid | 1 column | — |
| Step 4 "Before it goes out" | "Sends from {@handle}", summary box (To / Messages / When), 3 notes (24h window, recent-broadcast skip, mid-automation) | summary rows label 5.5em | same | — |
| Footer | live hint (left, `aria-live=polite`), "Save draft" (outline), "Send now"/"Schedule" (primary with send/calendar icon) | padding 16px 24px, top border | hint on its own row; buttons 2 columns (draft narrower) | — |

## Data display

Primitive: none (form). Summary box is a key–value list:

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | n/a — summary rows: "To" · "Messages" · "When" |
| Column widths     | label `flex:0 0 5.5em` muted 600; value flex 1, 600, `overflow-wrap:anywhere` |
| Sortable          | n/a |
| Row height        | auto, gap per row ~6px |
| Row click         | n/a |
| Row actions       | n/a |
| Selection         | n/a |
| Mobile behaviour  | same stacked |
| Pagination        | n/a |

Values: To = "Whole audience · {N people}" / "People tagged {a, b} · {N people}" / "People with tags (none picked) · 0 people" / "Segment {name} · {N people}" / "A segment (none picked) · …"; Messages = "1 message" / "{N} messages"; When = "Right after you send it" / "{D Mon YYYY}, {HH:mm}" or "Pick a date and a time" / "When their chat opens, for up to {N} day(s)".

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Name | text (header) | aria "Broadcast name" | "Name this broadcast" | — | yes | empty → "Give the broadcast a name." (also blocks Save draft) ; max 80 chars (assumed — not in prototype) |
| 2 | Audience | radiogroup "Who gets it" | "Whole audience" ({N people}) / "A segment" ("Saved filters from Audience" or "{segment} · {N people}") / "Pick tags" ("Anyone with at least one of them") | — | — | yes | default Whole audience |
| 3 | Tags (if Pick tags) | checkbox chips with counts | "Tags · anyone with at least one" | — | "No contacts on this account have tags yet." if none | yes ≥1 | "Pick at least one tag, or send to your whole audience." |
| 4 | Segment (if A segment) | radio list (name + count) | "Segments · saved in Audience" | — | "No segments yet. Save one from the filters in Audience." | yes | "Pick a segment, or send to your whole audience." |
| 5 | Skip mid-automation | switch (default on) | "Skip people who are in the middle of an automation" | — | sub: "Nobody in this audience is in one right now." / "{N people} in this audience is/are in one right now." (+ " They are left out." when on) | — | — |
| 6 | Message 1 text | textarea | "TEXT" | "Write the DM people receive. Keep it warm, and say what happens next." | — | yes | empty → "Write the first message."; max 1000 chars (Instagram) |
| 7 | Link buttons | title + URL pairs | per builder | — | — | no | each needs text and URL matching `^https?://[^ ]+\.[^ ]+` → "Each link button needs text and a full web address." |
| 8 | Messages 2–3 | Text / Image / Product cards / Quick replies | — | — | "3 messages is the most" when full | no | adding a 4th → toast "A broadcast holds up to 3 messages" |
| 9 | Timing | radiogroup "When it goes out" | "Send now" ("Goes out as soon as you confirm") / "Schedule" ("Pick a date and a time") / "When their chat opens" ("Each person gets it when they next write, within 1 to 7 days") | — | step desc "Instagram only delivers to people who wrote to you in the last 24 hours." | yes | default Send now |
| 10 | Date (schedule) | date, min = today | "Date" | — | — | yes | missing → "Pick a date and a time."; past → "Pick a time in the future." |
| 11 | Time (schedule) | time | "Time" | — | — | yes | default "10:00"; same rules |
| 12 | Keep it waiting for (open) | select `#fw-bc-days` | "Keep it waiting for" | — | — | yes | options 1 day … 7 days; default "3 days" |

- Error display: inline `role="alert"` under the step (13px 600 `var(--danger)`) — shown once that field has been changed from its opening value, or after a failed submit; footer hint turns red with the first error; toast with the first error; focus jumps to the name input or scrolls to the failing step.
- Submit: footer right — "Save draft" (outline 44px; disabled look when name empty) then primary "Send now" (send icon) or "Schedule" (calendar icon); primary `aria-disabled` with `var(--line)` bg + `var(--faint)` text while any error exists; tooltip "Fill in a name, who gets it, the message, when it goes out first" (only the missing parts listed).
- Loading: none in prototype; assumed — primary shows spinner and the sheet locks until the server confirms.
- Success: Save draft → closes, toast "Draft saved: {name}". Send now → confirm "Send it now?" → toast "Sending {name} to {N people}" then later "{name} finished: sent to {N people}". Schedule → confirm "Schedule this broadcast?" → toast "Scheduled: {name}".
- Dirty-state guard: none in prototype (close discards). Assumed — not in prototype: confirm "Discard changes?" when dirty.

Footer hint (no error): edit of Scheduled → "Scheduled. Save draft takes it off the schedule."; named → "Draft. {N people} in this audience."; unnamed → "Name your broadcast to save it".

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | Editor = bottom sheet (dialog) max-width 1040px, height `min(92vh, 900px)`. Confirmations = centered alertdialog 450px. |
| Shape (mobile)  | Editor = full-screen page (100dvh, radius 0). Confirmations = bottom sheet. |
| Trigger         | New broadcast / Edit; footer primary button |
| Size            | see above |
| Dismiss         | close (x) button, Esc; overlay click not used for the editor (assumed); confirm dialogs: overlay, Esc, Cancel |
| Header          | sticker + inline name + close x right |
| Footer          | hint left · Save draft · primary, right-aligned |
| Multi-step      | no — single scrolling form with 4 sections |
| Initial focus   | name field (assumed — not in prototype) |

Confirm bodies: "Send it now?" (megaphone) → "{N people} get it now. {M people} outside Instagram's 24-hour window get it only after messaging you again. {K people} got a broadcast in the last 24 h and are skipped." buttons "Cancel" / "Send now". "Schedule this broadcast?" (clock) → "{name} goes to {N people} on {D Mon YYYY, HH:mm}. You can cancel it until then." or "… whenever a chat opens, for up to {N} days. You can cancel it until then." buttons "Cancel" / "Schedule".

## Multi-step flow

- Steps (ordered): single page; sections Who gets it → Send your messages → When it goes out → Before it goes out.
- **Sequence varies by input?** yes — Audience: Whole audience → no sub-field; A segment → segment list; Pick tags → tag chips. Timing: Send now → no sub-fields, primary "Send now", confirm "Send it now?"; Schedule → Date + Time, primary "Schedule", confirm "Schedule this broadcast?"; When their chat opens → days select, primary "Schedule", confirm with "whenever a chat opens" wording. Notes in step 4 change with timing (open: "{N people} can get it, each one when they next message you within {N} days. Nothing reaches people who stay quiet.").
- Progress indicator: vertical timeline nodes (icons) per section; no counter.
- Navigation: free scroll; no back/next.
- Per-step validation: does not block scrolling; blocks submit.
- Edit mode: prefilled with saved values; same sections.

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | 1 — "Direct message" phone preview |
| Switching              | desktop always visible; mobile via Edit/Preview segmented control |
| Surface per input type | all message kinds render as Instagram DM bubbles (text, image, cards, quick replies, link buttons) |
| Frame sequence         | n/a — static live mirror of the form (no autoplay) |
| Frame durations        | n/a |
| Progressive reveal     | n/a |
| Static fallback        | empty message → placeholder bubble "Your message shows here as you write it" |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Header sticker | megaphone | 20 | no |
| Close | x | 18 | yes |
| Who gets it node / Whole audience | users | 16 | no |
| A segment | sliders-horizontal | 16 | no |
| Pick tags | tag | 16 | no |
| Messages node | send | 16 | no |
| When node | clock | 16 | no |
| Send now / Schedule / When chat opens | send / calendar / clock | 16 | no |
| Summary node | check | 16 | no |
| Notes | clock / triangle-alert / zap | 15 | no |
| Message tools | image / link / align-left / sparkles | 16 | yes |
| Mobile switch | pencil / eye | 16 | no |

Library: Lucide · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Sheet open | translateY (fw-slideup) | 340ms | cubic-bezier(.2,.8,.2,1) |
| Radio card select | background/border | 150ms (assumed) | ease |
| Switch | knob translate | 200ms (assumed) | ease |
| Confirm dialog | fw-pop | 220ms | ease |

Reduced-motion: sheet appears without slide.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Audience count | — | 0 people: "Nobody is in this audience yet. Pick other tags or another segment." | — |
| Tags / segments | — | "No contacts on this account have tags yet." / "No segments yet. Save one from the filters in Audience." | inline aud error |
| Editor load (edit) | skeleton form (assumed — not in prototype) | — | not found → back to list + toast (assumed) |
| Submit | assumed spinner | — | toast + inline errors as above |

Notes copy (step 4): "{N people} are outside Instagram's 24-hour window. They get it only after messaging you again." / "Everyone in this audience wrote to you in the last 24 hours, so Instagram delivers to all of them." / "{N people} got a broadcast in the last 24 h and are skipped." / "Nobody here got a broadcast in the last 24 h, so nobody is skipped." / "Nobody in this audience is in the middle of an automation right now." / "{N people} are in the middle of an automation and are skipped." / "… and will get this broadcast as well."

## Copy

| Key | Exact string |
| --- | ------------ |
| name.ph | "Name this broadcast" |
| aud.title | "Who gets it" |
| aud.desc | "Everyone on this account, a saved segment, or contacts with certain tags." |
| aud.count | "{N} people in this audience on {@handle}." (+ ". Pick a tag to see who." / ". Pick a segment to see who.") |
| msg.title | "Send your messages" · badge "UP TO 3" · "START WITH" |
| time.title | "When it goes out" |
| time.desc | "Instagram only delivers to people who wrote to you in the last 24 hours." |
| sum.title | "Before it goes out" · "Sends from {@handle}" · "To" · "Messages" · "When" |
| footer | "Save draft" · "Send now" · "Schedule" |
| errors | "Give the broadcast a name." · "Pick at least one tag, or send to your whole audience." · "Pick a segment, or send to your whole audience." · "Write the first message." · "Each link button needs text and a full web address." · "Pick a date and a time." · "Pick a time in the future." |

Notes: dates formatted `D Mon YYYY, HH:mm` (en, 24h, month abbreviations Jan–Dec) in the workspace timezone (Asia/Kolkata assumed). Prototype "Dry run"/health chips of the automation builder are hidden in broadcast mode. Keyboard: Tab follows visual order; radio groups use arrow keys; Esc closes the editor.
