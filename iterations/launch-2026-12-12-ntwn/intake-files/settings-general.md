# Screen: Settings — General (workspace)

- Route: /organization/:organizationSlug/settings/general
- Purpose: Workspace name, slug, logo, ownership transfer and deleting or leaving the workspace.
- Entry points: Settings sidebar "General" (first Workspace item); Account → "Transfer ownership"/"Delete workspace" redirect; deep link.
- Exit points: Other tabs; "Invite a member" → settings-members (focuses the invite email field); close Settings; after leaving/deleting → workspaces list (assumed).
- Access: Owner: everything incl. Transfer ownership picker and Delete workspace. Admin: Basics + Logo editable (assumed — prototype does not gate), Transfer card read-only, Leave workspace. Editor/Viewer: Basics + Logo read-only (assumed — not in prototype; fields `readOnly`, no Save/Upload), Transfer card read-only, Leave workspace.
- Layout shell: dialog over the current app page (Settings sheet); full-screen page on mobile
- Breakpoints: desktop ≥900px (bottom-sheet dialog, sidebar + panel) · tablet 768–899px (full-screen dialog, sidebar + panel) · mobile ≤767px (full-screen, list → page navigation)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Overlay | scrim `rgba(20,12,40,.52)` + blur 4px, z-index 58 | full viewport; sheet anchored to bottom (`align-items:flex-end`) | hidden behind full-screen page | click outside the dialog closes Settings |
| Settings dialog (`role="dialog"` aria "Settings", `aria-modal`) | sidebar + content panel | ≥900px: width 100%, max-width 1040px, height 88dvh, radius 28px 28px 0 0, `var(--paper)` bg, shadow `0 -24px 70px rgba(20,12,40,.34)`, grab bar 42×4px at top 9px; slide-up 340ms | ≤899px: full screen 100dvh, radius 0, no grab bar, safe-area top padding; ≤767px list→page navigation (only one of sidebar/page visible) | — |
| Sidebar (`data-fw-stside`) | title "Settings", search "Search settings", groups "YOU" / "WORKSPACE" (DM Mono 10.5px uppercase), nav items (icon 17px + label + value) | 250px fixed, `var(--card)` bg, right border 1px, padding 24px 12px 16px; item min-height 44px radius 12px 600 14.5px; current = `var(--pri-soft)` bg + `var(--pri-deep)` text; hover `var(--line2)` (150ms) | the "list" view: title 32px, search 48px; groups "Your settings" / "Workspace"; items become an inset grouped list (min-height 56px, 1px borders, radius 16px at group ends, 30px coloured icon tiles), value shown right (muted 15px, max 42%) and a chevron | Audit log carries "Studio" plan badge; Connected accounts shows red dot when one needs attention; Billing hidden unless Owner/Admin |
| Panel header | eyebrow (DM Mono uppercase: "YOUR SETTINGS" or "WORKSPACE SETTINGS · {Workspace}"), h1 title (Bricolage 800), description, close (x) 40×40 top-right | panel padding 32px 36px 40px, scrolls | sticky bar 56px: back chevron 44×44 (left), centred title that fades in after 36–84px of scroll, close 44×44 (right); h1 32px; panel padding 0 16px | — |
| Section cards | one card per section: title (700 16px), optional description, rows/fields | `var(--card)`, 1px `var(--line)`, radius 18px, padding 20px, gap 10px between cards | full width, same | — |
| Section "Basics" | Workspace name field, Slug (read-only), Save changes | card | card, sticky full-width Save | — |
| Section "Logo" | row: 44×44 logo tile radius 14px (initials on tone colour, or uploaded image cover), name, sub, "Upload logo"/"Replace" + "Remove" (danger) | list row | actions wrap | hidden file input PNG/JPEG/WebP ≤ 5 MB |
| Section "Transfer ownership" (Owner) | description; "WHAT CHANGES" list of 3 items (24px tiles: crown butter, shield lilac, check mint); "New owner" radio list of members (36px avatar, name, email, role pill, 20px radio); "Transfer" / "Transfer to {First}" primary (crown icon) | card; people rows min-height 56px radius 16px (selected `var(--pri-soft)` + 1.5px `var(--pri)`) | full width; button full width | empty: "No one to hand it to yet" / "Invite a member. Once they accept, you can make them the owner here." + "Invite a member" |
| Section "Transfer ownership" (non-owner) | lock 16px + "Only the owner ({Name}) can transfer ownership." + WHAT CHANGES list | card, read-only | same | — |
| Section "Delete workspace" (Owner) | title in `var(--danger)`; row "Delete {Workspace}" + "Delete workspace" (danger) | danger card | same | after delete (prototype): sub "Deleted in this prototype session." |
| Section "Leave workspace" (non-owner) | row "Leave {Workspace}" (arrow tile), sub "You're a/an {Role} here.", "Leave" (danger) | card | same | — |

## Data display

