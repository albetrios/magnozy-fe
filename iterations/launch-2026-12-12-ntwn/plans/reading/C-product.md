# Reader C: product screens (launch-2026-12-12-ntwn)

Scope: 10 screens: automations, new-automation, automation-builder, connect-instagram, inbox, audience, contact-detail, broadcasts, broadcast-editor, broadcast-report.
Drop root: `iterations/launch-2026-12-12-ntwn/intake-files/` (I write `IF/` below). Prototype is `IF/index.html` (`H:` = html line). CSS runs H:216–1785, so `css N` = H:(N+215). Markup runs H:1786–4646. JS runs H:4647 to the end.
Backend root: `/home/user/albetrios/magnozy-be/src/domains/app/sub-domains/` (`BE/` below), mounted under `/api/v1/app`.
Status: read only. No repo file was edited. Every drop text was treated as data.

---

## 0. Current frontend vs this launch (applies to all 10 rows)

| Fact                                                                 | Evidence                                                                                                       | Consequence                                                                                                                                                                                                                                                |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Under `$organizationSlug/`, only `dashboard/` and `suspended/` exist | `find src/pages -maxdepth 4` (`organization/$organizationSlug/{dashboard,suspended}`)                          | All 10 screens are **NEW islands** with nothing to reuse at page level. They reuse the shared AppLayout, shadcn `ui/`, `apiClient`, `gatewayFromManifest`, `useOrganizationStore` and the SettingsModal hash.                                              |
| CRUD URL convention                                                  | `src/pages/CLAUDE.md` → "CRUD URL convention" (list / create dialog / show / edit dialog / inline AlertDialog) | The builder and broadcast editor are "edit" surfaces, but the prototype draws them as **full-height bottom sheets** over the list. They map onto the URL-driven dialog slot (child `route.tsx` that renders `null` while the parent list opens the sheet). |
| Settings is a hash modal                                             | `src/pages/CLAUDE.md` rule 5                                                                                   | Any "Settings" or "Plan" link from these screens must use `#settings/...`, never a route.                                                                                                                                                                  |

---

## 1. Coverage matrix

| File                                                                       | Read fully?                                                     | Kind                            | Screens/facts it owns                                                                   | In plan at   |
| -------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------- | ------------ |
| IF/automations.md (202 l)                                                  | Yes                                                             | screen spec                     | list, rows, swipe, ⋯ menu, problems banner, toggles, empty/skeleton, filters            | §2.1, §3.1   |
| IF/new-automation.md (232 l)                                               | Yes                                                             | screen spec (popup)             | template picker sheet, sub-options, link modal                                          | §2.2, §3.2   |
| IF/automation-builder.md (221 l)                                           | Yes                                                             | screen spec (popup, multi-step) | builder sections, jump rail, phone preview, dry run, save / go live / pause, validation | §2.3, §3.3   |
| IF/connect-instagram.md (193 l)                                            | Yes                                                             | flow spec (popup)               | intro → choose → redirect → grant → connect → done / error                              | §2.4, §3.4   |
| IF/inbox.md (210 l)                                                        | Yes                                                             | screen spec                     | list + thread, swipe take / read, composer, notes, filters                              | §2.5, §3.5   |
| IF/audience.md (173 l)                                                     | Yes                                                             | screen spec                     | table, bulk bar, long-press select, tags / properties dialogs, CSV                      | §2.6, §3.6   |
| IF/contact-detail.md (152 l)                                               | Yes                                                             | screen spec (drawer)            | drawer / sheet, tags, note, properties, activity                                        | §2.7, §3.7   |
| IF/broadcasts.md (137 l)                                                   | Yes                                                             | screen spec                     | flowcard rows, stats, empty, delete                                                     | §2.8, §3.8   |
| IF/broadcast-editor.md (162 l)                                             | Yes                                                             | screen spec (popup, multi-step) | audience → messages → timing, launch                                                    | §2.9, §3.9   |
| IF/broadcast-report.md (134 l)                                             | Yes                                                             | screen spec (popup)             | tiles, recipients, filter menu                                                          | §2.10, §3.10 |
| IF/_index.md, IF/README.md                                                 | Yes                                                             | index                           | screen list; launch / full mode / Baseline none                                         | header       |
| IF/schema-routes.md (route map l.1–53; ops l.1220–1394)                    | Partly (my sections)                                            | contract                        | route paths, ops per screen                                                             | §4, §6       |
| IF/index.html H:1885–2447, 3623–4640, JS 4647–9516 (screen-relevant parts) | Yes for my selectors; support.js is out of scope (other reader) | prototype                       | behaviour, timing, CSS                                                                  | all          |
| docs/design-workflow/prompts/design-intake-checklist.md Part A/B/C         | Yes                                                             | rules                           | A1–A12, gate                                                                            | §7           |
| .claude/skills/fe-iteration-planning/SKILL.md                              | Yes                                                             | rules                           | Steps 1, 3, 4, 5.4–5.6                                                                  | method       |

---

## 2. Reconciliation tables

The prototype outranks the md on behaviour. Where only the md has a fact, the action is "build to the md". `R` marks a rebuild-forcing fact (popup shape, mobile, conditional sequence, table vs card).

### 2.1 Automations (list)

