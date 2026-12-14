# Screen: Settings · Members

- Route: /organization/:organizationSlug/settings/members
- Purpose: See who is in the workspace, invite people by email with a role, change members' roles, remove members and manage pending invitations.
- Entry points: Settings side menu "Members" (group "Workspace", icon users, value = member count e.g. "4"); Roles page CTA "Manage members" / "Change who's {an Admin}" / "Invite {an Editor}" (switches tab and presets filter/invite role); You menu → Profile then side menu.
- Exit points: other settings items; close (x / Esc / overlay) returns to the page underneath; mobile back arrow "Back to all settings" → settings list.
- Access: All four roles can open it. Owner/Admin: full (invite, change role, remove, resend/cancel invites). Editor/Viewer: the prototype does NOT gate this page (every control works for any role) — build it read-only for Editor/Viewer: hide "Invite people" section, role segments, Remove, Send again, Cancel; show rows + filters + search only (assumed — not in prototype; matches Roles matrix "Invite and remove members" = Owner, Admin). Row-level locks in prototype: your own row → no controls, note "You can't change your own role"; Owner row → no controls, note "The owner's role is fixed. Transfer ownership in General."
- Layout shell: settings dialog over the current app page (desktop centered dialog with side menu; phone full-screen pushed page)
- Breakpoints: desktop ≥900px (side menu + panel) · tablet 768–899px (dialog shows list OR page, like phone, but still inset with radius 30px) · mobile ≤767px (full screen 100dvh)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Settings frame | overlay + dialog `role="dialog"` aria-label "Settings" | overlay fixed inset 0, z-index 58, `rgba(20,12,40,.52)` + backdrop blur 4px, padding 20px; dialog max-width 1080px, height `min(90vh, 820px)`, bg `var(--paper)`, radius 30px, shadow `0 30px 80px rgba(20,12,40,.42)` | full screen 100dvh, radius 0, no shadow, padding-top safe-area | side menu 250px (bg `var(--card)`, border-right 1px `var(--line)`) — see settings-profile.md for the side menu spec |
| Panel header | eyebrow "Workspace settings · {Workspace}" (DM Mono 10.5px/500, .08em, uppercase, muted) · H1 "Members" · desc | panel padding 32px 36px 40px; H1 Bricolage 800 clamp(32px, 4.2vw, 50px), ls −.045em, lh 1.04; desc 15.5px muted lh 1.5 max-width 560px; close button 40×40 abs top 18 right 18 | sticky bar 56px: back 44×44 (chevron-left 22px, label visually hidden "Settings"), centered title 17px Bricolage 800 (fades in on scroll 36→84px), close 44×44 right 12px; H1 32px; desc 15px; panel padding 0 16px 40px+safe-area | desc "Who can get into this workspace, and what each of them can do." |
| Team hero | dark card: stacked avatars, headline, sub, role bar + legend | margin-top 24px; padding 24px; radius 26px; bg `#1E1730`, text #fff; radial glows mint rgba(180,235,203,.36) @96% −30% and lilac rgba(205,189,255,.3) @0% 140%; up to 5 avatars 64px circles, −12px overlap, 3px `#1E1730` border, rotate −5°/+5° alternating; headline Bricolage 800 26px; sub 14px rgba(255,255,255,.72); bar 12px tall radius 7px gap 3px, segment flex = count per role; legend dots 9px + 12.5px rgba(255,255,255,.82) | wraps: avatars row, text, then bar full width (min 200px); section padding 12px 16px radius 20px | bar segments animate flex .4s cubic-bezier(.2,.8,.2,1) |
| Invite people | H2, help line, email input + role segment + Send button, hint line | `<section>` card, 1px `var(--line)`, radius 24px, padding 24px; row gap 10px, wraps; input flex 1 1 240px | section padding 16px radius 20px; input full row; segments fill row (each flex 1, ≤560px); Send full width | hint `aria-live="polite"` 13px, margin-top 9px |
| Member list | role filter chips + "Find a person" search; member rows; empty box; "Waiting to join · N" list | same card style; filters left, search flex 1 1 150px min 140px | filters wrap above search; rows wrap: avatar+name line, then segment (stretch) + Remove | — |

