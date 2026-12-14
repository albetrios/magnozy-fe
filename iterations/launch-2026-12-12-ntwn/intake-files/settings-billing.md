# Screen: Settings · Billing & plan

- Route: /organization/:organizationSlug/settings/billing
- Purpose: Show DMs sent this month, change plan (Free / Creator / Studio, monthly or yearly), manage payment cards, list invoices and cancel at period end.
- Entry points: Settings side menu "Billing & plan" (group "Workspace", icon credit-card, value = current plan name e.g. "Free"); any "Upgrade"/"Manage"/"Update card" action (plan pill in account menu, grace/readonly notices, Audit log "Compare plans") via openBillingPanel (opens settings directly on this page, mobile in page view).
- Exit points: other settings items; close; confirm dialogs; mobile back → settings list.
- Access: Owner and Admin only (canBill). Editor/Viewer: the side-menu item is not rendered; any billing entry point instead shows toast "Only owners and admins can see billing for {Workspace}." and closes menus; direct URL → assumed redirect to /settings/profile with the same toast. Owner vs Admin: identical on this page.
- Layout shell: settings dialog over the current app page (desktop centered dialog with side menu; phone full-screen pushed page)
- Breakpoints: desktop ≥900px · tablet 768–899px (list OR page) · mobile ≤767px (full screen; sticky upgrade bar)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Settings frame + header | eyebrow "Workspace settings · {Workspace}", H1 "Billing & plan", desc | as settings-members.md | sticky 56px bar, H1 32px | desc "Your plan, payment methods and invoices." |
| DMs sent hero | caption "DMs sent this month" (DM Mono 10.5px uppercase, `#CDBDFF`), number, explainer | margin-top 14px (22 − 8); padding 24px 28px; radius 26px; bg `#1E1730`, white; lilac/pink radial glows; number Bricolage 800 clamp(34px,4.6vw,52px) tabular-nums; explainer flex 1 1 340px, 14px lh 1.55 rgba(255,255,255,.78) | padding 12px 16px, radius 20px; number 20px; explainer wraps below | number format en-US thousands ("820") |
| Change plan | H2 26px "Change plan" + sub; 3 plan rows; price note | margin-top 44px; rows gap 12px | margin-top 22px; plan row padding 12px 16px radius 20px; sticker 42px | — |
| Payment methods | H2 + sub, "Add payment method" button right, card rows or empty box | margin-top 44px; rows gap 8px | button full row under heading | — |
| Invoices | H2 + sub, invoice rows in one card or empty box | card radius 22px, rows padding 16px 24px | rows padding 8px 12px, wrap | — |
| Cancellation | (paid plans only) H2 "Cancellation", line + button | row card padding 16px 24px radius 20px | button full width | hidden on Free |
| Upgrade bar | next plan name + "{price} a month" + "Upgrade" button | hidden | sticky bottom 0, z-index 4, `var(--card)`, top border, shadow `0 -10px 24px var(--shadow)`, padding 12px 16px 12px+safe-area; button 48px radius 14px, 1.5px `var(--hard)` border + 3px 3px 0 hard shadow (press: translate 3px, shadow 0) | hidden on Studio (no next plan) |

## Data display

Primitive: cards (plan rows) + list (cards, invoices)

Plans (FW_PLANS; order Free → Creator → Studio):

| Plan | Tagline | Monthly USD / INR | Yearly (per month) USD / INR | Sticker bg / icon | Feature tags |
| ---- | ------- | ----------------- | ---------------------------- | ----------------- | ------------ |
| Free | Everything you need to start. | $0 / ₹0 | — (single option "free forever") | `#CDBDFF` / hand (hello) | zap "Unlimited DMs and automations" · users "Team members and roles" · hand "Opening message" |
| Creator | Collect contact details and sound like you. | $29 / ₹2,499 | $23 / ₹1,999 | `#FFE58A` / zap | check "Everything in Free" · mail "Collect emails and phones" · hand "Reply like a person" |
| Studio | For teams that want fast help and a record of every change. | $79 / ₹6,499 | $63 / ₹5,199 | `#B4EBCB` / crown | check "Everything in Creator" · heart "Priority support" · eye "Audit log" |