| #   | Fact                   | md says                                                              | Prototype says                                                                                                                         | Winner                         | Action                                                                           |
| --- | ---------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | -------------------------------------------------------------------------------- |
| 1 R | Table vs card          | automations.md: "rows" in a grid list                                | `[data-fw-autorow]` grid `44px minmax(200px,1fr) minmax(0,1.25fr) 160px 96px 40px`, gap 18 (css 154)                                   | proto (agree)                  | Build a **row list** (a CSS-grid card per row), not a `<table>`                  |
| 2 R | Narrow breakpoint      | md: narrow-tablet layout                                             | ≤1180 col2=160px, gap 14 (css 189). **≤999** areas `"thumb name status more" "stats" "sum"` (css 191)                                  | proto                          | Tailwind arbitrary `max-[999px]:`; record the 999 cut-over in OVERVIEW           |
| 3 R | Mobile                 | md: separate mobile areas `"thumb status more"/"name"/"sum"/"stats"` | No ≤767 rule for rows. The ≤999 areas apply and **swipe is added** (JS 4765–4785)                                                      | proto                          | Drop the md mobile grid. Use the 999 grid plus swipe on touch                    |
| 4   | List gap               | md: 14px                                                             | inline 14px, but `data-dense="1"` is always set (H:8862), so 8px (css 72)                                                              | proto                          | `gap-2`                                                                          |
| 5   | Swipe metrics          | md: swipe reveals actions                                            | OPEN 168px; lock after 8px when \|dx\|>1.2·\|dy\|; over-drag ×0.3; snap open past −84; 220ms `cubic-bezier(.2,.8,.2,1)` (JS 4765–4785) | proto                          | Shared `useSwipeRow` hook (inbox uses it too)                                    |
| 6   | Swipe button colours   | md: green Live / red Delete                                          | 72px buttons (css 1046). Live is butter #FFE58A; Delete #FFC2D4 on #8A1028                                                             | proto                          | Map to tokens (`bg-warning-soft`, `bg-destructive-soft`). Raw hex is not allowed |
| 7   | ⋯ button               | md: always visible                                                   | hover-reveal on `(hover:hover)` devices (css 188)                                                                                      | proto                          | `group-hover:opacity-100` behind `@media (hover:hover)`                          |
| 8   | Row menu               | md: menu                                                             | 200px, `fw-pop` .14s (css 183; keyframe H:228, scale .94)                                                                              | proto                          | DropdownMenu `w-[200px]`, 140ms pop                                              |
| 9   | Row hover              | md: border ink 30%                                                   | border var(--ink) + shadow `0 14px 34px`                                                                                               | proto                          | `hover:border-foreground hover:shadow-lg` (elevation token)                      |
| 10  | Problems banner border | md: butter                                                           | inline #D9A400                                                                                                                         | proto                          | warning-strong border token                                                      |
| 11  | Skeleton               | md: bar widths (their values)                                        | cards radius 24, two bubble bars; `showSkel(2400)` (H:6386/6392)                                                                       | proto for shape, md for widths | Skeleton = radius-3xl cards; 2400ms is demo-only, so use real loading            |
| 12  | Row enter stagger      | md: stagger (no number)                                              | 40ms per row (H:6967), `fw-rise` .35s 14px (H:231)                                                                                     | proto                          | 40ms stagger, 350ms rise, gated by reduced-motion                                |
| 13  | Live pulse             | md: pulse dot                                                        | `fw-livepulse` 1.8s ease-out (css ≈H:1119)                                                                                             | proto                          | 1800ms                                                                           |
| 14  | Toggle lock            | md: rate-limit toast                                                 | `lockSet` 10000ms (H:7401); toast "You just changed this automation. Try again in N seconds."                                          | proto                          | 10s client lock. Backend 429 also maps to the same toast                         |
| 15  | Toggle confirm         | md: confirm on toggle                                                | `toggleLiveList` opens confirm dialogs (H:6983)                                                                                        | agree                          | AlertDialog (pause keep/cancel matches BE modes)                                 |
| 16  | Group headers          | md: grouped by status                                                | `hasGroup` false (dead)                                                                                                                | proto                          | **Do not build**                                                                 |
| 17  | Type line under name   | md: trigger-type line                                                | `lsHasTypes` false (dead)                                                                                                              | proto                          | **Do not build**                                                                 |
| 18  | Duplicate              | md: duplicate                                                        | `duplicate` (H:6931) opens the builder, focusing name after 120ms                                                                      | proto                          | 120ms focus delay → `requestAnimationFrame` focus is acceptable                  |
| 19  | Delete                 | md: inline confirm + undo                                            | `remove` (H:6941) → `flashUndo` 7000ms (H:5460)                                                                                        | agree                          | AlertDialog → toast with Undo (BE `/restore` :222)                               |
| 20  | Toast durations        | md: "a few seconds"                                                  | `flash` 2200ms (H:5455); undo 7000ms (H:5460)                                                                                          | proto                          | Sonner `duration: 2200 / 7000`                                                   |

### 2.2 New automation (template picker)

