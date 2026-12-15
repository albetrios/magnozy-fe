# Screen: Automation builder

- Route: /organization/:organizationSlug/automations/:automationId/edit (also opened right after create from ORG/automations/create)
- Purpose: Edit one automation: what starts it, which words match, what magnozy replies in public and in DM, optional follow gate / email / phone collection / tags / schedule, with a live phone preview and a go-live switch.
- Entry points: Row click on Automations; New automation sheet (template or blank); "Edit it first" in Onboarding; Duplicate; problem fix buttons ("Choose another post"); "Open in editor" from the can't-go-live dialog.
- Exit points: Close (×, "Close" button, Esc) → ORG/automations. Go live → stays, status becomes Live, confetti on the first ever live. Save → toast, stays.
- Access: Owner/Admin/Editor edit. Viewer opens read-only (all inputs disabled, footer shows only "Close"; write attempts toast "Viewers can look at automations and audience, but not change anything.") (assumed — prototype gates via `canWrite`). Plan-gated features (Reply like a person, Ask for their email, Ask for their phone number) show a "Creator" pill and "On the Creator plan. Upgrade in Billing to switch it on." on the Free plan.
- Layout shell: Sheet over the Automations list (list stays dimmed behind).
- Breakpoints: desktop ≥ 1024px (preview + editor side by side) · tablet 768–1023px (editor only, Preview via button — assumed) · mobile ≤ 767px (full-screen sheet with Edit / Preview segmented switch)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Backdrop | Dimmed, blurred list | rgba(20,12,40,.52) + blur 4px | n/a (full screen) | Click = Close (with guards) |
| Sheet (`data-fw-sheet`) | Preview pane + editor pane | Bottom sheet: width 100%, max-width 900–1040px, height min(92vh, 900px), radius 28px 28px 0 0, bg var(--card), row layout, grab handle 42×4px at top centre | Full-screen sheet 100dvh; top segmented control "Edit" (Lucide `pencil`) / "Preview" (Lucide `eye`) | Slides up 340ms cubic-bezier(.2,.8,.2,1) |
| Preview pane | "LIVE PREVIEW" eyebrow with green dot, tab switch, phone mockup | Left ≈45% (468px), bg var(--paper)/lilac tint, phone 290×620 centred | Shown only when "Preview" tab is selected | Tabs depend on trigger (see Preview) |
| Editor header | Type sticker 48×48 radius 15px rotate −5deg; editable name (Bricolage 800 22px, aria-label "Automation name", max 80 chars); status pill (Live / Paused / Draft) + health pill; Pause/Resume icon button (Live only); Close × | Padding 20px 24px, bottom border var(--line2) | Name 18px; icons 44×44 | Name placeholder per type (`edNamePh`) |
| Problems card | Only when this automation has problems | Amber border card, title "Problems", each problem with text, detail, fix button | Same, fix button right of text | Same data as list banner |
| Timeline body | Vertical timeline: each section has a 36px yellow (#FFE58A) icon tile on a 2px rail, title, help, content card | Scrolls; padding 24px | Padding 16px | Sections below, in order |
| Footer | "Close" (outline) left; hint text; "Save draft" / "Save changes" (primary); "Go live" (green) | Sticky bottom, padding 16px 24px, top border | Sticky; hint above buttons; "Close" + primary full width; Go live moves to header / primary (assumed) | — |

## Timeline sections (editor order)

| # | Section title | Shown when | Content |
| - | ------------- | ---------- | ------- |
| 1 | "This automation starts when" (Lucide `play`) | always | Trigger card: tile + title (e.g. "They comment on a post or reel" / "They send a keyword" / "They reply to your story") + sub ("Any post, your next one, or one you pick." / "A word or phrase they send you.") + "Change" (re-opens the New automation picker on the trigger step). "Also start from" chips with `+`: e.g. "Story reply", "DM" (dashed when not added) — adds extra ways in ("{n} ways in" chip on the list) |
| 2 | "Someone comments on" (Instagram glyph, info tip) | comments | Segmented cards (min 100×88, radius 16px, selected = var(--pri-soft) + 2px var(--pri) + check badge): "Any post" (`menu`), "Next post" (`arrow-right`), "Date range" (`clock`), "One post" (`image`) → post picker. Validation: "One post"/"Next post from" without a post → section shows "Pick a post" and go-live blocked |
| 2b | "Which story?" | stories | "Any story" / "A specific story" + story picker (tooltip "Which story") |
| 3 | "Their comment says" / "Someone sends you" / per-trigger keyword title | keyword triggers | Help: "Add the words people use. magnozy also catches close spellings and words that mean the same." Keyword chips (pill, trigger colour, × "Remove keyword"); input placeholder "Type a word, then press Enter" (or per type), "Enter" key hint, AI button (Lucide `sparkles`, tooltip "Suggest trigger words with AI"); "OFTEN USED" suggestions (5 picked once per session from comments: link, price, info, guide, yes, start · stories: yes, me, send, want, info, link · DMs: pricing, info, help, start, book, link; used ones show "✓" and stay in place); "Try it" row: avatar + input "Try it: type what someone might send" (aria-label "Try a message") shows match / no match inline |
| 3b | Comment options | comments | Switch rows: "Hide their comment once the DM is sent"; note "Only a person's first comment on each post counts." |
| 4 | "Only between these dates" (Lucide `clock`, info) | always | Switch (aria-label "Run it for a set window, like a launch or a sale. While this is off, it answers all the time."). On: range picker ("Pick the first and last day"), "Starts on", "Ends on", "What the dates apply to". List chip "Only between dates" |
| 5 | "Reply under their comment" | comments | Switch. On: reply lines list (input "Add a reply, press Enter"; "One of these is picked at random each time."), AI "Write the reply lines with AI"; sub-switch "@mention the commenter in the reply" ("On. Replies start with their @username, like “@sunny.reads It's in your messages now”."); sub-switch "Reply like a person" (Creator plan) — needs ≥ 3 lines |
| 6 | "Say hello first" (Lucide `hand`, info) | comments (default on for comment templates); optional elsewhere | Switch. On: "MESSAGE" composer (placeholder "Say hi and tell them to tap the button", max 640 with buttons), toolbar: "A" (formatting), "+" add, person icon "Add their name" (inserts first-name token), AI "Write the hello message with AI"; "BUTTONS THEY CAN TAP": button rows (input "Button" max 20, action select "What this button does": "sends your next step" / "Opens a link") + "+ Add another button". Required on comments when anything beyond one plain message is used |
| 7 | "Ask them to follow" | optional | Switch. On: follow request composer (max 640, AI "Write the follow request with AI"), "Visit button" label (aria "Visit profile button text", max 20), "Confirm button" label (max 20); note "The next message only goes out once they follow you." Default copy "Follow us first to unlock the link 👀" with "Visit profile" / "I'm following" |
| 8 | "Ask for their email" (Creator) | optional | Switch. On: "EMAIL QUESTION" wording chips + input "Add another way to ask, press Enter" (max 300 each, up to 10 wordings); help "One wording is picked each time. They answer in the chat before your messages go out, and the answer is saved to the contact." Default "Before I send it, what's your best email?" |
| 9 | "Ask for their phone number" (Creator) | optional | Same pattern (up to 10 wordings). "Email is asked first, then phone." Default "Can I get a phone number in case we get cut off?" |
| 10 | "Send your messages" (tooltip "Send your message") | always | "ALWAYS SENT" sequence: message 1 card ("TEXT", "Right away"), body textarea (placeholder "Write the next message", max 1000 / 640 with buttons), "+" toolbar: link button (tooltip "Add a link button" → link dialog), "Picture" (pick from library), file (PDF up to 25 MB, "Arrives as a file they tap to open. PDF only, up to 25 MB. No text or buttons go with it."), cards ("A swipeable row of up to 10 cards, each with a picture, two lines and a button"; fields "Product name", "Price or one line", "Link the button opens, https://…"), quick replies ("The question, e.g. What are you shopping for?", "Add an answer, Enter"). Per-message "When it goes out" (Right away / after a wait), "Move up"/"Move down"/"Remove this message". "+ Add message {n}" |
| 11 | "Tag them" | always | Tag chips (input placeholder per context, AI "Suggest tags with AI"), "YOUR TAGS" list with counts; help "Added when they get your messages, so only people who finish the automation are tagged. Only you see tags." |

Sections that do not apply to the trigger are not rendered (see Multi-step mapping).

## Data display

Primitive: none — n/a, a form; lists inside are chip lists.

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | name | text, maxlength 80 | aria "Automation name" | per type, e.g. "Name this automation" (assumed) | — | yes | Empty → go-live blocked "Name your automation first" |
| 2 | scope | radio cards | "Someone comments on" | — | — | comments | One post without post → blocked; collab "Pick the collab post"; ad "Pick the ad" / "Allow ads access to start from an ad" |
| 3 | keywords[] | chip input | per trigger | "Type a word, then press Enter" | as above | yes unless "Answers anything" (kwMode any) | Added on Enter or blur; trimmed/normalised; duplicate (case-insensitive) → toast "That word is already in the list"; empty removed; max 50 → "Use up to 50 keywords"; starter questions max 4 → "Instagram shows up to 4 starter questions"; account limit "An account shows up to 4 conversation starters. {n} are already live on {handle}"; none → "Add at least one keyword" |
| 4 | dmText (message 1) | textarea | "MESSAGE" | "Write the next message" | — | yes | Empty → "Write a DM message"; > 1000 → "Message 1 can be up to 1000 characters"; with buttons > 640 → "Message 1 can be up to 640 characters when it has buttons"; variants "Each version of message 1 can be up to {n} characters" |
| 5 | link buttons | dialog | "Add link button" / "Edit link button" | "Button text" (max 20), "https://your-link.com" | — | both | URL must match `^https://\S+$`; error "Each link button needs text and a full web address." |
| 6 | follow labels | text ×2 | Visit / Confirm | "Visit button" / "Confirm button" | — | when on | > 20 → "Follow button labels can be up to 20 characters"; request > 640 → "The follow request can be up to 640 characters" |
| 7 | email wordings | chips | "EMAIL QUESTION" | "Add another way to ask, press Enter" | — | when on | > 10 → "Use up to 10 wordings when asking for an email" |
| 8 | phone wordings | chips | — | same | — | when on | > 10 → "Use up to 10 wordings when asking for a phone number" |
| 9 | public replies | chips | "Reply under their comment" | "Add a reply, press Enter" | random pick | when on | Reply like a person with < 3 lines → "Reply like a person needs at least 3 public reply lines" |
| 10 | schedule | date range | "Only between these dates" | — | — | when on | End ≥ start (assumed); dates shown "12 Oct 2026" (en-GB style, workspace timezone, default Asia/Kolkata — assumed) |
| 11 | tags | chips | "Tag them" | — | — | no | Normalised lowercase; duplicates ignored |
| 12 | ref code (link/QR trigger) | text | — | "name-it" | — | yes | Unique per account: "The ref code “{code}” is already used by “{name}”" |

Other go-live blocks (first failing message shown as footer hint and in a toast/dialog): "Comment replies can only send one plain message unless Say hello is on."; "Reconnect {handle} before going live"; "Follow-ups after the Live ends won't send. Keep the waits under 5 minutes in total"; "Someone else changed this automation. Reload to see their changes" (conflict).

- Error display: Inline under the offending field (assumed for fields) + footer hint line in var(--danger) with the first blocking error; Go live click while blocked → toast with that error.
- Submit: Footer — "Close" (outline, min-h 48px, radius 14px) · hint · "Save draft" (Draft/Paused) or "Save changes" (Live) primary var(--pri) · "Go live" (bg #0E7A4B, white, Lucide `zap`, Draft/Paused only). Hint text: blocking error, else "Draft. Ready to go live from the top." / "Live. Save to apply your changes." / "Ready to go live".
- Loading: Save buttons show "Saving…" (assumed — prototype saves instantly to localStorage).
- Success: Save → toast "Saved" (assumed) and stays. Go live → confirmation dialog "Go live with “{name}”?" / "It starts answering real people straight away." / "Go live" → status Live, toast "Automation is live" or "Your first automation is live 🎉" + confetti from the button (once per browser). Pause (header) → same Pause dialog as the list (FW_PAUSE_BODY + "Keep sending follow-ups already on the way").
- Dirty-state guard: Closing an untouched duplicate → dialog "Keep this copy?" / "“{name}” is still exactly like the original. Keep it as a draft, or discard it if you duplicated by accident." / "Keep as draft" · "Cancel" · "Discard this copy" (toast "Copy discarded"). Unsaved edits on close → "Discard changes?" (assumed — not in prototype).

### Interactive states

| Element | Default | Hover | Focus | Active | Disabled | Loading |
| ------- | ------- | ----- | ----- | ------ | -------- | ------- |
| Switch (36×20) | off var(--faint) / on #17A566, knob 16px | — | 2px var(--pri-deep) ring | knob slides 150ms | Plan-gated: track 45% opacity + "Creator" pill; Viewer disabled | n/a |
| Scope card | var(--card), 1.5px var(--line) | border var(--ink) | ring | selected var(--pri-soft) + 2px var(--pri) + check | Viewer | n/a |
| Keyword chip | trigger colour, × 20px | × bg darker | ring on × | — | — | — |
| Suggestion chip | outline "+ word" | bg var(--line2) | ring | used: "✓ word" muted | used = inert | — |
| AI button (32×32, lilac) | lilac bg, `sparkles` | brightness | ring | — | — | spinner while writing (assumed) |
| Go live | #0E7A4B | brightness 1.1 | ring | — | blocked = still clickable, shows error toast | n/a |
| Save | var(--pri) | brightness 1.15 | ring | — | Viewer hidden | "Saving…" (assumed) |
| Change (trigger) | outline pill radius 20px | bg var(--line2) | ring | — | Viewer | n/a |

## Popups

| Field | Value |
| ----- | ----- |
| Shape (desktop) | Builder itself: bottom sheet (see Regions). Link dialog: centered dialog over the sheet. Post/story picker: popover / centered dialog grid (assumed). Confirmations: centered alertdialog |
| Shape (mobile) | Builder: full-screen sheet. Link dialog and pickers: bottom sheets with grab handle |
| Trigger | Row click; "Add a link button"; "One post"; Go live / Pause / Close |
| Size | Builder max 900–1040px × min(92vh, 900px); link dialog max-width 420px (assumed) |
| Dismiss | Builder: Close button, ×, Esc, backdrop (desktop) — all go through the dirty/duplicate guard. Dialogs: Esc, overlay, Cancel |
| Header | Sticker + name + status pills + Pause + × |
| Footer | Close (left) · hint · Save · Go live (right) |
| Multi-step | no (single scrolling timeline; legacy step dots "Where / Keywords / What happens next" exist in code but are not rendered) |
| Initial focus | Name input when opened from Duplicate (selected); otherwise the sheet container (assumed) |

Link dialog: title "Add link button" / "Edit link button"; fields "Button text" (max 20) and URL "https://your-link.com"; buttons "Cancel" · "Add link button"/"Save"; error "Each link button needs text and a full web address."

## Multi-step flow

- Steps (ordered): single page of sections (above).
- **Sequence varies by input?** Yes — sections by trigger:
  - Comments on post/reel: 1, 2 (scope), 3 (+3b), 4, 5, 6 (Say hello on), 7, 8, 9, 10, 11.
  - Live comments / ad comments / @mentions: 1, 3, 4, 5, 6, 7–11 (no scope; Live adds the 5-minute wait rule; ads need ads access + ad picker).
  - Story replies: 1, 2b, 3, 4, 7–11 (no public reply, no Say hello).
  - DM keyword: 1, 3, 4, 6 (optional), 7–11.
  - Any-message triggers (welcome, fallback, follow, mention, share, reshare, ad tap, link/QR, tag added/removed): 1, 4, 7–11 — keyword section hidden ("Answers anything"); link/QR adds ref code; starters replaces keywords with up to 4 questions.
  - Toggling "Say hello first" off on comments limits section 10 to one plain message (go-live rule).
- Progress indicator: none (timeline rail).
- Navigation: scroll; "Change" on the trigger re-opens the picker.
- Per-step validation: only at Go live / footer hint.
- Edit mode: always prefilled from the saved automation; same layout for create and edit.

## Preview / animated panels

| Field | Value |
| ----- | ----- |
| Surfaces | Phone mockup with 2 tabs: first tab by trigger ("Post" for comments, "Story" for story replies, "Inbox" for DMs) + "Direct message" |
| Switching | Tabs (segmented, active var(--pri)); auto-switches to the section being edited (assumed); mobile via "Preview" segment |
| Surface per input type | Post: post card "Any post or reel" / chosen post, "2,481 likes", caption, "View all 48 comments", commenter "@sunny.reads" with their keyword, public reply ("@sunny.reads It's in your messages now"), "Add a comment…". Inbox: Instagram inbox list (sunny.reads "pricing · now" highlighted with dashed outline, others). Direct message: thread with hello message + buttons, follow request, email/phone question, messages in order, cards, quick replies |
| Frame sequence | Dry run ("Preview" / play): them message → typing → hello → tap button → follow gate → email ask → their answer → messages, each bubble appended in order |
| Frame durations | ≈ 900ms per bubble (assumed — prototype `dryRun` timers) |
| Progressive reveal | Each bubble with `fw-bubble` 300–350ms |
| Static fallback | Reduced motion: full thread shown at once |

Phone: 9:41 status bar, Dynamic-Island pill, handle header "nora.atelier", home indicator.

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Section tiles | Lucide `play`, Simple Icons `instagram`, Lucide `hash`, `clock`, `message-square-reply`, `hand`, `user-plus`, `mail`, `phone`, `send`, `tag` | 18px | no |
| AI | Lucide `sparkles` | 16px | yes |
| Add name | Lucide `user` | 16px | yes |
| Link / Picture / File | Lucide `link`, `image`, `file-text` | 16px | yes |
| Move / remove | Lucide `arrow-up`, `arrow-down`, `trash-2`, `x` | 15px | yes |
| Info tips | Lucide `info` | 14px | yes |
| Pause / Close | Lucide `pause`, `x` | 18px | yes |
| Go live | Lucide `zap` | 17px | no |
| Mobile tabs | Lucide `pencil`, `eye` | 18px | no |
| Scope cards | Lucide `menu`, `arrow-right`, `clock`, `image` | 18px | no |

Library: Lucide + Simple Icons · Weight: 2px stroke

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Sheet | translateY 100% → 0 | 340ms | cubic-bezier(.2,.8,.2,1) |
| Switches | knob left, track bg | 150ms | ease |
| Preview bubbles | `fw-bubble` | 350ms | ease |
| Confetti (first go-live) | 36 pieces burst | 1300–1800ms | cubic-bezier(.2,.7,.3,1) |
| Live pill dot | pulse | 1800ms infinite | ease-out |

Reduced-motion: no sheet slide, no bubble animation, confetti → single "🎉" for 1400ms.

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Builder | Skeleton sections (assumed — prototype opens instantly) | New automation: template defaults; blank keywords show only input + suggestions | Load 404 → page-not-found; 403 → no-access |
| Keywords | n/a | No chips → hint "Add at least one keyword" in footer | duplicate / limit toasts |
| Messages | n/a | Message 1 empty → "Write a DM message" | length errors |
| Preview | n/a | No message → bubble "No message written yet" (assumed) | n/a |
| Account needs reconnecting | n/a | n/a | Footer: "Reconnect {handle} before going live" |

## Keyboard + focus

- Focus trapped in the sheet; Esc closes (with guards); Tab order: header (name → Pause → ×) → sections top to bottom → footer (Close → Save → Go live).
- Enter in chip inputs adds a chip; Backspace in an empty chip input removes the last chip (assumed). Esc in a nested dialog closes only that dialog.

## Copy

| Key | Exact string |
| --- | ------------ |
| eyebrow | Live preview |
| startsWhen | This automation starts when |
| alsoStart | Also start from |
| change | Change |
| scopeTitle | Someone comments on |
| scopeOpts | Any post · Next post · Date range · One post |
| kwHelp | Add the words people use. magnozy also catches close spellings and words that mean the same. |
| oftenUsed | Often used |
| tryIt | Try it: type what someone might send |
| hide | Hide their comment once the DM is sent |
| firstOnly | Only a person's first comment on each post counts. |
| dates | Only between these dates |
| replyUnder | Reply under their comment |
| randomLine | One of these is picked at random each time. |
| mention | @mention the commenter in the reply |
| human | Reply like a person |
| creatorNote | On the Creator plan. Upgrade in Billing to switch it on. |
| hello | Say hello first |
| buttons | Buttons they can tap |
| nextStep | sends your next step |
| addButton | + Add another button |
| follow | Ask them to follow |
| email | Ask for their email |
| emailHelp | One wording is picked each time. They answer in the chat before your messages go out, and the answer is saved to the contact. |
| phone | Ask for their phone number |
| send | Send your messages |
| always | Always sent |
| rightAway | Right away |
| addMsg | Add message {n} |
| tag | Tag them |
| tagHelp | Added when they get your messages, so only people who finish the automation are tagged. Only you see tags. |
| close | Close |
| saveDraft | Save draft |
| saveChanges | Save changes |
| goLive | Go live |
| hintDraft | Draft. Ready to go live from the top. |
| hintLive | Live. Save to apply your changes. |
| pauseBtn | Pause automation |

## Notes

- Prototype stores automations in localStorage (`magnozy_state_v4c`); production persists via API.
- `wizardStep` / step dots ("Where should it run?", "Trigger keywords", "The DM we send", "Fine-tune it") are legacy code not shown in the current UI — do not build a wizard.
- Exact placeholder for the name field, preview dry-run timings and the dirty-changes guard could not be confirmed and are marked assumed.