| Field      | Value |
| ---------- | ----- |
| Grid       | 1 column of plan rows; row = flex wrap gap 16px 22px, padding 20px 22px, radius 24px, `var(--card)`, 1.5px border (`var(--ink)` on current plan, else `var(--line)`) |
| Anatomy    | sticker 56×56 radius 18px rotate −5°/+4°, icon 24px · name Bricolage 800 24px + "Current plan" pill (11.5px 700, `var(--live-soft)` / `var(--live)`, lh 18px, radius 20px) · tagline 14px muted · feature tags (12.5px 600 muted on `var(--line2)`, padding 4px 12px, radius 20px, icon 13px) · price options group (aria "{Plan} prices") |
| Meta line  | option sub-line: current → "Current plan"; higher plan → "Upgrade · a month" / "Upgrade · a month, yearly · save 20%"; lower plan → "Choose plan · a month"; Free → "free forever" variants; paid plan set to cancel → its option reads "ends {date} · tap to keep" and Free reads "starts {date}" |
| Truncation | sub-line nowrap; tagline wraps |
| Actions    | price option button (min 164×66, padding 8px 16px, radius 16px, 1px border; selected = `var(--ink)` border + `var(--pri-soft)` bg + check 17px, cursor default; hover unselected border `var(--ink)`; transition border/background .15s). Price Bricolage 800 23px tabular-nums; sub 12px 600 opacity .82 |
| Mobile     | options flex 1 1 130px (two side by side), min-height 52px, price 19px |

Payment card row: padding 16px 24px, `var(--card)`, 1px `var(--line)`, radius 20px · tile 46×46 radius 15px (sky `#BFD9FF` / pink `#FFC2D4` alternating, rotate −5°/+4°) credit-card 20px · "{Brand} ending {last4}" 700 15px + "Default" pill (11px 700, `var(--pri-soft)`/`var(--pri-deep)`) · "Expires {MM/YY}" DM Mono 12px muted · "Make default" (non-default only) · "Remove" (danger outline). aria-label remove "Remove {Brand} ending {last4}".
Invoice row: padding 16px 24px, top border between · desc 700 15px "{Plan} plan, {monthly|yearly}" · date DM Mono 12px "20 Nov 2026" (D Mon YYYY) · status pill "Paid" (check 12px, `var(--live-soft)`/`var(--live)`, 12px 700) · total Bricolage 800 19px right-aligned min-width 84px "{money}.00" · "View" button · download icon button 40×40 (tooltip "Download PDF", aria "Download PDF for {desc}"). Order: newest first. Pagination: none (assumed load-more after 12).

| Field (table template) | Value |
| ---------------------- | ----- |
| Columns (ordered) | n/a — rows, not a table (see anatomy) |
| Column widths | desc flex 1 1 220px; total min 84px |
| Sortable | no — invoices newest first |
| Row height | ≈74px |
| Row click | none; "View" / download only |
| Row actions | View, Download PDF (prototype toast "Invoices open in your billing provider. Not part of this prototype.") |
| Selection | none |
| Mobile behaviour | rows wrap; compact padding 8px 12px |
| Pagination | none |

Money format: workspace currency set at signup — INR when the workspace country is India (sample "Nora's Studio"), else USD. USD "$" + en-US grouping ("$1,234"); INR "₹" + en-IN grouping ("₹2,499", "₹1,23,456"); whole units on plan prices, invoices append ".00". Dates: "20 Dec" (monthly renewal, D Mon) / "20 Nov 2027" (yearly, D Mon YYYY), workspace timezone (assumed Asia/Kolkata).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Plan + cycle | option buttons (aria-pressed) per plan | aria "{Plan}, {price} {sub}[, current plan]" | — | "Choose a price to see what you'll pay today, then confirm. Switch between monthly and yearly the same way." | — | clicking current option = no-op (or "keep" when cancelling); otherwise opens confirm |
| 2 | Payment method | n/a in prototype — "Add payment method" adds a sample card | — | — | — | needed for paid plans | Real build: provider-hosted card form (assumed — not in prototype). Max 2 sample cards: toast "This prototype only has two sample cards". |

