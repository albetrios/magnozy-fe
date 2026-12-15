# Screen: Onboarding

- Route: /onboarding
- Purpose: First-run setup for a new account: connect Instagram, name the workspace, pick a goal, put a first automation live.
- Entry points: New user after /login (email code or Google); "Create workspace" / "Create another workspace" in the identity menu; "Create" on /workspaces.
- Exit points: "Go live" → ORG/automations with the new Live automation, confetti and coach marks. "Edit it first" → ORG/automations/:automationId/edit (Draft). "Skip for now" on step 4 → ORG/automations (no automation). "Back to sign in" (step 1 back) → /login.
- Access: Signed-in user without a workspace, or any member creating an additional workspace (becomes its Owner).
- Layout shell: Auth shell (brand panel ≥ 900px becomes a "setup companion"; form column holds one fixed-size card).
- Breakpoints: desktop ≥ 900px · tablet 768–899px (card only) · mobile ≤ 767px (card fills the viewport)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Brand panel (aria-label "Setup progress") | Headline, 4-step track, "What magnozy can do with access" card (step 1) or "Your setup so far" card (steps 2–4), trust line | Left, 46% (max 720px), bg #1E1730, radius 32px, padding 36px 40px; body margin-top 56px | Hidden < 900px | Headline "Let's get you live in 2 minutes" ("live" marked #FFE58A), clamp(28px, 2.6vw, 38px) |
| Top bar | Logo + step band "Step N of 4 · {label}" (below logo, shown < 900px), theme toggle | padding 20px 24px 0 | Logo + band visible | — |
| Onboarding card | Progress bar, header row (Back, kicker, Skip), scrolling body, sticky action bar | Centred, max-width 460px, height min(640px, 100dvh − 150px), min-height 520px, bg var(--card), border 1px var(--line), radius 28px, shadow 0 24px 60px var(--shadow), overflow hidden | Height 100dvh − 120px, radius 24px; action bar sticky at the bottom with top border var(--line2) and safe-area padding | Same size on every step |
| Progress bar (`role="progressbar"`, aria-label "Setup progress", 0–4) | 4px track var(--line2); fill var(--grad) width (track+1)×25%, radius 0 4px 4px 0 | width transition 350ms | Same | Account creation counts as step 1 done, so first screen shows 50% |
| Card header | Back icon button (40×40, radius 12px, bg var(--line2), Lucide `arrow-left` 18px, aria-label "Back") – only from step 2 or mid-connect; kicker DM Mono 10.5px caps; "Skip for now" text button (steps 1 and 3 only) | min-height 56px, padding 8px 16px | Same | — |
| Card body | Step content | padding 12px 24px 24px, scrolls (overscroll contained) | Same | — |

### Brand panel track

