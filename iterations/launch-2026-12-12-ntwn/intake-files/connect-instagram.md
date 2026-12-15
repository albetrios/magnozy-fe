# Screen: Connect Instagram

- Route: ORG/connect (sheet over the current page; ORG = /organization/:organizationSlug). Meta's OAuth callback returns to ORG/connect?stage=back (assumed).
- Purpose: Connect one or more Instagram professional accounts to the workspace through Meta's login, then choose which shared accounts magnozy may answer for.
- Entry points: Identity menu "Connect an account" / "Connected accounts" › add; "Fix" on an account that needs reconnecting; Settings › Connected accounts; builder/list prompts when no account is connected; inline inside Onboarding step 1.
- Exit points: Done → stays on the underlying page. "Build its first automation" / "Start with {handle}" / "Open" → ORG/automations with that account selected. Close/Esc → underlying page.
- Access: Owner and Admin only (`isAdmin`). Editor/Viewer see a locked item in the identity menu; clicking shows toast "Only owners and admins can connect accounts in {workspace}. Ask one of them." Direct URL for Editor/Viewer → /organization/:organizationSlug/forbidden (assumed).
- Layout shell: App shell underneath; the flow is a bottom sheet plus a full-page redirect stage.
- Breakpoints: desktop ≥ 768px · tablet same as desktop · mobile ≤ 767px

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Backdrop | Dim layer | Fixed inset 0, z-index 70, rgba(20,12,40,.52), backdrop blur 4px, `fw-fade` 200ms; click closes when closable | Same | Not closable while redirecting or in "back" stage |
| Sheet (`role="dialog"`, aria-modal, aria-label "Connect Instagram") | Grab handle, close button, stage content (vertically centred) | Bottom sheet anchored to the bottom centre: width 100%, max-width 560px, min-height min(620px, 88dvh), max-height 88dvh, radius 28px 28px 0 0, padding 44px 28px (28px + safe area), shadow 0 −24px 70px rgba(20,12,40,.34), slides up 340ms cubic-bezier(.2,.8,.2,1); scrolls inside | Full-screen sheet: height 100dvh, no max-width, padding 44px 18px (20px + safe area) | Grab handle 42×4px, radius 3px, var(--faint) 50%, top 9px |
| Close button | Lucide `x` | Absolute top 18px right 18px, 40×40, border 1px var(--line), radius 12px, var(--muted); tooltip "Close" | 44×44 | Shown only when closable (intro, choose, done, error) |
| Full-page redirect stage | Instagram/Meta simulated page | Fixed inset 0, z-index 70, `role="dialog"`, bg radial var(--pri-soft) + var(--paper), content max-width 620px, card max-width 460px | Same, full width minus 40px | In production this is Meta's own page; magnozy only redirects |

## Data display

Primitive: list (account rows in the Choose stage; result rows in Done).