- Error display: toasts / dialogs (no inline field errors in prototype). Assumed: payment failure shows inside the confirm dialog above the buttons in `var(--danger)`.
- Submit: confirm dialog primary button.
- Loading: primary button label "Switching…" / "Cancelling…" for 900ms; dialog cannot be dismissed while busy (overlay, Esc and secondary ignored).
- Success: toasts "You're on {Plan}, billed monthly." / "You're on {Plan}, billed yearly."; "Cancelled. You keep {Plan} until {date}."; "Kept. Your {Plan} plan continues."; card: "{Brand} ending {last4} added", "Default card updated", "Card removed", "Card removed. {Brand} ending {last4} is now your default.". Paid switch adds an invoice row, adds sample Visa 4242 as default if no card, and clears grace/readonly notices.
- Dirty-state guard: n/a — every change is confirmed in a dialog.

Plan-pick mapping (input → result):
- Free while on Free, or Free while already cancelling → nothing.
- Free while on a paid plan → cancel dialog.
- Same plan + same cycle while cancelling → keep (toast "Kept. Your {Plan} plan continues."); otherwise nothing.
- Same plan, other cycle → dialog "Switch to {monthly|yearly} billing?" primary "Switch billing".
- Higher plan → "Upgrade to {Plan}?" primary "Upgrade". Lower paid plan → "Switch to {Plan}?" primary "Choose plan".
Proration: New price = monthly price, or yearly price × 12; Credit for unused time = half of the current paid period total (0 on Free; row hidden when 0); Due today = max(0, new − credit). Renews on: monthly "20 Dec", yearly "20 Nov 2027".

Buttons (all): focus 2px `var(--pri-deep)` outline offset 2px; hover outline buttons `var(--line2)`, danger outline `var(--danger-tint)`; primary hover brightness 1.08; disabled n/a; loading as above. "Add payment method": 44px, 1.5px `var(--line)`, 700 14px, plus 16px. "Cancel at period end": 44px, 1px `var(--danger-line)`, `var(--danger)` text; when cancelling it becomes "Keep subscription" filled `var(--pri)`.

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | Centered alertdialog (billing confirm): overlay z-index 60, `rgba(20,12,40,.52)` blur 4px; card max-width 460px, radius 28px, padding 28px. Card-removal dialogs use the settings confirm (z-index 80, max-width 450px). |
| Shape (mobile)  | Bottom sheet ≤767px: radius 28px 28px 0 0, padding 24px 18px 18px+safe-area, slide-up 280ms |
| Trigger         | plan option, "Cancel at period end", Upgrade bar, card "Remove" |
| Size            | 460px / 450px max width; height auto |
| Dismiss         | overlay, Esc, secondary — blocked while busy |
| Header          | sticker 58×58 radius 18px rotate −6° (plan colour, or `#FFC2D4` + alert for cancel), icon 26px; title Bricolage 800 28px |
| Footer          | [secondary outline "Not now" / "Keep subscription"] [primary]: plan → `#0E7A4B` bg white text; cancel → `var(--danger)`; each 44px, flex 1 1 150px, gap 10px |
| Multi-step      | no |
| Initial focus   | primary button (assumed — not in prototype); focus trapped |