Member avatar colour: PAL[(numeric part of id −1) % 5]: `#CDBDFF/#2E1F73`, `#FFC2D4/#7A1639`, `#B4EBCB/#0B4A2E`, `#FFE58A/#5C4300`, `#BFD9FF/#1B3F8C`. Initials = first letter of first two words, uppercase, Bricolage 800 at 36% of size. Role colours: Owner butter `#FFE58A/#5C4300` (crown), Admin lilac `#CDBDFF/#2E1F73` (shield), Editor mint `#B4EBCB/#0B4A2E` (tag), Viewer sky `#BFD9FF/#1B3F8C` (eye).

## Data display

Primitive: list (stacked rows inside one card; not a table)

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | avatar 40px circle (rotate −5°/+4° alternating) · name (700 15px) + tags ("Owner" role pill if Owner, "You" plain pill if you) · email (13px muted) + " · " + last seen (DM Mono 11.5px faint) · role segment [Admin][Editor][Viewer] · "Remove" button · OR lock note (12.5px muted) |
| Column widths     | text block flex 1 1 190px min 0; segment and button auto |
| Sortable          | no; order = data order (Owner first, then join order) (assumed — not in prototype for real data) |
| Row height        | padding 14px 0, 1px `var(--line2)` top border between rows; ≈68px; mobile padding 8px 0 |
| Row click         | none |
| Row actions       | role segment: click another role → role changes instantly + undo toast "{Name} is now {an Admin}" (7000ms, "Undo" → restores, toast "Change undone"). Remove → confirm dialog. |
| Selection         | none |
| Mobile behaviour  | collapse: rows wrap; segment stretches full width (buttons flex 1, centered); email/last-seen truncates with ellipsis |
| Pagination        | none (assumed: all members load; no cap in prototype) |

Last seen strings (sample data): "active now", "last seen 2h ago", "last seen yesterday", "last seen 3 weeks ago"; new members "joined today".
Filter chips: "All" + Owner, Admin, Editor, Viewer, each with count badge (DM Mono 11px, min-width 20px, lh 18px, radius 10px; on: rgba(255,255,255,.2)/on-pri; off: `var(--line2)`/muted). Chip 32px, radius 999px, 13px/600, 1.5px border; on = `var(--pri)` fill + `var(--on-pri)` text; off = transparent + `var(--line)` border. Default "All". Role icons 13px.
Search: live per keystroke, case-insensitive, trimmed, matches name OR email; combined with role filter (AND).
Pending invitations (only when ≥1): caption "Waiting to join · {N}" (DM Mono 10.5px uppercase, margin-top 20px, padding-top 16px, top border). Each: dashed card (1.5px dashed `var(--line)`, radius 16px, padding 12px) · 40px dashed-circle icon mail 17px · email (700 14.5px, ellipsis) + role pill · sub "{sent 2d ago | sent just now} · link works for 7 days" (DM Mono 11.5px faint) · "Send again" (neutral) · "Cancel" (danger outline).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Emails to invite | text, inputMode email | aria "Email addresses to invite" (no visible label; H2 "Invite people") | "teammate@studio.com" | "One email or several, separated by commas. Each person gets a link to join." | yes (Send disabled while empty) | Split on spaces, commas, semicolons; lowercased; blanks dropped. On submit (button or Enter): each must match `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$` → error "{a} isn't a valid email address." / "{a}, {b} aren't a valid email address."; then duplicates of existing members or invites → "{a} is already here or invited." / "{a}, {b} are already here or invited.". Duplicates inside the draft are de-duplicated silently. Error clears on next keystroke. Max length: none in prototype (assumed 254 chars per address, 50 addresses per send). |
| 2 | Invite role | segmented control (`role="group"` aria "Role for the people you invite", buttons aria-pressed) | — | — | hint below changes by role (see Copy) | yes | default "Editor"; options Admin, Editor, Viewer (Owner not invitable) |
| 3 | Member role (per row) | segmented control aria "Role for {Name}" | — | — | — | — | instant apply; no save |
| 4 | Find a person | search text | aria "Find a person" | "Find a person" | — | no | live filter |

- Error display: replaces the hint line under the invite row, colour `var(--danger)`, `aria-live="polite"`.
- Submit: "Send invite" (1 address) / "Send {N} invites" (≥2), right of segment, 40px, radius 12px, 13.5px/600, send icon 16px. Disabled (`aria-disabled="true"`, bg `var(--line2)`, border `var(--line)`, text `var(--faint)`, cursor default) while no address typed; enabled bg/border `var(--pri)`, text `var(--on-pri)`. Enter in the input submits.
- Loading: none in prototype (instant). Assumed: button shows spinner + "Sending…" and input locks until response.
- Success: invites appended to "Waiting to join" with "sent just now"; input cleared; toast "Invite sent to {email}" or "{N} invites sent" (2200ms).
- Dirty-state guard: none. The typed draft stays in state while the app is open (closing and reopening settings keeps it); no confirm on close.