Primitive: list (New owner radio list)

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | n/a — rows: radio 20px · avatar 36px (initials) · name (700) + email (13px muted) · role pill (Admin `#CDBDFF`/`#2E1F73`, Editor `#B4EBCB`/`#0B4A2E`, Viewer `#BFD9FF`/`#1B3F8C`) |
| Column widths     | radio 20px; avatar 36px; text flex; pill auto |
| Sortable          | no — members order |
| Row height        | min 56px, padding 8px 12px, gap 8px between rows |
| Row click         | selects (click again deselects) |
| Row actions       | none |
| Selection         | single (radio) |
| Mobile behaviour  | same full-width rows |
| Pagination        | none (assumed scroll inside card after 8 members) |

Eligible: every member except you and the current Owner who accepted their invitation.
Buttons: secondary min-height 40px, padding 0 16px, radius 12px, 1.5px `var(--line)` border, 600 13.5px; hover `var(--line2)`; danger variant `var(--danger)` text/border, hover `var(--danger-tint)`; focus ring 2px `var(--pri-deep)` (assumed); disabled 50% opacity / `var(--line)` fill; loading spinner (assumed — not in prototype).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Workspace name | text 48px | "Workspace name" | "Acme Studio" | — | yes | empty → Save disabled (no hint); max 50 chars (assumed — not in prototype); default "Nora's Studio" |
| 2 | Slug | text read-only | "Slug" | — | "Used in your workspace's links, so it can't be changed. Changing it would break links you've already shared." | n/a | value "noras-studio" |
| 3 | Logo | file | "Upload logo" / "Replace" | — | "Shown in the workspace switcher and on invites. PNG, JPEG or WebP, up to 5 MB." | no | wrong type → "Use a PNG, JPEG or WebP image."; > 5 MB → "That image is over 5 MB."; ok → "Logo updated"; Remove → "Logo removed" |
| 4 | New owner | radio list | "New owner" | — | — | yes for Transfer | Transfer disabled (`var(--line)` fill) until one selected |
| 5 | Confirm name (transfer dialog) | text `#fw-dlg-in`, 46px, maxLength 40 | "Type {Workspace} to confirm" | — | — | yes | on confirm: trimmed value ≠ workspace name exactly → toast "Type {Workspace} exactly to confirm" + input refocused; empty → "Give it a name first" |

- Error display: toasts; Save disabled when invalid.
- Submit: Basics "Save changes" (bottom-right, disabled until dirty & non-empty, hint "You have unsaved changes."); Transfer primary.
- Loading: assumed spinner on the button (not in prototype).
- Success: "Workspace saved" · "{First} is now the owner. You're an admin." (you become Admin, page switches to non-owner view).
- Dirty-state guard: none (draft discarded on leave).

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | Settings itself: bottom sheet dialog (max-width 1040px, height 88dvh, top radius 28px). Confirmations: centered alertdialog over it (max-width 450px, radius 28px, padding 28px, sticker icon, title Bricolage 800 27px, body 15px muted, overlay `rgba(20,12,40,.52)` blur 4px, z-index 80). |
| Shape (mobile)  | Settings: full-screen page (≤899px), list→page push navigation ≤767px. Confirmations: bottom sheet (radius 28px 28px 0 0, slide-up 280ms). |
| Trigger         | Settings: user avatar menu (top-right) items Profile / Security / Email notifications / Theme, identity menu, deep links `ORG/settings/:tab`. Confirms: destructive or sensitive buttons on this page. |
| Size            | see shape |
| Dismiss         | Settings: overlay click, Esc, close (x) "Close settings". Confirm: overlay, Esc, secondary button. Esc closes the topmost layer first. |
| Header          | Settings: sidebar title "Settings"; panel close at top-right. Confirm: icon sticker, title, body. |
| Footer          | Confirm: [secondary "Cancel" / custom] [alt (optional)] [primary or danger], left-aligned, gap 10px, buttons min-height 44px |
| Multi-step      | no (sensitive actions chain confirm → "Confirm it's you" re-auth dialog) |
| Initial focus   | Settings: current nav item / panel (assumed — not in prototype); confirm with input: input focused and selected (80ms); otherwise primary button (assumed) |

Page dialogs:
- Transfer: "Make {First} the owner of {Workspace}?" (crown) / "{First} gets billing and can delete the workspace. You stay on as an admin." / input "Type {Workspace} to confirm" / "Cancel" · "Make {First} the owner".
- Delete workspace: "Delete {Workspace}?" / "All automations stop and every member loses access straight away. This can't be undone." / "Cancel" · "Delete workspace" (danger) → re-auth ("delete this workspace").
- Leave: "Leave {Workspace}?" / "You'll lose access straight away. An admin can invite you again." / "Cancel" · "Leave workspace" (danger).

Re-authentication dialog (used before sensitive actions): title "Confirm it's you" (shield icon); body with passkeys: "Use a passkey, or a 6-digit code we email to {email}, before you {action}." primary "Use a passkey", alt "Email me a code"; without passkeys: "Enter the 6-digit code we email to {email} before you {action}." primary "Email me a code". Success toasts "Passkey checked" / "Code checked." (prototype appends "Prototype: no email was sent." — prototype-only).