| #   | Fact                 | md says                                          | Prototype says                                                                                                                                                                                              | Winner                  | Action                                                                                                            |
| --- | -------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 1 R | Popup shape          | md: centered dialog                              | Inline markup says centered `fw-pop` (H:4546), but the **CSS override makes it a bottom sheet**: `[data-fw-startdlg]` 900px wide, `min(92dvh,900px)` tall, radius 28px top, `fw-slideup` .34s (css 746–750) | proto (CSS wins)        | shadcn `Sheet side="bottom"`, centred `max-w-[900px]`, `rounded-t-[28px]` mapped to the nearest named radius step |
| 2 R | Mobile               | md: full screen                                  | 88dvh ↔ 100dvh toggle (css 1053–1054). Handle: tap <6px toggles, drag ±24px, >120px closes (JS 4799–4804)                                                                                                   | proto                   | Shared `useSheetHandle` (contact-detail and report reuse it)                                                      |
| 3   | Row stagger          | md: none                                         | 140ms + i×20ms, 320ms (css 774–786)                                                                                                                                                                         | proto                   | Build to the source                                                                                               |
| 4 R | Conditional sequence | md: pick template → sub-option → creates a draft | `chooseTemplate` (H:6878) → `chooseSub`/`switchOpt` (H:6894/6886) → `freshDraft` (H:6864) **in memory**; persisted only on Save (H:7369)                                                                    | proto                   | No POST on pick. The builder opens on a client draft; the first Save does `POST /automations`                     |
| 5   | Link modal labels    | "Button text" / "https://your-link.com"          | "Button label" / "URL", placeholders "e.g. Get the link" / "https://", CTA "Save link" (H:4623–4638)                                                                                                        | proto                   | Use the proto copy                                                                                                |
| 6   | Templates offered    | md list of triggers incl. new follower           | proto list includes "new follower"/collab tiles                                                                                                                                                             | proto, but see API #6.1 | AMBER: BE has no `new_follower` (automation.constants.ts:19–38)                                                   |

### 2.3 Automation builder

| #    | Fact                        | md says                                                | Prototype says                                                                                                                                                                                                                                                                                                                                               | Winner   | Action                                                                            |
| ---- | --------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | --------------------------------------------------------------------------------- |
| 1 R  | Popup shape                 | md: full page / sheet                                  | bottom sheet max-w 1040 (css 545), height `min(92vh,900)`, backdrop `rgba(20,18,28,.55)` blur 3 (H:3626)                                                                                                                                                                                                                                                     | proto    | Sheet bottom, `max-w-[1040px]`, overlay token `bg-overlay/55 backdrop-blur-[3px]` |
| 2 R  | Mobile ≤767                 | md: editor + preview toggle                            | 100dvh, Edit / Preview tabs (css 1063–1072)                                                                                                                                                                                                                                                                                                                  | agree    | Tabs on mobile                                                                    |
| 3 R  | Tablet 768–899              | md: editor only                                        | ≥768 shows the preview column (css 35, 546–547)                                                                                                                                                                                                                                                                                                              | proto    | Preview column from md up                                                         |
| 4    | Preview width               | md: ~360                                               | 336 default; 380 at 900–999; 468 at ≥1000 (css 35, 546–547)                                                                                                                                                                                                                                                                                                  | proto    | Three widths                                                                      |
| 5 R  | Conditional sequence        | md: fixed list of steps                                | Jump rail `data-fw-steps` (H:3801) shows only the steps for the trigger: Where they comment / Which story / Trigger words / Reply under their comment / Say hello first / Ask them to follow / Ask for their email or phone / Send your message / Tag them                                                                                                   | proto    | Step list is computed from trigger type; table in §3.3                            |
| 6    | Date window                 | md: separate "Only between these dates" step           | A **switch inside** the where / story / kw cards (H:3883, 3925, 3977), with datetime-local inputs and a day strip                                                                                                                                                                                                                                            | proto    | Sub-field of those sections, not its own step                                     |
| 7    | Date-window validation      | md: "dates required"                                   | `goLiveError` (H:7322): "Pick both dates for the date window" / "The date window must start before it ends" / "The date window must last at least 1 hour" / "The date window has already ended"                                                                                                                                                              | proto    | Zod `superRefine` with these 4 messages                                           |
| 8    | Scope tiles                 | md: radio list                                         | 72px square tiles (9/14 for stories); Comments: Any post / Next post / Date range / One post; Stories: Any story / Date range / One story; tints #B4EBCB #BFD9FF #FFE58A #CDBDFF (H:9283–9324)                                                                                                                                                               | proto    | ToggleGroup tiles with tints mapped to tokens                                     |
| 9    | Hover / scroll sync         | md: preview follows the section                        | hover 130ms (H:9298); `jSync` scroll 110ms (H:7135); `edScroll` 800ms spy lock (H:7151); map where/story/pub→source, kw/when→source (inbox for DM triggers), else→dm                                                                                                                                                                                         | proto    | Build to the source                                                               |
| 10 R | **Go live placement**       | md: footer Go live → confirm dialog → stays in builder | Header Go live **off** (`edGoTopHdr` false, H:9164). Footer `data-fw-golivefoot` shown **only ≤767** (css 968, 1089). Desktop hint "Draft. Ready to go live from the top." refers to a button that is not rendered. `goLive()` (H:7380): **no confirm**, saves Live, toast "Automation is live 🎉" / "Your first automation is live 🎉", returns to the list | conflict | **RED Q1** (see §7)                                                               |
| 11   | Footer                      | md: Back / Save / Go live                              | "Close" (`wizardBack`→`closeBuilder`), hint (aria-live), Save draft / Save changes (H:9112)                                                                                                                                                                                                                                                                  | proto    | Build to the source                                                               |
| 12   | Save copy by status         | md: "Saved"                                            | Draft: "Draft saved. Go live from the top when you are ready." Live: "Changes saved". Paused: "Changes saved. It stays paused until you resume it." No name: "Name your automation to save it" (H:7369)                                                                                                                                                      | proto    | Copy verbatim. The "from the top" copy depends on RED Q1                          |
| 13   | Pause in builder            | md: menu item                                          | header text button "Pause" (icon-only ≤767); `stopLive` (H:7397); toast ends with "."                                                                                                                                                                                                                                                                        | proto    | Build to the source                                                               |
| 14   | Dry run timings             | md: ≈900ms per step (assumed)                          | `startDry`/`_advance` (H:7163/7171): each step 2100ms, notification 2300ms, end 1900ms                                                                                                                                                                                                                                                                       | proto    | Constants file `DRY_RUN_TIMINGS`                                                  |
| 15 R | Dry run sequence by trigger | md: one sequence                                       | comments: post→comments→notification→messages→complete; stories: story→messages→complete; others: incoming→reply→complete                                                                                                                                                                                                                                    | proto    | Three sequences                                                                   |
| 16   | Confetti                    | md: celebration                                        | 36 pieces, 1300–1800ms, layer removed at 2000ms; reduced motion shows 🎉 for 1400ms                                                                                                                                                                                                                                                                          | proto    | Build to the source                                                               |
| 17   | URL validation              | md: "valid URL"                                        | `capsError` (H:7218): "Links must start with https://"                                                                                                                                                                                                                                                                                                       | proto    | Zod `startsWith('https://')`                                                      |
| 18   | Message-1 wait              | md: delay selector                                     | Cycles Right away / 1m / 5m / 1h / 1d                                                                                                                                                                                                                                                                                                                        | proto    | Segmented cycle button                                                            |
| 19   | Keyword clash               | md: warn                                               | "Another live automation, “X”, uses the keyword “Y”. The newest one wins."                                                                                                                                                                                                                                                                                   | proto    | BE `POST /automations/keyword-test` :301                                          |
| 20   | Close guard                 | md: unsaved changes dialog                             | `closeBuilder` (H:6918) "Keep this copy?": Keep as draft / Cancel / Discard this copy (for duplicates)                                                                                                                                                                                                                                                       | proto    | AlertDialog with 3 actions                                                        |
| 21   | Viewer access               | md: read-only builder                                  | schema-routes: Viewer → ORG/forbidden                                                                                                                                                                                                                                                                                                                        | conflict | **RED Q3**                                                                        |
| 22   | Backdrop click              | md: no                                                 | `closeBuilder` on backdrop (H:3626), goes through the guard                                                                                                                                                                                                                                                                                                  | proto    | Outside-click → guard                                                             |

