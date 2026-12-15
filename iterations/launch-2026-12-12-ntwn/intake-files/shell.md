# Shell

The frame around every in-app screen (`/organization/:organizationSlug/...`). Auth and public screens (sign-in, two-factor, sign-in-error, workspace-invitation, workspaces, onboarding, app-loading, page-not-found, something-went-wrong) render **without** this shell.

## Structure

| Field             | Desktop (≥ 900 px)                                                                                                                                                                                                                         | Mobile (≤ 767 px)                                                                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shape             | **Top nav**: a floating header card stuck to the top of the scroll area. No sidebar.                                                                                                                                                         | Compact top bar (identity on the left, You avatar on the right) plus a **floating bottom dock** for main navigation                                                                                      |
| Sidebar width     | n/a: there is no sidebar; navigation sits in the header                                                                                                                                                                                       | n/a: no sidebar; the bottom dock replaces it                                                                                                                                                            |
| Collapsible?      | No. Between 900 and 1080 px the header compresses (see Responsive). Nothing is persisted.                                                                                                                                                   | The dock turns compact (icons only) while the page scrolls down and returns to full (icon + label) when scrolling up or at either end of the page. This is not persisted.                              |
| Header height     | About 61 px: 44 px controls + 8 px padding top and bottom + 1 px border. `position: sticky; top: 0; z-index: 55`. Background `var(--card)`, 1 px `var(--line)` border with no top border, radius `0 0 20px 20px`, padding `8px 16px`.   | 56 px measured at 390 px wide, with the same sticky card treatment                                                                                                                                     |
| Content max-width | 1380 px, centred. Scroll container padding: `0 clamp(16px, 3.4vw, 56px) 128px`. The 128 px bottom padding keeps content clear of notices.                                                                                           | Full width minus 16 px side padding (lower bound of the clamp). 128 px bottom padding clears the dock.                                                                                                  |
| Nav position      | Centred in the header. A 3-column grid `minmax(0,1fr) auto minmax(0,1fr)` puts identity on the left, nav truly centred and stats + You on the right.                                                                                    | **Bottom bar (dock)**: fixed, `bottom: 20px`, centred, `max-width: calc(100vw - 24px)`, measured at 366 × 66 px on a 390 px screen. Hidden at ≥ 768 px.                                               |

## Header — left to right