Steps: "Create account" (`user`), "Connect Instagram" (`instagram`), "Choose your goal" (`target`), "First automation live" (`zap`). State per step: done (Lucide `check`, sub "Done"), current (sub "Now", or "Now · workspace first" on the workspace step, `aria-current="step"`), next (no sub). Current index: card step 1 → 2nd item; steps 2–3 → 3rd item; step 4 → 4th item.
Access card (step 1): "What magnozy can do with access" — ✓ "Read comments and DMs to reply", ✓ "Send the replies you set up", ✗ "Never posts on your feed", ✗ "Never sees your password" (screen-reader prefixes "Can: " / "Can't: "). Footer "Needs a Professional (Business or Creator) Instagram account." + link "How to switch" (aria-expanded) revealing ordered list: "In the Instagram app, open your profile and tap the menu." / "Tap Account type and tools, then Switch to professional account." / "Pick Creator or Business, then come back and connect."
Setup card (steps 2–4): "Your setup so far" — avatar 44px (connected account bg + initials, or gradient #CDBDFF→#FFC2D4 with first initial) + handle ("Instagram not connected" if skipped) + sub ("Connected" / "{n} accounts connected" / "Connect it any time from the top bar"); line "Workspace: {name}" (Lucide `building`; "not named yet" before step 2) on steps 1–3; goal chip (h28, radius 14px, goal colour) after a goal is picked; on step 4 a mini automation preview (trigger chip, "them" bubble #CDBDFF, reply bubble).

## Data display

Primitive: cards (goal options) — see step 3.

| Field | Value |
| ----- | ----- |
| Grid | Goal options: 2 columns desktop (assumed from default grid), 1 column ≤ 767px |
| Anatomy | Tile 30×30 radius 10px (goal colour) with Lucide icon 15px + label 14px/700; min-height 56px, padding 8px 12px, gap 10px |
| Meta line | n/a — options have no meta |
| Truncation | Label wraps, line-height 1.25 |
| Actions | Click selects (radio) |
| Mobile | Single column |

## Forms

### Step 1 — Connect Instagram (kicker "Step 2 of 4")

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Continue to Instagram | primary CTA | "Continue to Instagram" (Instagram glyph in 24px white tile) | — | — | no (skippable) | n/a |
| 2 | Why do I need this? | link (aria-expanded) | "Why do I need this?" | — | Reveals paragraph | — | — |
| 3 | Use a different account | link | "Use a different account" | — | Toast "On Instagram's login page, tap “Switch accounts” to pick another one" then starts connect | — | — |

Content: Instagram tile 58×58 (white, 1.5px var(--hard) border, rotate −6deg) → h1 "Connect your Instagram, {firstName}" (Bricolage 800, clamp(26px, 4vw, 32px)) → body → 3 promises (tile 30×30): `lock` #CDBDFF "We never post or DM without an automation you switched on"; `eye` #B4EBCB "You choose which accounts magnozy can see"; `clock` #FFE58A "About a minute on Instagram, then straight back here" → permissions box "Instagram will ask you to let magnozy": "See the Instagram accounts in this portfolio", "Read and reply to messages and story replies", "Read and reply to comments on your posts" → CTA (min-height 52px, bg #FFE58A, 1.5px var(--hard) border, radius 14px, shadow 2px 2px 0 var(--hard)). While redirecting: spinner + "Taking you to Instagram…" (aria-disabled true).
Connecting runs the Connect Instagram flow inline in this card (see connect-instagram.md; inline variant: "Back" instead of "Back to accounts", "Continue" instead of build button, auto-continue after 1500ms when exactly the early-shared account was added, cancelled by hovering/focusing the result).
"Skip for now" → step 2 with workspace "{firstName}'s workspace".

### Step 2 — Your workspace (kicker "Step 3 of 4 · Your workspace")

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Rename (pencil) | icon button "✎" | aria-label "Rename the workspace", title "Rename" | — | — | — | — |
| 2 | workspace name | text, maxlength 40, aria-label "Workspace name" | inline | — | — | yes | Default "{handle}'s workspace" if connected else "{firstName}'s workspace". On save (button or Enter): trimmed; empty keeps the previous name (no error). Esc cancels edit. 40 chars hard cap |
| 3 | Save | button next to input | "Save" (assumed label; min-height 52px, padding 0 20px, radius 12px, var(--pri)) | — | — | — | — |
| 4 | Continue | primary | "Continue" | — | — | — | — |

Content: hero avatar (90px ring with conic gradient #CDBDFF→#FFC2D4→#FFE58A→#B4EBCB, inner initials; badge 30px var(--switch-on) with `check`, or var(--pri-deep) with `user` if skipped) → tag "Connected" / "Ready" → h1 "Your workspace: {name}" (name in a highlight mark, pencil button) → sub: connected "Named after {handle}. Your automations, inbox and audience live here. Rename it any time." / skipped "You can connect Instagram from the top bar whenever you're ready. Rename it any time."

### Step 3 — Goal (kicker "Step 3 of 4 · Your goal")

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | goal | radiogroup (aria-label "Your first goal") of 4 | "Reply to comments" (`megaphone`, #CDBDFF) · "Grow my email list" (`mail`, #FFE58A) · "Sell products" (`tag`, #B4EBCB) · "Answer questions" (`heart`, #FFC2D4) | — | "Pick one and we'll set up your first automation for it. You can add more later." | yes to Continue (or Skip) | Default none. Continue while empty → toast "Pick a goal, or use Skip"; button looks disabled (bg var(--line2), text var(--faint), cursor not-allowed, aria-disabled) |

Option style: selected = `fwSelCard(on)` (border 1.5px var(--pri), bg var(--pri-soft)); hover border var(--ink); transition border/background 150ms. "Skip for now" → step 4 with the default goal (comments).

### Step 4 — First automation (kicker "Step 4 of 4")

Content: h1 "Your first automation is ready" → sub "Set up for “{goal label lowercased}”. Go live in one tap, or change it first." (no goal: "A good first one. Go live in one tap, or change it first.") → template card: sticker 40×40 radius 13px (goal colour, rotate −5deg) + name + chain chips joined by "→"; chat preview ("them" bubble + reply); footer "On {handle} · word: {keywords}" or "On {handle} · everyone who writes first".

| Goal | Automation name | Trigger | Keywords | Them | Reply | Link button | Chain |
| ---- | --------------- | ------- | -------- | ---- | ----- | ----------- | ----- |
| Reply to comments | Send a link when they comment | comments | link | "link please" | "Here's the link you asked for! Tap below." | "Open the link" | Comment → Hello + button → Your link |
| Grow my email list | Collect emails from comments | comments (+ email collection) | guide | "guide" | "Want the free guide? Share your email and it's yours." | — | Comment → Ask for email → Your freebie |
| Sell products | Send prices when they ask | dms | price, shop | "price?" | "Here are today's prices. Tap to shop." | "Shop now" | Message with a word → Your reply |
| Answer questions | Welcome new DMs | dms (welcome, any message) | — | "hi! quick question" | "Hi! Thanks for writing. How can I help?" | — | First message → Your welcome |

Actions: "Go live" (Lucide `zap`, CTA #FFE58A style) · "Edit it first" · "Skip for now" (secondary row).

- Error display: toast for the goal rule; connect errors shown in the connect stages.
- Submit: per step as above; sticky action bar on mobile.
- Loading: connect CTA spinner "Taking you to Instagram…"; other steps instant.
- Success: "Go live" → ORG/automations, automation inserted at top as Live, toast "“{name}” is live 🎉", confetti, Getting-started card shown, coach marks start after 1400ms. "Edit it first" → Draft created, builder opens. "Skip for now" (step 4) → toast "Welcome to {workspace}, {firstName}", coach marks after 700ms.
- Dirty-state guard: none; Back keeps entered values.

### Interactive states

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| CTA (Continue to Instagram, Go live) | #FFE58A, 1.5px var(--hard) border, shadow 2px 2px 0 var(--hard) | no transform | 2px var(--fw-link) outline, offset 3px | no transform | aria-disabled while redirecting | spinner 16px + label |
| Continue (primary) | var(--pri), min-h 52px, radius 16px | brightness 1.15 | 2px var(--pri-deep) ring | — | goal step: var(--line2)/var(--faint), not-allowed | n/a |
| Back icon | bg var(--line2) | bg ink 8% | ring | — | hidden on step 1 | n/a |
| Skip | transparent, var(--muted) 13.5px/600 | — | ring | — | hidden on steps 2 and 4 | n/a |
| Goal option | var(--card), 1.5px var(--line) | border var(--ink) | ring | selected = var(--pri) border, var(--pri-soft) bg | n/a | n/a |

## Popups

| Field | Value |
| ----- | ----- |
| Shape (desktop) | Coach marks after landing: popover anchored to the target with arrow (width min(300px, viewport − 24px)), fixed position, z-index 97, plus a highlight ring (z 96) |
| Shape (mobile) | Same popover, anchors to the bottom-dock targets |
| Trigger | Finishing onboarding (any exit to the list) |
| Size | Padding 16px, radius 20px, bg #1E1730, text #fff, border 1px rgba(255,255,255,.16), shadow 0 24px 60px rgba(20,12,40,.4). Ring: target rect + 4px, radius 18px, 2px var(--pri-deep), outer 4px lilac 45% |
| Dismiss | "Skip tour" or finishing the last tip; Esc (assumed) |
| Header | Kicker "Tip N of 4" (DM Mono #CDBDFF), title Bricolage 800 17px, text 13.5px rgba(255,255,255,.78) |
| Footer | Left "Skip tour" (text), right "Next" / last "Got it" (var(--pri), radius 10px, shadow 2px 2px 0 #000) |
| Multi-step | yes, 4 tips: 1 "Where you're working" — "Your Instagram account, top left. Open it to switch accounts, or workspaces when you have more than one." (identity button) · 2 "Start another automation" — "Pick where it starts, then what it sends. Ready-made ones come first." (New automation button / dock +) · 3 "The Inbox" — "When someone needs a person, the chat lands here for you to answer." · 4 "You" — "Your profile, theme, help and sign out." Missing targets are skipped. Placed below the target if 180px fits, else above |
| Initial focus | "Next" button |

## Multi-step flow

- Steps (ordered): 1 Connect Instagram → 2 Workspace → 3 Goal → 4 First automation.
- **Sequence varies by input?** Yes: Connect success → step 2 with workspace named after the handle; Connect skipped → step 2 named "{firstName}'s workspace" and step 4 runs on the current account; connect error → error stage inside step 1 (Try again / Back). Goal chosen → template for that goal; Goal skipped → step 4 with "Reply to comments" template and generic subtitle. Step 4: Go live → list (Live); Edit it first → builder (Draft); Skip → list (no automation).
- Progress indicator: 4px bar (50 / 75 / 75 / 100%) + kicker "Step N of 4" + brand-panel track (desktop) / step band under logo (mobile).
- Navigation: Back icon (step 2+) goes one step back; step 1 back (during connect) closes connect, else signs out. Skippable: steps 1 and 3 ("Skip for now"); step 4 has its own Skip.
- Per-step validation: only step 3 blocks Continue.
- Edit mode: n/a — onboarding runs once per workspace creation.

## Preview / animated panels

| Field | Value |
| ----- | ----- |
| Surfaces | Brand panel: access card (step 1) / setup summary (steps 2–4) |
| Switching | Automatic by step |
| Surface per input type | Connected → account avatar/handle; skipped → initial + "Instagram not connected"; goal → goal chip; step 4 → mini automation preview for the goal |
| Frame sequence | Rows appear with `fw-pop` (scale .94→1, 300ms) as data arrives |
| Frame durations | 300ms per reveal |
| Progressive reveal | Avatar row on step 2, goal chip after step 3, automation preview on step 4 |
| Static fallback | Reduced motion: no pop animations |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Back | Lucide `arrow-left` | 18px | yes (aria-label "Back") |
| Instagram marks | Simple Icons `instagram` | 30 / 16px | no |
| Promises | Lucide `lock`, `eye`, `clock` | 15px | no |
| Permission checks | Lucide `check` | 12px | no |
| Track | Lucide `user`, Simple Icons `instagram`, Lucide `target`, `zap`, done `check` | 15px | no |
| Access list | Lucide `check` / `x` | 13px | yes via sr prefix |
| Workspace line | Lucide `building` | 15px | no |
| Goals | Lucide `megaphone`, `mail`, `tag`, `heart` | 15px | no |
| Goal step header | Lucide `target` | 24px | no |
| Go live | Lucide `zap` | 17px | no |
| Rename | text "✎" (use Lucide `pencil` 16px) | 16px | yes (aria-label) |

Library: Lucide + Simple Icons · Weight: 2px stroke

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Card mount | `fw-rise` | 350ms | ease |
| Step change | `fw-rise` | 300ms | ease |
| Progress fill | width | 350ms | ease |
| Why paragraph | `fw-fade` | 200ms | ease |
| Confetti on Go live | 36 pieces (6–14px, colours #CDBDFF #FFE58A #B4EBCB #FFC2D4 #BFD9FF, 1.5px #1E1730 border) burst from the button | 1300–1800ms | cubic-bezier(.2,.7,.3,1) |
| Auto-continue bar (inline connect) | width | 1500ms | linear (assumed) |

Reduced-motion: card/step animations off; confetti replaced by a single 48px "🎉" for 1400ms.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Step 1 connect | "Taking you to Instagram…" then connect stages | n/a | Connect error stage (see connect-instagram.md) |
| Step 2 | n/a | Empty name on save keeps previous name | n/a |
| Step 3 | n/a | No goal → toast "Pick a goal, or use Skip" | n/a |
| Step 4 | n/a | n/a | Create fails → toast "Couldn't create the automation. Try again." (assumed — not in prototype) |

## Keyboard + focus

- Initial focus: "Continue to Instagram" (assumed). Rename: input focused and text selected.
- Tab order inside the card: Back → Skip → body controls → action bar.
- Enter saves the workspace name; Esc cancels rename. Goal radios: arrow keys move selection (assumed).

## Copy

| Key | Exact string |
| --- | ------------ |
| kicker1 | Step 2 of 4 |
| kicker2 | Step 3 of 4 · Your workspace |
| kicker3 | Step 3 of 4 · Your goal |
| kicker4 | Step 4 of 4 |
| band | Step {n} of 4 · {label} |
| skip | Skip for now |
| h1Connect | Connect your Instagram, {firstName} |
| bodyConnect | magnozy answers comments, story replies and DMs for a professional Instagram account. You'll go to Instagram to log in, then come straight back here to choose which accounts to connect. |
| permsHead | Instagram will ask you to let magnozy |
| cta | Continue to Instagram |
| ctaBusy | Taking you to Instagram… |
| why | Why do I need this? |
| whyBody | magnozy replies from your Instagram account, so Instagram asks for your OK first. On Instagram you pick the account and what magnozy may do, then come straight back here. Disconnect any time in Settings. |
| other | Use a different account |
| h1Ws | Your workspace: {name} |
| continue | Continue |
| h1Goal | What should magnozy do first? |
| goalSub | Pick one and we'll set up your first automation for it. You can add more later. |
| goalToast | Pick a goal, or use Skip |
| h1First | Your first automation is ready |
| goLive | Go live |
| editFirst | Edit it first |
| liveToast | “{name}” is live 🎉 |
| welcomeToast | Welcome to {workspace}, {firstName} |
| panelHead | Let's get you live in 2 minutes |
| trust | Official Meta API · magnozy never sees your Instagram password · Disconnect anytime |

## Notes

- After landing, a "Getting started" checklist card shows on the Automations list (see automations.md).
- First-live confetti is shown once per browser (localStorage flag) except at the end of onboarding where it always fires.