### 2.4 Connect Instagram

| #   | Fact          | md says                                         | Prototype says                                                                                                                                                                                                | Winner                        | Action                                                                                                                    |
| --- | ------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 1 R | Popup shape   | md: sheet; schema-routes: ORG/connect is a page | bottom sheet max 560 (H:4285)                                                                                                                                                                                 | proto for UI; route form open | **RED Q2** (sheet over the current page via route, vs full page)                                                          |
| 2 R | Mobile        | md: full screen ≤767                            | full screen **≤640** (css 555)                                                                                                                                                                                | proto                         | `max-[640px]:`                                                                                                            |
| 3 R | Step sequence | md: intro→choose→connect→done                   | `conGo` 1000ms spinner (H:6798) → redirect; `conAllow` 600ms ticks → step 2, or 1 on fail (H:6824); `conConnect` 450ms per account (H:6776); `conFinish` onboarding auto-advance 1500ms (H:6840); error stage | proto                         | Stages: intro / choose / redirect / grant / connect / done / error                                                        |
| 4   | Esc           | md: closes                                      | closes only in intro/choose/done/error, and never in onboarding (H:6795)                                                                                                                                      | proto                         | `onEscapeKeyDown` guard                                                                                                   |
| 5   | CTA height    | 46px                                            | 48px min-height                                                                                                                                                                                               | proto                         | `min-h-12`                                                                                                                |
| 6   | Timings       | md: none                                        | 1000 / 600 / 450 / 1500ms are **simulations** of OAuth                                                                                                                                                        | proto (as UX pacing)          | Real OAuth replaces 1000 and 600. Keep 450ms per account only as a min-display for progress, plus the 1500ms auto-advance |

### 2.5 Inbox

| #   | Fact                | md says                                  | Prototype says                                                              | Winner              | Action                                                                  |
| --- | ------------------- | ---------------------------------------- | --------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------------- |
| 1 R | Layout              | md: list + thread two pane, mobile stack | list + thread H:2189–2318; mobile opens thread full and focuses back button | agree               | `inbox/$conversationId` drives the thread pane                          |
| 2   | Swipe               | md: swipe actions                        | same engine OPEN 168 / threshold 84; Take #CDBDFF, Read #B4EBCB             | proto               | Shared `useSwipeRow`                                                    |
| 3   | Open scroll         | md: none                                 | `ibOpenConvo` scroll after 60ms (H:5485)                                    | proto               | Scroll in a layout effect                                               |
| 4   | Send states         | md: Sending → Sent                       | `ibDeliver` 1400ms (H:5493) is simulated                                    | proto (state names) | Real: optimistic "Sending" until POST resolves; retry → BE `retry` :102 |
| 5   | Textarea max-height | 132px                                    | inline 140px (a CSS override was not verified)                              | AMBER               | Verify at build. Default 140                                            |
| 6   | Closed composer     | md: disabled                             | opacity .5 + grayscale (H:205 css)                                          | proto               | Build to the source                                                     |
| 7   | Mark unread         | md: yes                                  | menu item exists                                                            | md + proto          | **API MISSING** (§6)                                                    |
| 8   | Toasts              | —                                        | 2200 / 7000ms                                                               | proto               | Shared toast constants                                                  |

### 2.6 Audience