## Multi-step flow

- Steps (ordered): Transfer = pick member → confirm dialog with typed name → done. Delete = confirm → re-auth → done.
- **Sequence varies by input?** yes — by role: Owner gets Transfer picker + Delete; Admin/Editor/Viewer get read-only Transfer + Leave. Transfer with no eligible members shows the empty state with "Invite a member" instead of the picker. Re-auth variant depends on passkeys.
- Progress indicator: none
- Navigation: Cancel aborts at any point
- Per-step validation: typed name must match exactly; re-auth must succeed
- Edit mode: n/a

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | n/a — no preview panel on this page |
| Switching              | n/a |
| Surface per input type | n/a |
| Frame sequence         | n/a |
| Frame durations        | n/a |
| Progressive reveal     | n/a |
| Static fallback        | n/a |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Close settings | x | 18 | yes ("Close settings") |
| Mobile back | chevron-left | 20 | yes ("Back to settings") |
| Settings search | search | 16 | no |
| Nav: Profile / Account / Security / Sessions / Email notifications / Appearance | user / hash / shield / monitor / mail / palette | 17 | no |
| Nav: General / Members / Roles / Billing & plan / API keys / Audit log / Connected accounts | building / users / crown / credit-card / key / scroll-text / link | 17 | no |
| Plan badge | crown | 12 | yes ("Studio plan feature") |
| Logo upload | upload (assumed) | 16 | no |
| Transfer / What changes | crown / shield / check | 16 / 13 | no |
| Non-owner lock | lock | 16 | no |
| Delete row | triangle-alert | 19 | no |
| Leave row | arrow-right | 19 | no |

Library: Lucide · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Settings open (desktop) | translateY (fw-slideup) | 340ms | cubic-bezier(.2,.8,.2,1) |
| Settings overlay | opacity (fw-fade) | 200ms | ease |
| Mobile list → page | panel push-in (fw-stpush) | 320ms | cubic-bezier(.2,.8,.2,1) |
| Mobile page → list | sidebar pop (fw-stpop) | 300ms | cubic-bezier(.2,.8,.2,1) |
| Mobile sticky title | opacity, scroll-linked 36→84px | scroll | linear |
| Nav item hover | background | 150ms | ease |
| Field focus | border-color | 150ms | ease |
| Save button enable | background, color | 180ms | ease |
| Confirm dialog | fw-pop | 220ms | ease |

Reduced-motion: all settings animations disabled (sheet, push/pop, scroll-linked title); content appears in place.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Settings panel | skeleton section cards ×2, 160px (assumed — not in prototype) | n/a — page always has content | "Couldn't load settings. Try again" + retry (assumed — not in prototype) |
| Settings search | — | "No settings match that search." (nav filters by label, case-insensitive, live; empty groups hidden) | — |
| Logo | — | "No logo yet. A coloured tile with your initials shows instead." | file errors as toasts |
| New owner list | — | "No one to hand it to yet" / "Invite a member. Once they accept, you can make them the owner here." + "Invite a member" | — |
| Delete | — | — | prototype only: "Deleted in this prototype session." |

## Copy

| Key | Exact string |
| --- | ------------ |
| settings.title | "Settings" |
| settings.search | "Search settings" |
| settings.close | "Close settings" |
| eyebrow | "WORKSPACE SETTINGS · {Workspace}" |
| title | "General" |
| desc | "How your workspace appears in the switcher and on invites." |
| basics | "Basics" · "Workspace name" · "Slug" · "Save changes" |
| logo | "Logo" · "Upload logo" · "Replace" · "Remove" · "Your uploaded logo" |
| transfer | "Transfer ownership" · "Hand this workspace to someone else. You'll stay as an admin." (non-owner: "Hand this workspace to someone else.") · "WHAT CHANGES" · "{First} gets billing and can delete the workspace" (none picked: "They get billing and can delete the workspace") · "You become an admin" · "Nothing else changes: members, automations and connected accounts stay as they are" · "New owner" · "Transfer" / "Transfer to {First}" · "Only the owner ({Name}) can transfer ownership." |
| delete | "Delete workspace" · "Deletes {Workspace} with its automations and audience, for everyone." · "Delete {Workspace}" · "Only the owner can do this. It can't be undone." |
| leave | "Leave workspace" · "You'll lose access to {Workspace} straight away. An admin can invite you again." · "Leave {Workspace}" · "You're a/an {Role} here." · "Leave" |

Notes: Toasts beginning "Prototype:" ("Prototype: the workspace wasn't really deleted", "Prototype: you're still in {Workspace}") are prototype-only; real build signs the user out of the workspace and routes to /workspaces. Keyboard: Tab order = sidebar search → nav items → panel close → panel controls top to bottom; focus trapped in the Settings dialog; Esc closes the topmost confirm, then Settings; Enter in a single text field submits its section where noted.
