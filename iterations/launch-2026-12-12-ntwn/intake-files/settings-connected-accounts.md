# Screen: Settings · Connected accounts

- Route: /organization/:organizationSlug/settings/connected-accounts (+ /organization/:organizationSlug/settings/connected-accounts/:accountId for one account's reply settings)
- Purpose: List the Instagram accounts (grouped by Meta business) and Meta ad accounts this workspace uses, check them against Meta, and add, pause, reconnect or disconnect them; the detail page sets per-account reply behaviour.
- Entry points: Settings side menu "Connected accounts" (group "Workspace", icon link, value = account count e.g. "3", red 8px dot when any account/business needs attention); row menu "Reply settings" → detail. Opening the list always starts a Meta check.
- Exit points: "Connect more accounts" / "Pick accounts" / "Reconnect" / "Share it on Meta" / "Share more on Meta" → connect-instagram flow (sheet over the app); detail "Open" → automations (filtered to that account, settings closed); close; mobile back → settings list (detail back → list of settings, prototype).
- Access: Owner/Admin (isAdmin): every action. Editor/Viewer: read-only — no "Connect more accounts", no "…" menus, no Add/Pick/Reconnect/Share buttons, no "Allow ads access" button; notes "Ask an Admin to connect accounts." and "Ask an Admin to allow ads access."; grouped description becomes "Only owners and admins can add or remove accounts.". Detail page is reached only from the admin menu (prototype does not gate it directly; build: Owner/Admin only, others redirected to the list — assumed). Plan: no plan gate.
- Layout shell: settings dialog over the current app page (desktop centered dialog with side menu; phone full-screen pushed page)
- Breakpoints: desktop ≥900px · tablet 768–899px (list OR page) · mobile ≤767px (full screen)

## Regions (top to bottom)

List page:

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Settings header | eyebrow "Workspace settings · {Workspace}", H1 "Connected accounts", desc | as settings-members.md | sticky 56px bar; H1 32px | desc "The Instagram accounts magnozy answers for in {Workspace}, and the ad accounts you allowed." |
| Instagram accounts | section: H2, desc, action "Connect more accounts" (right), Meta check line, rows (business headers + account rows + "Ready to add"), note | card `var(--card)` 1px `var(--line)` radius 24px padding 24px; action 40px `var(--pri)` fill, plus 16px | padding 16px radius 20px; action full width above rows | desc single business: "{Business} on Meta · Connected by {Name} · {D Mon}"; grouped (≥2 businesses): "Each one answers with its own automations." |
| Meta check line | status icon 14px + text + "Refresh" link | `role="status"` aria-live polite; 13px muted lh 1.45, margin-top 10px; Refresh 32px 600 13px | same | Refresh hidden while checking |
| Ad accounts | section: H2 "Ad accounts", desc, then either ad rows + "Manage ad access on Meta" link, or an "Allow ads access" card | same card | same | depends on ads permission |

Detail page (:accountId):

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Header | eyebrow "Connected account", H1 "{@handle}", desc "Instagram account in {Workspace}. Everything here applies to this account only." | as above | as above | side menu keeps "Connected accounts" highlighted |
| Status | row 1 status (round initials tile 44px lilac) + tag + Reconnect + Pause/Resume; row 2 "{N} automations" + "Open" | section card | buttons wrap below text | — |
| How this account replies | 3 switch rows | section card | switch row min-height 56px; whole row toggles | — |
| Disconnect {@handle} | danger section (border rgba(192,40,60,.3), title `var(--danger)`), desc, "Disconnect" button (x 16px, outline) | section card | button full width | — |

## Data display

Primitive: list

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | Account row: avatar 40px (account gradient + initials) with 18px Instagram badge (Simple Icons instagram 13px on `var(--card)` circle, offset −3px bottom-right) · handle (700 15px) · status chip · sub (13px muted) · [action button] · "…" menu button. Business header row: tile 44px radius 14px (building 18px; Side Project butter, others lilac) · business name · chip · sub "Meta business · Connected by {Name} · {D Mon}" / "Meta business · No accounts added yet" · [Pick accounts / Reconnect] · "…" menu. Ad row: tile target 19px pink · name · chip "Active"/"Disabled" · sub "{Business} · Used in {N} automation(s)" / "{Business} · Not used yet" |
| Column widths     | text flex 1 1 210px; buttons auto; menu button 40×40 margin-left auto |
| Sortable          | no; businesses in connection order, accounts in connection order under their business (indented 20px when grouped) |
| Row height        | padding 14px 0 (≈68–72px); 1px `var(--line2)` top border; business headers after the first get margin-top 8px |
| Row click         | none (actions only) |
| Row actions       | see Account / Business menus below |
| Selection         | none |
| Mobile behaviour  | collapse; tile 40px; buttons wrap under text with 52px indent |
| Pagination        | none |

Account status chip (24px, padding 0 10px, radius 999px, 12px/700, `#1E1730` text, 1px rgba(30,23,48,.16)): priority order — business expired → "Stopped" `#FFC2D4`, sub "Reconnect {Business} to keep replying"; no longer shared by Meta → "No longer shared" `#FFE58A`, sub "Meta no longer shares it with magnozy, so it can't reply", button "Share it on Meta" (admin); token needs reconnect → "Needs attention" `#FFE58A`; paused → "Paused" `#FFE58A`; else "Connected" `#B4EBCB`, sub "{Display name} · {12,345 followers} · {N} automations" (followers only when insights allowed; en-US grouping; "1 automation").
Business chip: "Connected" `#B4EBCB` or "Needs reconnect" `#FFE58A` (+ admin "Reconnect" button); no chip when no accounts added (+ admin "Pick accounts").
"Ready to add" row (Meta newly shared an account): caption "Ready to add" (DM Mono 10.5px uppercase) · avatar · "{@handle}" · sub "{Display} · {880 followers} · Newly shared on Meta" · admin "Add" → toast "{@handle} added. It answers with its own automations.".
Wrong-business warning (inside a business row, `role="alert"`): padding 12px 14px, radius 14px, `var(--line2)` bg, 1.5px `#D9A400` border, text 600 13.5px "You picked a different Meta business. Reconnect with {Business}, or use Share more on Meta to add another business." + "Try again" (primary) + "Share more on Meta".
Ad chip: "Active" `#B4EBCB` / "Disabled" `#DCD4F5`.

Menus ("…" button 40×40 radius 12px, 1px `var(--line)`, dots 18px, aria "More for {name}", aria-haspopup menu / aria-expanded): popover `role="menu"` right-aligned, top 100%+6px, min-width 200px, padding 6px, `var(--card)`, 1px `var(--line)`, radius 16px, shadow `0 18px 40px rgba(20,12,40,.18)`, z-index 41; transparent click-catcher fixed inset 0 z-index 40 closes it. Items 44px, radius 12px, 600 14px (danger items `var(--danger)`).
- Account menu: "Pause" / "Resume" (toast "{@handle} paused" / "{@handle} resumed"), "Reconnect", "Reply settings" (→ detail), "Disconnect" (danger, confirm).
- Business menu: "Reconnect", "Share more on Meta", "Disconnect business" (danger, confirm).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Mark chats as read (detail) | switch (`role="switch"`, aria-checked, aria-label = title) | Mark chats as read | — | When magnozy answers, the chat shows as read in Instagram. | — | default on; saves instantly |
| 2 | Hand over to the Inbox (detail) | switch | Hand over to the Inbox | — | When someone asks for a person, magnozy stops and the chat lands in the Inbox. | — | default on |
| 3 | Quiet hours (detail) | switch | Quiet hours | — | No opening messages between 10 pm and 8 am. Replies to comments still go out. | — | default off; window fixed 22:00–08:00 workspace time (not editable in prototype) |

Switch: hit area 40×40 (mobile 52×44, whole row clickable); track 36×20 radius 999px, on `var(--switch-on)` `#17A566`, off `var(--faint)`; knob 16px white, left 2px→18px, shadow 0 1px 2px rgba(0,0,0,.25); transition .15s ease.

- Error display: toasts only.
- Submit: n/a — switches and actions apply instantly.
- Loading: Meta check "Checking with Meta…" (1000ms in prototype); "Allow ads access" button reads "Opening Meta…" for 1400ms (clicks ignored meanwhile), toast "Opening Meta to allow ads access…" then "Back from Meta. Ads access allowed: 2 ad accounts found."
- Success: toasts listed in Copy.
- Dirty-state guard: n/a.

Buttons: primary (Connect more accounts, Pick accounts, Reconnect, Add, Share it on Meta, Try again, Allow ads access) 40px, padding 0 14–16px, radius 12px, 600 13.5px, `var(--pri)` fill. Neutral outline (`act`): 40px, 1px `var(--line)`, ink. Link buttons (Refresh, Manage ad access on Meta): no border, 600, 32–36px. States: hover outline `var(--line2)` (menu items transparent → assumed `var(--line2)`); focus 2px `var(--pri-deep)` outline offset 2px; active none; disabled n/a; loading as above.

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | "…" menus: popover (dropdown). Disconnect confirms: centered alertdialog (z-index 80, max-width 450px, radius 28px, padding 28px, pink sticker + alert icon). |
| Shape (mobile)  | Menus: popover (same). Confirms: bottom sheet ≤767px (radius 28px 28px 0 0, slide-up 280ms). |
| Trigger         | "…" button; "Disconnect" / "Disconnect business" |
| Size            | menu min-width 200px; dialog max-width 450px |
| Dismiss         | menu: click outside or item; Esc closes settings (no menu-specific Esc in prototype — assumed Esc closes menu first). Dialog: overlay, Esc, "Cancel" |
| Header          | dialog title Bricolage 800 27px; body 15px muted |
| Footer          | ["Cancel"] [danger primary] |
| Multi-step      | no |
| Initial focus   | menu: first item (assumed); dialog: primary (assumed); focus trapped in dialog |

Confirms:
- Account (list menu): "Disconnect {@handle}?" / "Its automations are paused. Automations, contacts and history are kept. You can then add it in another workspace." / "Disconnect" → toast "{@handle} disconnected".
- Account (detail): "Disconnect {@handle}?" / "Its automation is paused right away. Connect it again later and resume them." or "Its {N} automations are paused right away. Connect it again later and resume them." / "Disconnect" → detail switches to the next account.
- Last account guard (both): toast "Keep one account connected. Connect another first." (nothing removed).
- Business: "Disconnect {Business}?" / "Automations on {@a, @b} are paused. Automations, contacts and history are kept. Only in this workspace." / "Disconnect business" → toast "{Business} disconnected. Its automations are paused."; last business guard toast "Keep one Meta business connected. Connect another first."

## Multi-step flow

- Steps (ordered): n/a on this page — adding/reconnecting hands off to connect-instagram.
- **Sequence varies by input?** yes for Reconnect: business expired (Side Project) → reconnects in place, toast "Reconnected Side Project. Its accounts reply again."; user picked a different Meta business → wrong-business warning shown in that business row; otherwise → connect-instagram flow. "Connect more accounts"/"Pick accounts" → choose step of connect flow when Meta has shareable accounts, else its intro.
- Progress indicator: none
- Navigation: n/a
- Per-step validation: n/a
- Edit mode: n/a

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | n/a — no preview |
| Switching              | n/a |
| Surface per input type | n/a |
| Frame sequence         | n/a |
| Frame durations        | n/a |
| Progressive reveal     | n/a |
| Static fallback        | n/a |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Side-menu item | link | 17px | no |
| Attention dot | — (8px `var(--danger)` circle) | 8px | yes via item aria "Connected accounts, one needs attention" |
| Instagram badge | instagram (Simple Icons) | 13px | no |
| Business tile | building-2 | 18px | no |
| Ad account tile | target | 19px | no |
| Connect more accounts | plus | 16px | no |
| Row menu | ellipsis | 18px | yes — aria "More for {name}" |
| Check: checking / ok / failed | refresh-cw / check / triangle-alert | 14px | no (text beside) |
| Detail: automations row | zap | 19px | no |
| Detail: Mark as read / Hand over / Quiet hours | check / users / clock | 19px | no |
| Detail tags: Healthy / Action needed | check / triangle-alert | 11px | no |
| Disconnect section action | x | 16px | no |

Library: Lucide (brand: Simple Icons) · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Switch knob / track | left, background | 150ms | ease |
| Meta check | status text swap after request (prototype 1000ms) | — | — |
| Allow ads access | button label busy (prototype 1400ms) | — | — |
| Dialog / sheet | as settings-members.md | 220ms / 280ms | ease / cubic-bezier(.2,.8,.2,1) |

Reduced-motion: switches change instantly (assumed).

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Instagram accounts | check line "Checking with Meta…" (refresh icon), last known list stays visible | business with no accounts: "Meta business · No accounts added yet" + "Pick accounts"; zero accounts overall not reachable (last-account guard) | check failed: "Couldn't check with Meta. Showing the last known list." (alert icon) + Refresh |
| Check result | — | "Up to date with Meta" | changes: "1 new account shared · 1 account no longer shared" (parts joined " · ") |
| Ad accounts (no ads permission) | "Opening Meta…" | dashed card (1.5px, radius 16px, padding 16px, 600 14px) "Allow ads access to start automations from your ads" + "Allow ads access" (admin) | n/a |
| Ad accounts (permission granted) | n/a | dashed box "No ad accounts are shared with magnozy right now." (link hidden) | n/a |
| Detail status | — | — | bad: "Needs reconnecting" / "Meta asked us to log in again. Nothing sends until you reconnect." tag "Action needed" |
| Detail paused | — | — | "Paused" / "Automations on this account don't reply while it's paused." |
| Detail healthy | — | — | "Connected" / "Synced 2m ago · {live} of {N} automations live" tag "Healthy" |
| Permission | — | — | Editor/Viewer read-only as in Access |

## Copy

| Key | Exact string |
| --- | ------------ |
| nav.label | Connected accounts |
| nav.aria.bad | Connected accounts, one needs attention |
| title | Connected accounts |
| desc | The Instagram accounts magnozy answers for in {Workspace}, and the ad accounts you allowed. |
| ig.title | Instagram accounts |
| ig.desc.grouped.admin | Each one answers with its own automations. |
| ig.desc.grouped.member | Only owners and admins can add or remove accounts. |
| ig.desc.single | {Business} on Meta · Connected by {Name} · {D Mon} |
| ig.action | Connect more accounts |
| ig.note.member | Ask an Admin to connect accounts. |
| check.checking | Checking with Meta… |
| check.ok | Up to date with Meta |
| check.fail | Couldn't check with Meta. Showing the last known list. |
| check.new | 1 new account shared |
| check.gone | 1 account no longer shared |
| check.refresh | Refresh |
| chip.* | Connected · Needs attention · No longer shared · Paused · Stopped · Needs reconnect · Active · Disabled |
| row.sub | {Display} · {N followers} · {N automations} |
| row.sub.stopped | Reconnect {Business} to keep replying |
| row.sub.unshared | Meta no longer shares it with magnozy, so it can't reply |
| row.shareOnMeta | Share it on Meta |
| biz.sub | Meta business · Connected by {Name} · {D Mon} |
| biz.sub.none | Meta business · No accounts added yet |
| biz.pick | Pick accounts |
| biz.pick.aria | Pick accounts from {Business} |
| biz.reconnect | Reconnect |
| biz.warn | You picked a different Meta business. Reconnect with {Business}, or use Share more on Meta to add another business. |
| biz.warn.retry | Try again |
| biz.warn.share | Share more on Meta |
| ready.cap | Ready to add |
| ready.sub | {Display} · {880 followers} · Newly shared on Meta |
| ready.add | Add |
| toast.added | {@handle} added. It answers with its own automations. |
| menu.acct | Pause / Resume · Reconnect · Reply settings · Disconnect |
| menu.biz | Reconnect · Share more on Meta · Disconnect business |
| toast.pause | {@handle} paused / {@handle} resumed |
| ads.title | Ad accounts |
| ads.desc.on | From the same Meta login. Ad accounts aren't tied to one workspace. Ad automations run on the workspace that has the ad's Instagram account. |
| ads.desc.off | From the same Meta login |
| ads.card | Allow ads access to start automations from your ads |
| ads.allow | Allow ads access |
| ads.going | Opening Meta… |
| ads.note.member | Ask an Admin to allow ads access. |
| ads.link | Manage ad access on Meta |
| ads.empty | No ad accounts are shared with magnozy right now. |
| ads.used | Used in 1 automation / Used in {N} automations / Not used yet |
| toast.ads.go | Opening Meta to allow ads access… |
| toast.ads.done | Back from Meta. Ads access allowed: {N} ad accounts found. |
| toast.reconnected | Reconnected Side Project. Its accounts reply again. |
| dlg.acct.title | Disconnect {@handle}? |
| dlg.acct.body.list | Its automations are paused. Automations, contacts and history are kept. You can then add it in another workspace. |
| dlg.acct.body.detail | Its {N} automations are paused right away. Connect it again later and resume them. |
| dlg.acct.primary | Disconnect |
| toast.disconnected | {@handle} disconnected |
| toast.lastAcct | Keep one account connected. Connect another first. |
| dlg.biz.title | Disconnect {Business}? |
| dlg.biz.body | Automations on {@a, @b} are paused. Automations, contacts and history are kept. Only in this workspace. |
| dlg.biz.primary | Disconnect business |
| toast.bizGone | {Business} disconnected. Its automations are paused. |
| toast.lastBiz | Keep one Meta business connected. Connect another first. |
| detail.eyebrow | Connected account |
| detail.desc | Instagram account in {Workspace}. Everything here applies to this account only. |
| detail.status | Status |
| detail.ok | Connected · Synced 2m ago · {live} of {N} automations live · Healthy |
| detail.bad | Needs reconnecting · Meta asked us to log in again. Nothing sends until you reconnect. · Action needed |
| detail.paused | Paused · Automations on this account don't reply while it's paused. |
| detail.autos | {N} automations · Open them on the Automations page. · Open |
| detail.replies | How this account replies |
| detail.danger.title | Disconnect {@handle} |
| detail.danger.desc | Its automations are paused. Automations, contacts and history are kept. |
| detail.danger.btn | Disconnect |

Notes: Prototype-only data: businesses "Nora Atelier" (Connected by Nora · 2 Dec) and "Side Project" (Connected by Priya · 9 Dec); ad accounts "Nora Atelier Ads" (active), "Studio Promo" (disabled); "@nora.prints" newly shared; state-switcher chips (bizExpired, bizWrong, metaCheckMode) are gallery helpers. Keyboard: Tab order = Connect more accounts → Refresh → per row action → "…" → menu items (arrow keys assumed) → ads button/link; Esc closes dialog, then settings. aria-labels: "Reconnect {@handle}", "Pause {@handle}" / "Resume {@handle}", "Open the automations of {@handle}", "Add {@handle}".