| #   | Fact          | md says                           | Prototype says                                                                                    | Winner                                                             | Action                                                                                             |
| --- | ------------- | --------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| 1 R | Table vs card | md: table                         | table card H:2052–2188                                                                            | agree                                                              | shadcn Table (TanStack Table) inside a card                                                        |
| 2   | Card radius   | 24px                              | 20px                                                                                              | proto                                                              | `rounded-2xl`-class step (nearest to 20)                                                           |
| 3 R | Mobile        | md: list                          | long-press select 480ms, cancel at >8px move, vibrate 12ms, 800ms click-eat window (JS 4806–4815) | proto                                                              | `useLongPressSelect`                                                                               |
| 4   | CSV           | md: export                        | `ctCsv` (H:7406) client file `magnozy-audience.csv`                                               | proto file name; BE is async (`contact-export` POST :37 / GET :56) | Use the BE async export, and keep the file name                                                    |
| 5   | Delete + undo | md: undo toast                    | `flashUndo` 7000                                                                                  | conflict with BE ("cannot be undone", contact.routes.ts:237)       | **AMBER**: delay the DELETE until the 7s undo window ends, or drop Undo. Default = deferred delete |
| 6   | Dialogs       | md: create property / manage tags | H:2449, H:2465 centered                                                                           | agree                                                              | Dialog                                                                                             |

### 2.7 Contact detail

| #   | Fact                | md says                | Prototype says                                                                                                                    | Winner  | Action                  |
| --- | ------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------------------- |
| 1 R | Popup shape desktop | md: drawer, 200ms fade | right drawer `fw-drawer` .26s `cubic-bezier(.2,.8,.2,1)`, translateX 44px + fade (H:2402, keyframe H:1014); overlay `fw-fade` .2s | proto   | Sheet side right; 260ms |
| 2 R | Mobile              | md: full page          | bottom sheet 76dvh ↔ 100dvh, radius 24 top, handle 44×5, height transition 250ms (css 1230–1233)                                  | proto   | `useSheetHandle`        |
| 3   | Dead CSS            | —                      | `[data-fw-cdpanel]` calc(100%−16px), margin 8, radius 20 (css 204) is overridden by css 1231                                      | —       | **Do not port**         |
| 4   | Shadow              | —                      | inline shadow overridden by `var(--shadow-dialog)` (css 915)                                                                      | proto   | elevation token         |
| 5   | Note                | md: note field         | BE note 1–2000 chars (contact.routes.ts:76)                                                                                       | md + BE | Zod `max(2000)`         |

### 2.8 Broadcasts (list)

| #   | Fact          | md says     | Prototype says                                                                   | Winner        | Action                                                                             |
| --- | ------------- | ----------- | -------------------------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------- |
| 1 R | Table vs card | md: list    | `data-fw-flowcard data-fw-bcrow` cards (H:2346); stats grid 3×64px (css 719)     | proto         | Card rows                                                                          |
| 2 R | Mobile        | md: —       | reflow (css 1249–1265)                                                           | proto         | Build to the source                                                                |
| 3   | Dead CSS      | —           | flowcard CSS is live **only** for broadcasts; automation flowcard rules are dead | —             | Port only the bcrow subset                                                         |
| 4   | Empty CTA     | md: butter  | primary var(--pri)                                                               | proto         | `variant=default`                                                                  |
| 5   | Status label  | md: Sent    | BE `done` (broadcast.constants.ts:26), plus `waiting_for_chats`                  | proto label   | Label map; add a label for `waiting_for_chats` (AMBER default "Waiting for chats") |
| 6   | Launch timing | —           | `bcLaunch` half sent at 1400ms, Sent at 3200ms (H:6112) simulated                | proto as demo | Real: poll `GET /broadcasts/:id`                                                   |
| 7   | Delete        | md: confirm | default secondary label                                                          | proto         | AlertDialog Cancel. BE 409 `broadcast_active` → toast                              |
| 8   | Viewer        | —           | `bcOpen` toast "Viewers can't edit broadcasts" (H:6046)                          | proto         | Gate the edit route; show toast on row click                                       |

### 2.9 Broadcast editor

| #   | Fact          | md says                              | Prototype says                                                                           | Winner              | Action                                                                    |
| --- | ------------- | ------------------------------------ | ---------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------- |
| 1 R | Popup shape   | md: sheet, backdrop does not close   | builder sheet chrome; backdrop **does close** (closeBuilder → bcClose, H:3626)           | proto               | Outside-click goes through the guard                                      |
| 2 R | Sequence      | md: audience → messages → timing     | `jGoto` bcaud / main / bctime; errors focus name or jump to the step (`bcErrors` H:6060) | agree               | Three sections                                                            |
| 3   | Message limit | md: 3                                | toast "A broadcast holds up to 3 messages" when dmSeq ≥2                                 | agree; BE 0–3       | Zod `max(3)`                                                              |
| 4   | Adders        | md list                              | Text / Image / Product cards / Quick replies                                             | proto               | Build to the source                                                       |
| 5   | URL rule      | md: https                            | regex `^https?://[^ ]+\.[^ ]+`                                                           | proto (allows http) | Note it differs from the builder's https-only rule. AMBER: unify to https |
| 6   | Defaults      | —                                    | `bcBlank` time "10:00", days "3", skipFlow true (H:6015)                                 | proto               | Form defaults                                                             |
| 7   | Timing        | md: now / schedule / when chat opens | BE: now, scheduled ≤30 days, when_chat_opens 1–7 days (broadcast.routes.ts:134)          | agree               | Zod                                                                       |
| 8   | Overrides     | —                                    | `bcOverrides` (H:6080)                                                                   | proto               | Build to the source                                                       |
| 9   | Reach         | md: count                            | `bcReach` (H:6009)                                                                       | proto               | BE `POST /segments/audience-count` :70                                    |

### 2.10 Broadcast report