Segment button: 32px, padding 0 12px (invite) / 0 8px (row), radius 10px, 13px, icon 13px gap 5px; selected = role colour fill + weight 700, cursor default; unselected = transparent, muted, 600; transition background/color .15s. Container: 3px padding, gap 3px, 1px `var(--line)`, radius 12px.
Remove / Cancel: 40px, padding 0 12px, radius 12px, 1px `var(--danger-line)` (danger 45% mix), text `var(--danger)`; hover bg `var(--danger-tint)` (danger 10%) 150ms. "Send again": 1px `var(--line)`, ink, hover `var(--line2)`.
States for all buttons: focus = 2px `var(--pri-deep)` outline, offset 2px (`:focus-visible`); active = no transform; disabled as above; loading n/a (instant).

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | Centered alertdialog over settings (z-index 80, overlay `rgba(20,12,40,.52)` blur 4px, fade .2s; card max-width 450px, radius 28px, padding 28px, bg `var(--card)`, pop .22s) |
| Shape (mobile)  | Bottom sheet (≤767px): full width, radius 28px 28px 0 0, padding 24px 18px 18px+safe-area, slide-up .28s cubic-bezier(.2,.8,.2,1) |
| Trigger         | "Remove" on a member row; "Cancel" on a pending invitation |
| Size            | max-width 450px; height auto |
| Dismiss         | overlay click, Esc, secondary button |
| Header          | sticker 58×58 radius 18px rotate −6° bg `#FFC2D4` (danger) icon alert-triangle 26px; title Bricolage 800 27px lh 1.08 margin-top 18px; body 15px muted lh 1.55; no close icon |
| Footer          | [secondary outline] [primary danger] row, gap 10px, wrap; each 44px, flex 1 1 140/150px; primary bg `var(--danger)` text `var(--on-danger)`, hover brightness 1.08 |
| Multi-step      | no |
| Initial focus   | primary button (assumed — not in prototype); focus trapped in dialog; on close focus returns to trigger (assumed) |

Remove: title "Remove {Name}?" · body "They'll lose access to this workspace straight away. You can invite them again later." · "Cancel" / "Remove" → toast "{Name} removed".
Cancel invitation: title "Cancel the invitation to {email}?" · body "The link in their email stops working. You can invite them again." · "Keep invitation" / "Cancel invitation" → toast "Invitation cancelled".

## Multi-step flow

- Steps (ordered): n/a — single page
- **Sequence varies by input?** no
- Progress indicator: none
- Navigation: n/a
- Per-step validation: n/a
- Edit mode: n/a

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
| Side-menu item | users | 17px | no |
| Owner role | crown | 11–13px | no (text beside) |
| Admin role | shield | 13px | no |
| Editor role | tag | 13px | no |
| Viewer role | eye | 13px | no |
| Send invite | send | 16px | no |
| Pending invite | mail | 17px | no |
| Search | search | 16px | no |
| Close settings | x | 18px | yes — aria "Close settings" |
| Mobile back | chevron-left | 22px | yes — aria "Back to all settings" |
| Confirm sticker | triangle-alert | 26px | no |

Library: Lucide · Weight: stroke 2, round caps/joins

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Settings overlay | opacity + translateY(6px→0) | 200ms | ease |
| Settings dialog | opacity + scale(.94→1) | 220ms | ease |
| Mobile page push-in | translateX(100%→0) | 320ms | cubic-bezier(.2,.8,.2,1) |
| Mobile back (list) | pop animation | 300ms | cubic-bezier(.2,.8,.2,1) |
| Role bar segments | flex-grow | 400ms | cubic-bezier(.2,.8,.2,1) |
| Segment / filter buttons | background, color | 150ms | ease |
| Send button | background | 180ms | ease |
| Invite input | border-color → `var(--pri-deep)` on focus | 150ms | ease |
| Confirm sheet (mobile) | translateY(100%→0) | 280ms | cubic-bezier(.2,.8,.2,1) |
| Toast | opacity + translate(−50%, 12px→0) | 280ms | cubic-bezier(.2,.8,.2,1) |

