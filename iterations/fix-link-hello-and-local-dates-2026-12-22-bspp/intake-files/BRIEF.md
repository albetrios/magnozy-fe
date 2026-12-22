# Brief — No hidden hello, a share link you can copy, broadcast times in the zone you chose, and "Today" on your own day (bugs 2, 25, 35, 40)

## What changes

1. **Bug 35 (DMAUTO-1, High) — New automation and the automation builder, for a start with no hello step (Story reply, Story mention, Link / QR).** The builder never saves a hello as "on" for a start whose steps do not show the hello card. The hello stays exactly as it is for the starts that show it (Comment, Live comment, Ad comment, @mention, Keyword in a DM). When an owner changes the way to start from one that has the hello to one that does not, the next save turns the hello off; changing back before saving keeps their choice.
2. **Bug 40 (DMAUTO-6, Medium) — The builder's "Your link or QR code" step.** Once the automation is saved, the step shows the finished link, a Copy button and a QR code of that link. While the name in the box is not saved yet (new automation, or the name was edited), the step says to save to get the link instead of showing an old one.
3. **Bug 2 (WEB-6, High) — Broadcast editor, "When" step, for a new broadcast, a copy and an edit.** The date and time picked are read in the time zone the person chose in Appearance (the device's when Appearance is on automatic) — the same zone every screen already shows them in. "Today", the past / too-far checks and the times filled in when a scheduled broadcast is reopened use the same zone.
4. **Bug 25 (TIM-5, Low) — The date picker with a time, in the builder's "Only comments between…" and the live comment's session dates.** The Today button, the "today" mark and the month it opens on follow the person's own device day, not India's.

## Why

QA round 2 (19 Dec 2026), bugs 2, 25, 35 and 40.

- Bug 35: the start picker's seed turns the hello on for every start except four, but the builder shows the hello card for only five. Story reply, Story mention and Link / QR automations go live with a hello nobody sees or can turn off, so the person who replies gets an extra "tap the button first" message.
- Bug 40: the step's title promises a link or QR code, the server already answers the finished link, and the website drops it: the owner has nothing to share.
- Bug 2: the editor reads the clock in the device's zone while the summary, the confirmation and the list show the Appearance zone. Someone whose two zones differ schedules for the wrong hour.
- Bug 25: the picker falls back to the India calendar date. In New York in the evening "Today" picks tomorrow.

## Affected screens, entities and routes

- Screens: new-automation (start picker's draft), automation-builder (hello, link step, comment window, live session), broadcast-new, broadcast-edit (when, summary, confirmation)
- Entities: automation (hello, ref code, link), broadcast (scheduled time)
- Routes: the automation create / update / read routes and the broadcast create / update / send routes, all unchanged; the automation read already answers `link_url`

## Rules

- Bug 35: one rule decides which starts have a hello, used by the draft, the builder's steps and the save. Automations already saved keep what is stored until they are saved in the builder again; no data is changed behind the owner's back.
- Bug 40: the link shown is the server's, never put together on the website. No link (the account has no username) shows no link and no broken QR. A person who can only view can still copy the link. The QR is drawn on the device; nothing is sent to another service.
- Bug 2: a time that a clock change skips or repeats resolves to one real instant, as the browser's own rule does. The instant already stored on a broadcast is never shifted by opening it.
- Bug 25: what a picked date and time mean in the builder (this device's zone) does not change.
- Every user-facing word goes through translation keys, present in every locale file. Phone (375 px) and computer (1440 px) both look right; RTL mirrors as the rest of the screen.
- No server, route, status, permission, table or migration change.

## Acceptance criteria

- [ ] Bug 35: a new Story reply, Story mention or Link / QR automation saves with the hello off; the phone preview and the steps show no hello.
- [ ] Bug 35: a new Comment, Live comment, Ad comment or Keyword in a DM automation still starts with the hello on, shown, and can be turned off.
- [ ] Bug 35: changing a saved Comment automation with the hello on to Story reply and saving stores the hello off; an automation of such a start opened with a stored hidden hello stores it off at its next save.
- [ ] Bug 40: after saving a Link / QR automation the step shows its full link, Copy puts exactly that link on the clipboard and says so, and the QR holds the same link.
- [ ] Bug 40: with an unsaved or edited name the step shows "save to get your link" and no link or QR; a viewer can copy the link.
- [ ] Bug 2: with Appearance on Eastern and the device in India, 6:00 PM picked for a day is sent as 6:00 PM Eastern, and the summary, the confirmation and the list say 6:00 PM.
- [ ] Bug 2: reopening that broadcast shows the same date and 6:00 PM; past, too far and Today follow Eastern; on automatic everything works as before.
- [ ] Bug 25: with the device in New York at 8 PM, the picker's Today picks New York's date, and India users see no change.
- [ ] All four: the changed screens look right at 375 px and 1440 px; the selected tests, types, lint and the website quality checks pass.

## Out of scope

- Any server change or a change to automations already stored.
- A link or QR on the automations list, downloading the QR, styling it.
- The builder's comment window and live session following the Appearance zone; the date fields on contacts and segments.
- Every other bug in the list.