| Field | Value |
| ----- | ----- |
| Grid | 1 column, gap 8px |
| Anatomy | Row min-height 64px, padding 10px 14px, radius 18px: avatar 42px circle (account colour, initials 14px/700) with Instagram badge 19px bottom-right → handle 14.5px/700 + type pill (DM Mono 10.5px, radius 20px: Personal #E6E1EF, Creator var(--blush), Business #BFD9FF) → sub "{display name} · {followers} followers" 12.5px var(--muted) → reason 12.5px/600 → checkbox 22×22 radius 7px |
| Meta line | "{display} · {n} followers" (followers abbreviated "1,204" / "12.4k", en locale) |
| Truncation | Handle wraps with pill; sub wraps |
| Actions | Pickable rows toggle (`role="checkbox"`); locked rows show reason and optional fix link "Share again" |
| Mobile | Same rows full width |

Row states: ready = bg var(--card), border 1.5px solid var(--line), reason "Ready to add" (var(--live)); ticked = bg var(--pri-soft), border var(--pri), box filled var(--pri) with `check`; "Already in this workspace" = locked, dashed border, bg var(--line2), box filled var(--faint), reason green; "Connected in another workspace. Disconnect it there first." = locked, avatar greyscale .85 / opacity .7; "No longer shared" + link "Share again" (re-opens Meta).

## Forms

### Intro stage ("Add another Instagram account")

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Continue to Meta | CTA | "Continue to Meta" (Instagram glyph in white 24px tile) | — | "You'll go to Meta, tick the accounts you want, and come straight back." | — | n/a |
| 2 | Different login | link | "Use a different Facebook or Instagram login" | — | Toast "Meta will ask you to log in first, so you can use a different Facebook or Instagram login", then continues | — | — |

Intro anatomy: header tile 52×52 (white, 1.5px var(--hard) border, rotate −6deg) + kicker "Connect Instagram" + h2 "Add another Instagram account" + lead ("Connect the Instagram accounts you want magnozy to answer for. It takes about a minute." when none shared before; "Share more accounts from Meta, or pick one you shared before." otherwise) → box with plus tile + title ("Share accounts from Meta" / "Share more accounts from Meta") + line + (first time only) permissions list "Meta will ask you to let magnozy": "See the Instagram accounts in this portfolio" / "Read and reply to messages and story replies" / "Read and reply to comments on your posts" + CTA → footer link + count "{n} accounts connected · no limit on your plan" (DM Mono) → note "Nothing is posted or sent until you switch an automation on."

### Choose stage

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Select all / none | link | "Select all" / "Select none" (shown when > 1 pickable) | — | — | — | — |
| 2 | accounts[] | checkbox rows (group aria-label "Instagram accounts shared with magnozy") | handle | — | "Add up to 10 at a time. Add more anytime, no new Meta login." | ≥ 1 | Default: every pickable row ticked. > 10 ticked → note "You ticked {n}. The first 10 are added now. Add the other {n−10} right after, no new Meta login." Only first 10 are added; the rest listed as "Over 10 at a time. Add it next" |
| 3 | Add | CTA (sticky footer) | "Add {n} account(s)" (max 10) / "Add accounts" when 0 | — | Summary left: "{n} selected" / "None selected" / "Nothing to connect yet" | — | Disabled look at 0 (opacity .45, not-allowed, no shadow, aria-disabled) |
| 4 | Back | quiet link | "Back" (or "Cancel" for early-shared list) | — | — | — | Returns to intro |
| 5 | Share more on Meta | link | "Share more on Meta" | — | — | — | Re-opens Meta |

Choose header: kicker "Back from Instagram" (or "Instagram accounts") with Instagram glyph; h2 "Choose accounts" (or "Pick from accounts you already shared"); count line "Instagram shared **{n} accounts** with magnozy · **{k} ready to add**" ("none ready to add" in ink). Permissions summary (when shared > 0): "Connected to {business}", "What magnozy can do": ✓ "Read your profile and posts", ✓ "Reply to comments", ✓ "Send and read messages", optional "Follower and post numbers" (✓ when insights allowed, else empty dot).
Empty: nothing shared → "No Instagram accounts were shared" / "Meta sent you back without an Instagram account. It is usually one of these:" 1 **It's a Personal account.** Switch it to Professional in Instagram: Settings, Account type and tools. 2 **It's in a different business.** Pick that business portfolio on Meta's screen. 3 **It wasn't ticked on Meta's screen.** Tick it there next time. CTA "Try again". All shared already present → "Nothing new to add" / "Every account you shared is already in a workspace, or no longer shared. Share more on Meta to add another." CTA "Share more on Meta".

- Error display: dedicated error stage (below).
- Submit: CTA bg #FFE58A, 1.5px var(--hard) border, radius 14px, min-height 46px, 14.5px/700, shadow 2px 2px 0 var(--hard).
- Loading: "back" stage checklist.
- Success: Done stage.
- Dirty-state guard: none; closing during choose discards the selection.

### Interactive states

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| CTA (Continue to Meta / Add / Try again) | #FFE58A, hard border + shadow | filter brightness(1.04) | 2px var(--fw-link) outline, offset 3px | no transform | opacity .45, no shadow, not-allowed | 16px spinner + "Taking you to Instagram…" |
| Secondary (Done, Back to accounts, Connect another account) | var(--card), border 1px var(--line), radius 12px, min-h 44px, 14px/700 | bg var(--line2) | ring | — | n/a | n/a |
| Account row | see Data display | border var(--pri) (assumed) | ring | toggles | locked rows: dashed, default cursor | n/a |
| Close | 40×40 outline | bg ink 8% | ring | — | hidden when not closable | n/a |

## Popups

| Field | Value |
| ----- | ----- |
| Shape (desktop) | Bottom sheet, 560px max width, centred horizontally, rising from the bottom edge |
| Shape (mobile) | Full-screen sheet (100dvh) with grab handle |
| Trigger | See Entry points |
| Size | min(620px, 88dvh) to 88dvh tall desktop |
| Dismiss | Overlay click, Esc, close button — only in intro / choose / done / error and not while redirecting. Never in "back" stage. In onboarding, Esc does not close |
| Header | Close top-right; per-stage kicker + h2 inside content |
| Footer | Choose: sticky footer (summary left, CTA right; Back left / Share more right). Done: centred buttons Build/Start · Connect another · Done. Error: Try again · Back to accounts (left aligned) |
| Multi-step | yes (stages below) |
| Initial focus | Primary CTA of each stage (assumed); focus returns to the trigger on close |

## Multi-step flow

- Steps (ordered): intro → redirect (full page, Meta) → back ("Finishing up…", 2 checks × 600ms) → choose → back ("Connecting…", one row per account × 450ms) → done. Any → error.
- **Sequence varies by input?** Yes:
  - One eligible account shared → skips choose, goes straight to done "Connected {handle}".
  - Several shared → choose.
  - Reconnect of an existing business → done "Reconnected {business}" / "{n} accounts are working again."
  - Meta cancelled → error `cancel`; no professional account → `noacct`; messages permission off → `msgs`; required permission off → `perm`; login > 10 min → `expired`; the only account belongs to another workspace → `oneelse` (retry label "Try another account"); all already connected → `nonew`.
  - Opened in another browser → page "Instagram said yes. Choose accounts in magnozy." then choose.
- Progress indicator: back-stage checklist (states wait = dashed circle / active = spinner / done = green check). Meta page steps "Step N of 3" with dots (active 14×6, others 6×6).
- Navigation: Back / Cancel / Close as above; not skippable.
- Per-step validation: Add needs ≥ 1 ticked.
- Edit mode: "Fix"/reconnect enters with the reconnect scenario.

### Stage copy

| Stage | Kicker / Title / Body |
| ----- | --------------------- |
| back (grant) | "Back from Instagram" / "Finishing up…" / "Checking what Instagram shared"; checks "Permission received from Instagram", "Looking for the accounts you shared" |
| back (connect) | "Connecting…" / "Adding {handle}" or "Adding {n} accounts"; one check per handle with note "Adding" |
| done | Hero avatar 104px (conic ring, check badge 30px var(--switch-on)); title "Connected {handle}" / "{n} accounts added" / "{handle} is in." / "Reconnected {business}"; sub "It stays quiet until you switch an automation on, so nothing goes out yet." (plural: "They stay quiet…"); multi-account rows with "Connected" + "Open"; "Not added ({n})" list with reasons "Already in this workspace" / "Connected in another workspace" / "No longer shared on Meta" / "Over 10 at a time. Add it next"; buttons "Build its first automation" (1) / "Start with {first handle}" (many) · "Done" |
| error cancel | "Back from Instagram" / "You came back without connecting" / "You left Instagram before tapping Allow, so nothing was added. Try again?" Fix: Tap Try again · Log in on Instagram · Tap Allow on the last screen |
| error noacct | "No account found" / "No Instagram professional account in that portfolio" / "You came back from Instagram, but Nora Side Projects has no Instagram professional account, so there was nothing to connect." Fix: In Instagram, switch the account to a professional account (Creator or Business) · In Meta Business settings, add that account to the business portfolio · Come back here and tap Try again |
| error expired | "Timed out" / "That login ran out of time" / "Instagram only holds a login open for 10 minutes, so when you came back nothing was connected." Fix: Tap Try again · Finish the Instagram steps in one go |
| error perm | "Permission missing" / "magnozy needs these to work: Reply to comments" / "You came back from Meta with Reply to comments switched off, so nothing was connected." Fix: Tap Try again · On Meta's screen, leave every required permission switched on · Tap Allow |
| error oneelse | "Already connected" / "@nora.atelier is connected in another workspace. Disconnect it there first." / "Meta shared one account, and it already answers in Studio Collective. An account answers in one workspace at a time." Fix: Open Studio Collective and disconnect @nora.atelier there · Or tap Try another account and share a different one on Meta |
| error nonew | "Nothing new" / "Every account is already connected" / "You came back from Instagram, but all the accounts in this portfolio are already in magnozy." Fix: Add the account to your business portfolio in Meta Business settings · Come back here and tap Try again |
| error msgs | "Permission missing" / "magnozy can't reply without message access" / "You came back from Instagram with Allow access to messages switched off, so nothing was connected." Fix: Tap Try again · On Instagram's last screen, leave Allow access to messages switched on · Tap Allow |
| error footer | "How to fix it" heading; buttons "Try again" (or "Try another account") · "Back to accounts" ("Back" in onboarding); note "Nothing was changed on your Instagram accounts." |

Error tile: 52×52 radius 17px var(--blush) rotate −5deg (Lucide `triangle-alert`). Error container `role="alert"`.

## Preview / animated panels

| Field | Value |
| ----- | ----- |
| Surfaces | n/a — no preview panel; stages replace each other |
| Switching | n/a |
| Surface per input type | n/a |
| Frame sequence | n/a |
| Frame durations | Redirect spinner 1000ms (prototype), checks 600ms / 450ms per row |
| Progressive reveal | Checklist rows tick one by one |
| Static fallback | Reduced motion: sheet/page animations off; spinners static |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Header / CTA marks | Simple Icons `instagram` | 30 / 16 / 34px | no |
| Plus tile | Lucide `plus` | 18px | no |
| Permission checks | Lucide `check` | 13px | no |
| Close | Lucide `x` | 17px | yes ("Close") |
| Back-stage tile | Lucide `link` (assumed) in 42px #CDBDFF tile | 20px | no |
| Done badge | Lucide `check` | 16px | no |
| Error tile | Lucide `triangle-alert` | 24px | no |
| Connect another | Lucide `plus` | 16px | no |

Library: Lucide + Simple Icons · Weight: 2px stroke

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Backdrop | `fw-fade` | 200ms | ease |
| Sheet | translateY 100% → 0 | 340ms | cubic-bezier(.2,.8,.2,1) |
| Choose stage | `fw-rise` | 300ms | ease |
| Full page | `fw-fade` | 220ms | ease |
| Back spinner | rotate | 900ms infinite | linear |
| Done hero pulse | pulse ring (assumed 1.6s) | — | ease-out |

Reduced-motion: sheet, page and pulse animations disabled.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Intro | CTA spinner "Taking you to Instagram…" | n/a | n/a |
| Back | Checklist with spinners | n/a | → error stage |
| Choose | n/a | "No Instagram accounts were shared" / "Nothing new to add" | n/a |
| Done | n/a | n/a | n/a |
| Offline | Toast "You're offline. Check your connection and try again." (assumed — not in prototype) | n/a | n/a |

## Keyboard + focus

- Focus trapped in the sheet; Esc closes when closable.
- Tab order: Close → stage content → footer buttons.
- Space toggles account checkboxes; Enter activates buttons.

## Copy

All stage strings are in the tables above (verbatim). Others:

| Key | Exact string |
| --- | ------------ |
| title | Add another Instagram account |
| kicker | Connect Instagram |
| cta | Continue to Meta |
| note | Nothing is posted or sent until you switch an automation on. |
| help | Add up to 10 at a time. Add more anytime, no new Meta login. |
| headerTitle (app header while open) | Connect more accounts |
| noPermToast | Only owners and admins can connect accounts in {workspace}. Ask one of them. |

## Notes

- Prototype-only: the simulated Instagram page ("instagram.com" bar, "Simulated page" and "Prototype" pills, "Simulate: Allow" / "Simulate: Cancel", "Step through Instagram's screens", "Sample only: other ways back" chips, dashed "Prototype: this is where Instagram's login page opens.") — production redirects to Meta OAuth. Meta's real screens (login via Instagram/Facebook, business portfolio radio, permissions with "Allow access to messages" and "Insights (optional)" switches) are documented only for context.
- Max 10 accounts per add; plan has no account limit.