Summary box under body: 1px `var(--line)`, radius 16px, rows padding 12px, 14px, key muted / value 700 right. Plan: "New price" "{money} a month|a year" · "Credit for unused time" "−{money}" · "Due today" · "Charged to" "{Brand} ending {last4}" (no card: "Sample Visa ending 4242") · "Renews on". Cancel: "Keeps working until" "{date}" · "After that" "Free plan. Automations keep running.".
Card dialogs: last card on a paid plan → title "Keep one card on file", icon credit-card, butter sticker, primary "Add a card" (adds card). Otherwise "Remove {Brand} ending {last4}?" body "It won't be charged again. You can add it back any time." (+ " Your other card becomes the default." when removing the default with another left), "Keep card" / "Remove card" (danger).

## Multi-step flow

- Steps (ordered): pick option → confirm dialog → busy 900ms → done
- **Sequence varies by input?** yes — see Plan-pick mapping (Free/cancel → cancel dialog; same plan other cycle → switch-billing dialog; higher → upgrade; lower → choose plan; current → no dialog / keep)
- Progress indicator: none
- Navigation: "Not now" / "Keep subscription" backs out
- Per-step validation: payment card required for paid plans (prototype auto-adds sample Visa 4242)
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
| Side-menu item | credit-card | 17px | no |
| Free sticker | hand | 24px | no |
| Creator sticker | zap | 24px | no |
| Studio sticker / upgrade bar | crown | 24px / 16px | no |
| Feature tags | zap, users, hand, check, mail, heart, eye | 13px | no |
| Selected price | check | 17px | no (aria-pressed) |
| Card tile | credit-card | 20px | no |
| Add payment method | plus | 16px | no |
| Paid pill | check | 12px | no |
| Download PDF | download | 16px | yes — aria "Download PDF for {desc}" |
| Cancel dialog | triangle-alert | 26px | no |

Library: Lucide · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Price option | border-color, background | 150ms | ease |
| Confirm overlay / card | fade / scale .94→1 | 200ms / 220ms | ease |
| Confirm sheet (mobile) | translateY 100%→0 | 280ms | cubic-bezier(.2,.8,.2,1) |
| Busy state | server wait (prototype timer) | 900ms | — |
| Upgrade bar button press | translate(3px,3px), shadow → 0 | instant | — |

Reduced-motion: dialogs appear without scale/slide (assumed).

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| DMs hero | assumed number skeleton | "0" | assumed "—" |
| Plans | n/a — static | n/a | confirm failure assumed: keep dialog open, danger line "Payment didn't go through. Try another card." |
| Payment methods | assumed skeleton | dashed box (1.5px, radius 20px, padding 20px): lilac tile 50×50 credit-card + "No payment methods on file yet" / "You only need one for a paid plan." | n/a |
| Invoices | assumed skeleton | dashed box "No invoices yet. The Free plan never charges you." | n/a |
| Cancellation | n/a | hidden on Free | n/a |
| Payment failed (grace notice) | — | — | bottom notice "Your last payment didn't go through" / "Automations keep running until 27 Nov. Update your card to stay live." action "Update card" |
| Lapsed (readonly notice) | — | — | "Your {Plan} plan has lapsed" / "Automations are paused. Update your card, or move to Free, to switch them back on." action "Update card"; account-menu plan line "Automations are paused until you update your card." |
| Permission denied | — | — | Editor/Viewer toast "Only owners and admins can see billing for {Workspace}." |

## Copy