Reduced-motion: settings panel/side push animations set to none; other transitions should drop to 0ms (assumed — not in prototype).

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Member list | n/a in prototype; assumed 4 skeleton rows 68px | filter has no match: dashed box "No {admins} yet. Invite someone above and pick {Admin}."; search no match: "Nobody matches “{query}”." (dashed 1.5px `var(--line)`, radius 16px, padding 16px, 14px muted) | assumed inline "Couldn't load members. Try again." with retry (not in prototype) |
| Team hero | n/a | 0 invites → sub "Nobody is waiting to join"; 1 member → "1 person in {Workspace}" | n/a |
| Pending invitations | n/a | hidden entirely when 0 | send failure assumed toast "Couldn't send the invite. Try again." |
| Role change | instant | n/a | assumed revert + toast "Couldn't change the role. Try again." |
| Permission denied | n/a | n/a | Editor/Viewer: see Access (read-only, assumed) |

Edge cases: long names wrap in the name line; emails ellipsis single line; many members scroll inside the panel (`overflow-y:auto`); only you in the workspace → your row only + hero "1 person in {Workspace}"; offline → assumed toast "You're offline. Changes will not save."

## Copy

| Key | Exact string |
| --- | ------------ |
| nav.label | Members |
| eyebrow | Workspace settings · {Workspace} |
| title | Members |
| desc | Who can get into this workspace, and what each of them can do. |
| hero.head | {N} people in {Workspace} / 1 person in {Workspace} |
| hero.sub.some | {N} invitations waiting to be accepted / 1 invitation waiting to be accepted |
| hero.sub.none | Nobody is waiting to join |
| hero.legend | {N} owner(s) · {N} admin(s) · {N} editor(s) · {N} viewer(s) (e.g. "1 owner", "2 editors") |
| invite.title | Invite people |
| invite.help | One email or several, separated by commas. Each person gets a link to join. |
| invite.placeholder | teammate@studio.com |
| invite.send.one | Send invite |
| invite.send.many | Send {N} invites |
| hint.admin | Admins run the workspace day to day: automations, contacts and members. |
| hint.editor | Editors build and edit automations and see contacts. |
| hint.viewer | Viewers can look at automations and audience, but not change anything. |
| err.invalid.one | {email} isn't a valid email address. |
| err.invalid.many | {a}, {b} aren't a valid email address. |
| err.dup.one | {email} is already here or invited. |
| err.dup.many | {a}, {b} are already here or invited. |
| toast.sent.one | Invite sent to {email} |
| toast.sent.many | {N} invites sent |
| filter.all | All |
| search.placeholder | Find a person |
| tag.you | You |
| lock.self | You can't change your own role |
| lock.owner | The owner's role is fixed. Transfer ownership in General. |
| btn.remove | Remove |
| toast.role | {Name} is now {an Admin / an Editor / a Viewer} |
| toast.undo | Undo |
| toast.undone | Change undone |
| empty.search | Nobody matches “{query}”. |
| empty.role | No {role}s yet. Invite someone above and pick {Role}. |
| pending.head | Waiting to join · {N} |
| pending.sub | {sent 2d ago} · link works for 7 days |
| btn.resend | Send again |
| aria.resend | Send the invitation to {email} again |
| toast.resent | Invite sent again to {email} |
| btn.cancel | Cancel |
| aria.cancel | Cancel the invitation to {email} |
| dlg.remove.title | Remove {Name}? |
| dlg.remove.body | They'll lose access to this workspace straight away. You can invite them again later. |
| dlg.remove.primary | Remove |
| dlg.secondary | Cancel |
| toast.removed | {Name} removed |
| dlg.cancelinv.title | Cancel the invitation to {email}? |
| dlg.cancelinv.body | The link in their email stops working. You can invite them again. |
| dlg.cancelinv.primary | Cancel invitation |
| dlg.cancelinv.secondary | Keep invitation |
| toast.invcancelled | Invitation cancelled |
| aria.roleGroup | Role for {Name} |
| aria.inviteGroup | Role for the people you invite |
| aria.filter | Filter by role |

Notes: Toasts sit fixed bottom 96px centered, z-index 95, 2200ms (undo toasts 7000ms). Keyboard: tab order = close → invite input → role segment (Admin, Editor, Viewer) → Send → filter chips → search → per row: segment buttons → Remove → pending: Send again → Cancel. Enter in invite input sends. Esc closes the topmost: confirm dialog → settings. Sample data (Nora Atelier/Owner/you, Jane Doe/Admin, Mike Builds/Editor, Aria Paints/Viewer; leo@studio.co invited as Editor) is prototype-only. Prototype has no rate limit or seat cap (no plan limits members: Free includes "Team members and roles").