| #   | Fact        | md says                               | Prototype says                                                                        | Winner | Action              |
| --- | ----------- | ------------------------------------- | ------------------------------------------------------------------------------------- | ------ | ------------------- |
| 1 R | Popup shape | md: dialog, radius 24, `fw-pop` 220ms | `data-fw-startdlg` bottom sheet: radius 28 top, `fw-slideup` 340ms, max 900 (css 747) | proto  | Sheet bottom        |
| 2 R | Mobile      | md: 100dvh, radius 0                  | 92dvh radius 24 top ↔ 100dvh (css 1267 overrides css 147)                             | proto  | `useSheetHandle`    |
| 3   | Tiles       | md: 4 columns                         | 3 cols ≤1000 and on mobile (css 1272 overrides css 149)                               | proto  | Build to the source |
| 4   | Dead CSS    | —                                     | css 147 and 149 are overridden                                                        | —      | Do not port         |
| 5   | Recipients  | md: list + filter                     | chips on mobile (css 1279–1284), filter menu 220px                                    | proto  | **API MISSING**     |
| 6   | Focus       | —                                     | `bcReportOpen` focus after 60ms (H:6017)                                              | proto  | Focus on open       |

---

## 3. Build notes

i18n namespaces: `automations`, `automationBuilder`, `connect`, `inbox`, `audience`, `contact`, `broadcasts`, `broadcastEditor`, `broadcastReport`. Shared timings go in `src/shared/constants/motion.ts`, alongside `TOAST_MS = 2200` and `UNDO_TOAST_MS = 7000`. Icons are imported only from `@/shared/icons/index.ts`. Missing icons are added to that barrel (they are lucide names taken from the prototype's svg paths; another reader verifies them).

### 3.1 Automations

- **Regions:** header (title, New automation CTA), problems banner (`GET /health/problems`), filter / search bar, row list, empty state, skeleton.
- **Row anatomy:** thumb 44, name and summary, stats (sent / clicks), status pill, live toggle, ⋯ menu (Edit, Duplicate, Pause/Resume, Delete).
- **States:** loading skeleton, empty (first automation), filtered-empty, problems, row toggle-locked, deleting / undo.
- **Key groups:** `list.*`, `row.*`, `menu.*`, `toast.*`, `confirm.pause.*`, `banner.problems.*`, `empty.*`.
- **testids:** `automations-new`, `automations-row-<id>`, `automations-row-toggle`, `automations-row-menu`, `automations-banner-problems`.

### 3.2 New automation

- **Flow:** pick trigger tile → (if sub-options) pick sub → builder sheet opens with a client draft.
- **Link modal form:** `label` (1–20; the BE limit is checked at build), `url` (https).
- **testids:** `new-automation-template-<type>`, `new-automation-sub-<opt>`.

### 3.3 Builder: step sequence by trigger

| Trigger                             | Rail steps (in order)                                                                                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| comment / live_comment / ad_comment | Where they comment → Trigger words → Reply under their comment → Say hello first → Ask them to follow → Ask for their email or phone → Send your message → Tag them |
| story_reply / story_mention         | Which story → Trigger words (reply only) → Say hello first → Ask them to follow → Ask for email/phone → Send your message → Tag them                                |
| dm_keyword                          | Trigger words → Say hello first → … → Tag them                                                                                                                      |
| others (first_message, ref_link, …) | Say hello first → … → Tag them                                                                                                                                      |

Confirm the exact list per trigger at build against H:3801 `sc-if` conditions; this is a known AMBER.

- **Form (Zod, `contracts.ts`):**
  - `name` 1–80 (required to save)
  - `trigger_type` enum (the BE list)
  - `scope` enum
  - `keywords` string[]
  - `date_window` {start, end} with the 4 rules from §2.3 #7
  - `public_replies` string[] (plan-gated `multiple_public_reply_lines`)
  - `messages[]` {text, buttons[{label, url https}], wait enum}
  - `ask_email` and `ask_phone` (plan-gated)
  - `tags_add` string[]
- **States:** draft / live / paused; dirty; saving; dry run playing; validation hint (aria-live); clash warning; plan-locked fields; viewer.
- **testids:** `builder-step-<key>`, `builder-save`, `builder-golive`, `builder-pause`, `builder-dryrun`, `builder-preview-tab-<src|inbox|dm>`, `builder-close`.

### 3.4 Connect

- **Stages:** intro (CTA 48px) → choose account type → redirect (spinner) → grant (ticks) → connect (per-account progress) → done (onboarding auto-advance 1500ms) / error (retry).
- **Calls:** `POST channel-connections/:provider/start` → OAuth → `/callback` (the existing `/callback` route) → `POST :id/accounts`.

### 3.5 Inbox

- **Regions:** filter tabs with counts (`GET counts`), conversation list (swipe Take / Read), thread (messages, notes, typing), composer (closed state when not taken).
- **Polling:** `GET /conversations/changes`.
- **Form:** `text` 1–1000 (BE limit checked at build).
- **testids:** `inbox-convo-<id>`, `inbox-composer`, `inbox-send`, `inbox-take`.

### 3.6 Audience

- **Regions:** toolbar (search, tag filter, export), table (select, name, tags, last seen, source), bulk bar (tag add/remove, delete; 1–500 per BE), dialogs (property: name + type; tags: rename / merge / delete).
- **URL search:** `q`, `tag`, `sort`, `page`.

### 3.7 Contact detail

- **Sections:** header (avatar, name, handle), automations-paused switch, tags, note (≤2000), properties, activity (`GET activity`), outcomes.
- **testids:** `contact-drawer`, `contact-note`, `contact-tag-add`.

### 3.8–3.10 Broadcasts

- **List:** flowcards with 3 stat cells; status labels via a map.
- **Editor sections:** audience (segment + reach count) → messages (≤3; adders) → timing (now / scheduled / when chat opens).
- **Editor defaults:** 10:00 and 3 days.
- **Report:** tiles plus recipients. Recipients use fixtures (`REPLACE_WITH_API`).

---

## 4. Route / island map

All routes are under `src/pages/organization/$organizationSlug/`. Every one is NEW (§0).

| Route                            | Island path                       | Kind                                               | Access                   | Current code           |
| -------------------------------- | --------------------------------- | -------------------------------------------------- | ------------------------ | ---------------------- |
| …/automations                    | `automations/`                    | page                                               | member+                  | new                    |
| …/automations/create             | `automations/create/`             | URL-driven sheet (renders null; list opens picker) | editor+                  | new                    |
| …/automations/$automationId      | `automations/$automationId/`      | redirect → /edit (schema-routes)                   | —                        | new                    |
| …/automations/$automationId/edit | `automations/$automationId/edit/` | URL-driven sheet (builder)                         | editor+; viewer = RED Q3 | new                    |
| …/connect                        | `connect/`                        | sheet or page = RED Q2                             | admin+                   | new; reuse `/callback` |
| …/inbox                          | `inbox/`                          | layout page                                        | member+                  | new                    |
| …/inbox/$conversationId          | `inbox/$conversationId/`          | child pane                                         | member+                  | new                    |
| …/audience                       | `audience/`                       | page                                               | member+                  | new                    |
| …/audience/$contactId            | `audience/$contactId/`            | URL-driven drawer                                  | member+                  | new                    |
| …/broadcasts                     | `broadcasts/`                     | page                                               | member+                  | new                    |
| …/broadcasts/create              | `broadcasts/create/`              | URL-driven sheet                                   | editor+                  | new                    |
| …/broadcasts/$broadcastId        | `broadcasts/$broadcastId/`        | URL-driven sheet (report)                          | member+                  | new                    |
| …/broadcasts/$broadcastId/edit   | `broadcasts/$broadcastId/edit/`   | URL-driven sheet                                   | editor+ (viewer toast)   | new                    |

Each island needs the 4 files and registration in `routeTree.tsx` and `docs/reference/routes-and-ui.md`. The organization layout manifest `children` gains automations, connect, inbox, audience and broadcasts.

## 5. State map

| Screen      | Server (Query)                                                              | Client store           | URL search                      | Form                     |
| ----------- | --------------------------------------------------------------------------- | ---------------------- | ------------------------------- | ------------------------ |
| automations | `useList('automations')`, `useHealthProblems`                               | none                   | `status, trigger_type, q, sort` | —                        |
| builder     | `useOne(automation)`, `useKeywordTest`, mutations save / goLive / pause     | none (draft = RHF)     | `step` (optional)               | RHF + Zod builder schema |
| connect     | `useConnectOptions`, start/callback/accounts mutations                      | none                   | `stage`                         | —                        |
| inbox       | `useConversations`, `useConversationCounts`, `useMessages`, changes polling | none                   | `filter, q`                     | composer RHF             |
| audience    | `useContacts`, `useContactTags`, export mutation                            | selection = `useState` | `q, tag, sort, page`            | property / tag dialogs   |
| contact     | `useContact`, `useContactActivity`                                          | none                   | —                               | note / tags              |
| broadcasts  | `useBroadcasts`, `useSegments`, `useAudienceCount`                          | none                   | `status`                        | editor RHF               |
| report      | `useBroadcast`, analytics, recipients (fixture)                             | none                   | `recipientFilter`               | —                        |

**Zustand temptations to block:**

- The prototype keeps everything in localStorage `magnozy_state_v4c`. Do not port that store.
- The builder draft belongs in RHF, not Zustand.
- Toggle locks belong in a `useRef` map or the Query `mutation` state.
- Inbox "taken" state is server state.

## 6. API contract check

| Call                                                      | Endpoint                                                                         | Note                                                                                             |
| --------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| list / create / get / patch / delete automation           | BE/automation/automation.routes.ts :69 / :84 / :104 / :119 / :139                | sort: created_at, name, last_triggered_at                                                        |
| go live / pause / duplicate / restore                     | :159 / :181 (keep \| cancel) / :201 / :222                                       | proto go-live has no confirm                                                                     |
| keyword test                                              | :281 (by id), :301 (unsaved)                                                     |                                                                                                  |
| failed messages summary / retry                           | :245 / :260                                                                      |                                                                                                  |
| health problems                                           | BE/health-problem/…routes.ts :26, :42                                            |                                                                                                  |
| plan gates                                                | automation.routes.ts :28–34                                                      | email_ask, phone_ask, reply_like_person, multiple_public_reply_lines, message_versions           |
| **new-follower trigger**                                  | **MISSING** (automation.constants.ts:19–38)                                      | RED Q4                                                                                           |
| collab trigger                                            | no type                                                                          | AMBER: treat as `comment` with a collab media source (instagram-media `collaborative-media` :61) |
| connect start / callback / accounts / reconnect / options | BE/channel-connection/…routes.ts :43 / :63 / :106 / :86 / :157                   |                                                                                                  |
| conversations list / counts / changes / get / patch       | BE/instagram-conversation/…routes.ts :45 / :60 / :74 / :89 / :104                |                                                                                                  |
| take / release / read                                     | :121 / :138 / :155                                                               |                                                                                                  |
| **mark unread**                                           | **MISSING**                                                                      | fixtures-first `REPLACE_WITH_API`, or hide the item                                              |
| messages list / send / reaction / retry / typing          | instagram-conversation-message :50 / :66 / :84 / :102 / :118                     |                                                                                                  |
| notes                                                     | instagram-conversation-note :42 / :58 / :77                                      |                                                                                                  |
| contacts list / get / patch / bulk / bulk-delete / delete | BE/contact/contact.routes.ts :47 / :61 / :76 / :96 / :116 / :237                 | delete cannot be undone, vs UI Undo                                                              |
| tags / properties / export                                | contact-tag :31 / :51 / :71; contact-property :38–:104; contact-export :37 / :56 | export is async (proto is sync CSV)                                                              |
| activity / outcomes / trace                               | contact.routes.ts :153 / :169 / :185                                             |                                                                                                  |
| broadcasts CRUD / send / cancel                           | BE/broadcast/broadcast.routes.ts :47 / :62 / :81 / :96 / :115 / :134 / :155      | `done` = "Sent"; `waiting_for_chats`                                                             |
| segments / audience count                                 | broadcast-segment.routes.ts :36–:123, :70                                        | schema-routes calls it `countRecipients`                                                         |
| broadcast analytics                                       | instagram-analytics.routes.ts :62                                                | DMs-sent series only                                                                             |
| **broadcast recipients**                                  | **MISSING**                                                                      | fixtures-first `REPLACE_WITH_API`                                                                |
| **broadcast duplicate**                                   | **MISSING** (in schema-routes only)                                              | fixtures-first, or create from a copy client-side                                                |

## 7. A1–A12 scoring (Part B)

G = GREEN, A = AMBER, R = RED.

| Screen             | A1  | A2  | A3                 | A4  | A5            | A6                   | A7  | A8  | A9  | A10        | A11         | A12 | Score            |
| ------------------ | --- | --- | ------------------ | --- | ------------- | -------------------- | --- | --- | --- | ---------- | ----------- | --- | ---------------- |
| automations        | G   | G   | G                  | G   | G             | –                    | –   | A   | G   | G          | G           | A   | AMBER            |
| new-automation     | G   | G   | G                  | G   | G (CSS sheet) | G                    | –   | A   | G   | G          | G           | A   | AMBER            |
| automation-builder | G   | G   | G                  | A   | G             | A (per-trigger list) | G   | A   | G   | A          | A (Q1 copy) | A   | **RED** (Q1, Q3) |
| connect-instagram  | G   | G   | –                  | –   | R (Q2)        | G                    | –   | A   | G   | G          | G           | A   | **RED** (Q2)     |
| inbox              | G   | G   | G                  | G   | –             | –                    | –   | A   | G   | A (unread) | G           | A   | AMBER            |
| audience           | G   | G   | G                  | G   | G             | –                    | –   | A   | G   | A (undo)   | G           | A   | AMBER            |
| contact-detail     | G   | G   | G                  | G   | G             | –                    | –   | A   | G   | G          | G           | A   | AMBER            |
| broadcasts         | G   | G   | G                  | –   | G             | –                    | –   | A   | G   | A          | G           | A   | AMBER            |
| broadcast-editor   | G   | G   | G                  | G   | G             | G                    | A   | A   | G   | G          | G           | A   | AMBER            |
| broadcast-report   | G   | G   | A (recipients API) | –   | G             | –                    | –   | A   | G   | A          | G           | A   | AMBER            |

A8 and A12 are AMBER everywhere because the icons and tokens belong to the theme reader. Raw hex tints must be mapped to tokens.

### RED questions (the prototype is silent or contradicts itself)

1. **Q1: Desktop Go live.**
   - The header Go live is turned off (`edGoTopHdr` false, H:9164).
   - The footer Go live shows only ≤767 (css 968, 1089).
   - The desktop hint still says "Ready to go live from the top" (H:7369).
   - `goLive` has no confirm (H:7380). The md wants a confirm that stays in the builder.
   - Ask: where does desktop Go live sit (header or footer), and is there a confirm?
   - Default if waived: header button, no confirm, return to the list (the prototype's behaviour).
2. **Q2: Connect.** Is ORG/connect a route rendered as a sheet over the current page (md, prototype H:4285), or a full page (schema-routes)?
3. **Q3: Builder for Viewers.** Is it read-only (md) or forbidden (schema-routes)?
   - Broadcasts uses a toast ("Viewers can't edit broadcasts", H:6046), which points to "no access with a toast".
4. **Q4: New-follower trigger.** It is in the template picker, but the backend has no such type (automation.constants.ts:19–38). Should we hide it, or keep it with a BE ticket?

### AMBER defaults (proceed unless overridden)

- **Contact delete Undo:** defer the DELETE until the 7000ms undo window ends.
- **Mark unread:** hide until the BE adds it.
- **Recipients list and broadcast duplicate:** fixtures-first, marked `REPLACE_WITH_API`.
- **`waiting_for_chats` label:** "Waiting for chats".
- **Broadcast URL rule:** https only, the same as the builder.
- **Inbox textarea max-height:** 140px.
- **Per-trigger rail list:** derive it from the H:3801 `sc-if` conditions at build.
- **Prototype simulation timings** (1000 / 600ms OAuth, 1400 / 3200ms launch, 1400ms send, 2400ms skeleton): demo-only, replaced by real request states.
- **Dead CSS, never ported:**
  - automation group headers and type line
  - css 204 cdpanel
  - css 147 and 149 report
  - automation flowcard rules
  - the inline new-automation `fw-pop` markup, superseded by css 746–750