| Slot | Contents | Mobile behaviour |
| ---- | -------- | ---------------- |
| 1. Identity button | A 44 px tall button, padding 0 8 px, radius 12 px, hover background `var(--line2)`, `aria-haspopup="menu"`. Inside: a 36 px account avatar (initials on the account's gradient, radius 30%, font 38% of size, weight 700, ink `#1E1730`) with a 17 px Instagram brand badge at its bottom-right (offset −3 px, ringed in `var(--card)`). Text stack, max 220 px: display name (14 px/700, ellipsis), then `@handle` (12.5 px, `var(--muted)`) followed by ` · <workspace name>` when the user is in more than one workspace. Then a `chevron-down` icon (`var(--muted)`), shown only when there is something to switch, with an 8 px `var(--danger)` dot when invitations are pending. When there are several workspaces, a workspace tile peeks behind the avatar; on hover or open it rotates −16° and moves (−2 px, −2 px) over 180 ms ease. | The `@handle · workspace` sub-line is hidden. The button grows to fill the space (`flex: 1 1 auto`). Tapping opens a **bottom sheet** titled "Where you're working" instead of the popover. At ≤ 940 px the ` · workspace` part is hidden. |
| 2. Main nav | Four buttons: Automations, Inbox, Audience, Broadcasts (see Navigation). | Moves to the bottom dock |
| 3. Spacer | `flex: 1`; hidden at ≥ 900 px because the grid centres the nav instead | n/a: the nav is not in the mobile header |
| 4. Live stats | `aria-hidden`. A 7 px `var(--live)` dot, then "`{N}` live", then "· `{runs}` runs" (runs is a compact number such as `4.9k`). DM Mono 11.5 px, `var(--muted)`, nowrap. | Hidden below 900 px. The "· runs" part is already hidden below 1240 px. |
| 5. You button | A 44 × 44 px button, radius 14 px, hover `var(--line2)`, `aria-label="You: {name}"`. Holds a 32 px round avatar: initial in Bricolage Grotesque 800, 14 px, on `var(--mint)` `#B4EBCB`. Opens the "You" menu. | Same; it stays at the top right |

**Identity menu** (a popover with `role="menu"`, 340 px wide, `max-width: calc(100vw - 28px)`, `max-height: calc(100dvh - 120px)`, radius 20 px, 8 px padding, shadow `0 24px 60px var(--shadow)`, opening animation `fw-pop` 160 ms ease, placed 12 px under the button, left-aligned). Top to bottom:

1. "WORKSPACES `{count}`" label (DM Mono 10.5 px, tracking .08em, uppercase), shown only when the user is in more than one workspace.
2. Current workspace header: tile, name (Bricolage 800, 15.5 px) and meta "`{Role}` · `{Plan}`" (for example "Owner · Free").
3. Instagram accounts as `menuitemradio` rows: avatar, `@handle`, meta "Connected · N automations" or "Needs reconnecting · N automation(s)", an 8 px status dot (`var(--live)` when connected, `var(--danger)` when it needs reconnecting) and a check on the current account. The list scrolls past 292 px. A search field "Find an account" appears when there are many accounts; with no match it shows "No account matches that.".
4. "Reconnect `{@handle}`" primary button, when the current account needs fixing.
5. "Connect more accounts" (dashed 1.5 px border, `plus` icon, `var(--pri-deep)`), for Owners and Admins. Other roles see a disabled "ask an admin" item.
6. Pending invitation rows (butter tint): name, "From `{inviter}` · `{role}`", and Accept / Decline buttons.
7. "Create workspace" (shown in multi-workspace mode).
8. A 1 px divider.
9. Plan card (background `#1E1730`, white text, radius 16 px): an 8 px dot (mint when OK, butter in grace, blush when lapsed), "`{Plan}` plan" with ", lapsed" when lapsed, an action button ("Upgrade" on Free, "Manage" on paid plans, "Update card" in grace or when lapsed) and the line "820 DMs sent this month. No plan has a cap." (or the grace / lapsed line).
10. Menu items: "Workspace settings" (`sliders-horizontal`), "Members" (`users`), "Billing" (`credit-card`; disabled for non-owners with the tooltip "Only owners and admins can see billing" and the note "Owners only"), "Connected accounts" (`link`), "Create another workspace" (`plus`, single-workspace mode only).

**You menu** (a popover with `role="menu"`, 300 px wide, right-aligned, same surface styling). Top to bottom: a header with a 40 px avatar, name (14.5 px/700) and email (12 px, muted); a divider; "Profile" (`user`), "Security" (`shield`), "Email notifications" (`mail`); a Theme row with a segmented control of two icon buttons, "Light mode" (`sun`) and "Dark mode" (`moon`); then "Help and shortcuts" (`circle-help`, toast "Help opens in a new tab. Press ? for shortcuts") and "Sign out" (`arrow-right`). "Prototype screens" is prototype-only and is **not** built.

## Sidebar — top to bottom

| Slot | Contents | Mobile behaviour |
| ---- | -------- | ---------------- |
| n/a | There is no sidebar on any breakpoint; navigation lives in the header (desktop) or the dock (mobile). | n/a: there is no sidebar to adapt |

## Navigation

| Field                 | Value |
| --------------------- | ----- |
| Items (ordered)       | 1. "Automations": Lucide `zap`. 2. "Inbox": `message-circle`. 3. "Audience": `users`. 4. "Broadcasts": `megaphone`. All icons are 18 px. |
| Active treatment      | Desktop header: background `var(--pri-soft)` (`#E9E2FF` light, lilac 16% in dark), text `var(--pri-deep)`, weight 600, `aria-current="page"`. Dock: a white `#FFFFFF` pill with ink `#1E1730` text on the dark dock. |
| Hover treatment       | Desktop: background `var(--line2)`. Dock: `filter: brightness(1.15)`. Transitions: background and color over 180 ms ease. |
| Grouping              | None: one flat row of 4 items. In the dock, a 1 px divider (`rgba(255,255,255,.13)`) separates the items from the "New" action. |
| Overflow              | None: 4 fixed items. Below 940 px, inactive items in the desktop header drop their label and show the icon only. Below 1080 px the item padding becomes 0 8 px. |
| Badge / count support | Yes. Automations shows the count of live automations on a lilac `#DCD4F5` pill. Inbox shows the count of unread conversations for the current Instagram account on a pink `#FF5C8A` pill. Pill: 20 px tall, min-width 20 px, 11.5 px/700 ink text with an ink ring (ink on `#FF5C8A` ≈ 6:1). A count of 0 hides the badge. |

**Dock** (mobile): background `#1E1730`, 1 px `rgba(255,255,255,.14)` border, radius 20 px, 4 px padding, gap 5 px, shadow `0 18px 44px rgba(20,12,40,.38)`, `z-index: 50`. Items are min 40 px tall, padding 8 × 12 px, radius 12 px, 13.5 px/600; inactive text is `rgba(255,255,255,.78)`. A trailing "New" button on butter `#FFE58A` with ink text (`plus` icon, label "New", `aria-label="New automation"`) opens the New automation sheet. At ≤ 560 px the dock labels hide and the New button becomes padding 8 × 24 px, radius 12 px.

## Where do these live?

| Surface                                                             | Placement in your shell |
| ------------------------------------------------------------------- | ----------------------- |
| Brand logo / wordmark                                               | In-app there is no logo: the identity button (account avatar with the Instagram badge) takes the top-left slot. The "magnozy" wordmark (a bolt tile plus the word "magnozy") appears on auth screens. Suggested: put the wordmark at the top of the Identity menu, or as a 24 px bolt mark left of the identity button at ≥ 1240 px only (assumed, not in the prototype). |
| Primary navigation items                                            | Header centre on desktop; bottom dock on mobile |
| Organization / workspace switcher                                   | Identity button (top left) → Identity menu, "Workspaces" section. On mobile: the "Where you're working" bottom sheet. |
| Global search / command palette trigger                             | Not in the prototype. Suggested: a 44 px icon button (`search`, `aria-label="Search"`, shortcut ⌘K / Ctrl+K) in the header's right group, before the You button. On mobile it goes in the top bar, left of the You button (assumed). Search inside each screen stays as designed. |
| Notifications                                                       | Not in the prototype as an in-app feed; problems show in the automations "need you" panel and email notifications are set in Settings. Suggested: a 44 px `bell` icon button in the header's right group, before the You button, with the same pink count badge (assumed). |
| Light/dark mode toggle                                              | You menu → "Theme" row with a Light mode / Dark mode segmented control. Also in Settings → Appearance. |
| User profile + sign-out                                             | You button (top right) → You menu: "Profile" … "Sign out" |
| Settings entry point                                                | You menu (Profile, Security, Email notifications) for personal settings; Identity menu ("Workspace settings", "Members", "Billing", "Connected accounts") for workspace settings. Both open the Settings dialog on the chosen section. |
| Account shortcuts (profile, security, billing, appearance, devices) | You menu holds Profile, Security, Email notifications and Theme (appearance). Billing is in the Identity menu and its plan card. Devices: Settings → Sessions, reached from the Settings nav. Suggested: add "Sessions" under "Security" in the You menu (assumed). |
| System banner (e.g. "verify your email")                            | **Notice stack**: fixed at the bottom centre (`left/right: 16px; bottom: 22px; z-index: 45`), up to 3 pills stacked with an 8 px gap. Each pill: max-width 640 px, min-height 56 px, radius 28 px, background `#1E1730`, white text, a 38 px rotated colour tile icon, title + sub, an optional action button and an optional dismiss. Enter animation `fw-notein` 320 ms `cubic-bezier(.2,.8,.2,1)`, staggered 70 ms. `role="status"`. Notices: lapsed plan, payment failed (grace), "Confirm `{email}`", workspace being set up. |
| Mobile navigation                                                   | Bottom dock (see Navigation) |
| Mobile menu trigger                                                 | The identity button (top left) opens the "Where you're working" bottom sheet; the You avatar (top right) opens the You menu. There is no hamburger. |

## Responsive

| Breakpoint | What changes |
| ---------- | ------------ |
| ≥ 1240 px | Everything is shown, including "· `{runs}` runs" in the live stats. |
| < 1240 px | "· runs" is hidden in the header stats. |
| < 1080 px | The identity name (`data-fw-topname`) is hidden. Nav left margin becomes 4 px and nav button padding 0 8 px. |
| < 940 px | The ` · workspace` part of the identity sub-line is hidden. Inactive nav items show the icon only, with the label hidden. The header "New automation" button shows its icon only, padding 0 12 px. |
| < 900 px | Live stats are hidden. The header switches from the 3-column grid to flex with a spacer. |
| ≤ 767 px | The **header nav and header "New" are hidden and the bottom dock appears.** The identity sub-line is hidden. The header gap becomes 8 px. Menus open as **bottom sheets** instead of popovers. |
| ≤ 560 px | Dock labels are hidden (icons only). Dock item padding becomes 8 px (8 × 12 px when an item has a count). |
| ≤ 374 px | Tightest phone layout. Content padding stays at 16 px (lower bound of the clamp). |

Keyboard: Tab order is identity button → nav items (left to right) → You button → main content. Menus open with Enter or Space, focus their first item (or the checked radio), keep Tab inside (focus trap), close on Esc and return focus to their trigger. Every focus-visible control gets `outline: 2px solid var(--ink); outline-offset: 2px`. Press `?` to open the shortcuts help.