| Key | Exact string |
| --- | ------------ |
| nav.label | Billing & plan |
| title | Billing & plan |
| desc | Your plan, payment methods and invoices. |
| hero.caption | DMs sent this month |
| hero.sub | Sent by your automations since 1 Nov. Shown for your information: no plan has a monthly cap. |
| plans.title | Change plan |
| plans.sub | Choose a price to see what you'll pay today, then confirm. Switch between monthly and yearly the same way. |
| plan.current | Current plan |
| opt.free | free forever |
| opt.month | a month |
| opt.year | a month, yearly · save 20% |
| opt.upgrade | Upgrade · {sub} |
| opt.choose | Choose plan · {sub} |
| opt.ending | ends {date} · tap to keep |
| opt.starting | starts {date} |
| price.note.usd | Prices in US dollars (USD), set by the workspace's country at signup. |
| price.note.inr | Prices in Indian rupees (INR), set by the workspace's country at signup. |
| hero.free | Free forever. Upgrade when your inbox outgrows it. |
| hero.paid | Billed {monthly|yearly}. Renews on {date}. |
| hero.ending | Your {Plan} plan ends on {date}, then you move to Free. |
| pm.title | Payment methods |
| pm.sub | Cards used for renewals. |
| pm.add | Add payment method |
| pm.card | {Brand} ending {last4} |
| pm.exp | Expires {MM/YY} |
| pm.default | Default |
| pm.makeDefault | Make default |
| pm.remove | Remove |
| pm.empty.title | No payment methods on file yet |
| pm.empty.sub | You only need one for a paid plan. |
| inv.title | Invoices |
| inv.sub | Date, amount and status for every charge. |
| inv.desc | {Plan} plan, {monthly|yearly} |
| inv.paid | Paid |
| inv.view | View |
| inv.pdf.tip | Download PDF |
| inv.empty | No invoices yet. The Free plan never charges you. |
| cancel.title | Cancellation |
| cancel.line | Cancel any time. You keep {Plan} until {date}. |
| cancel.line.done | Cancelled. You keep {Plan} until {date}, then move to Free. |
| cancel.btn | Cancel at period end |
| cancel.keep | Keep subscription |
| up.name | {Plan} plan |
| up.price | {money} a month |
| up.btn | Upgrade |
| dlg.up.title | Upgrade to {Plan}? |
| dlg.switch.title | Switch to {Plan}? |
| dlg.cycle.title | Switch to {monthly|yearly} billing? |
| dlg.plan.body | You'll pay {money} today, then {money} per {month|year}. You can switch plans again any time. |
| dlg.plan.lines | New price · Credit for unused time · Due today · Charged to · Renews on |
| dlg.plan.secondary | Not now |
| dlg.plan.primary | Upgrade / Choose plan / Switch billing |
| dlg.busy | Switching… / Cancelling… |
| dlg.cancel.title | Cancel subscription? |
| dlg.cancel.body | Your workspace keeps {Plan} until {date}. After that it moves to Free: automations keep running, and paid features switch off. |
| dlg.cancel.lines | Keeps working until · After that: Free plan. Automations keep running. |
| dlg.cancel.primary | Confirm cancellation |
| dlg.cancel.secondary | Keep subscription |
| dlg.keepcard.title | Keep one card on file |
| dlg.keepcard.body | Your {Plan} plan renews on {date} and needs a card to charge. Add another card first, or cancel the plan, then you can remove this one. |
| dlg.keepcard.primary | Add a card |
| dlg.rmcard.title | Remove {Brand} ending {last4}? |
| dlg.rmcard.body | It won't be charged again. You can add it back any time. |
| dlg.rmcard.extra | Your other card becomes the default. |
| dlg.rmcard.buttons | Keep card / Remove card |
| toast.switched | You're on {Plan}, billed monthly. / You're on {Plan}, billed yearly. |
| toast.cancelled | Cancelled. You keep {Plan} until {date}. |
| toast.kept | Kept. Your {Plan} plan continues. |
| toast.noAccess | Only owners and admins can see billing for {Workspace}. |

Notes: Prototype-only: price note suffix "Prototype: INR prices are placeholders and nothing is charged."; sample cards Visa 4242 08/28 and Mastercard 5454 11/27; toast "This prototype only has two sample cards"; invoice View/PDF toast; DMs count fixed at 820. A `cycle` state and monthly/yearly toggle handlers exist but no toggle is rendered — both cycles are shown as separate price options. Keyboard: Tab order follows DOM (options per plan, Add payment method, card buttons, invoice buttons, cancellation, upgrade bar); Esc closes dialog (not while busy) then settings.
