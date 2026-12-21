# Brief — Changing or removing the profile photo shows one success toast, not two

## What changes

On the settings-profile screen (Settings › Profile, the identity card), each photo action shows exactly one success toast:

- "Upload photo" / "Replace photo" succeeds → one toast: "Photo updated".
- "Remove" succeeds → one toast: "Photo removed. Your initial shows instead."

Today each action shows two toasts at once: the shared avatar hooks add their own success toast ("Avatar updated." / "Avatar removed.") on top of the Profile screen's toast. The hooks stop showing a success toast; the screen's toast — the wording the design specifies — stays.

## Why

Bug 82 (QA round 2, ACCT-7): two "done" messages with different words for one click look broken and make people wonder whether the action ran twice. It affects everyone who changes or removes their profile photo.

## Affected screens, entities and routes

- Screens: settings-profile
- Entities: none (no data shape changes)
- Routes: none (POST/DELETE calls for the avatar stay the same; the server is unchanged)

## Rules

- One success toast per successful photo action, with the design's wording: "Photo updated" (upload or replace) and "Photo removed. Your initial shows instead." (remove).
- Error handling is unchanged: a wrong file type or a file over 2 MB still shows its own error toast before any upload; a failed upload or remove still shows one error toast and leaves the previous photo in place.
- Everything that shows the avatar still refreshes after a change (the same data refresh as today).
- Text that is no longer shown anywhere is removed rather than left behind (no unused translation keys).

## Acceptance criteria

- [ ] Removing the profile photo shows exactly one toast: "Photo removed. Your initial shows instead."
- [ ] Uploading or replacing the profile photo shows exactly one toast: "Photo updated".
- [ ] "Avatar removed." and "Avatar updated." no longer appear anywhere in the app.
- [ ] A wrong file type or an oversized file still shows its error toast, and no upload starts.
- [ ] After upload or remove, the avatar shown in the Profile card updates without a reload, as before.
- [ ] Automated tests cover the single toast (the hooks show no success toast of their own; the screen shows its one toast).

## Out of scope

- Any server change.
- Other double-toast spots elsewhere in the app, other Profile fields (name, title, email), and the browser-upload storage setup on the local test copy.
- Toast styling, position or timing.
